// findsurrogate-frontend\components\pages\(dashboard)\messages\chat-history.tsx
"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useAuth } from "@/app/authProvider";
import Image from "next/image";
import moment from "moment";
import { useReactQueryGetChat, useReactQueryChatPermission, ChatAction } from "@/api/chat";
import { FiArrowLeft, FiMoreVertical } from "react-icons/fi";
import { BsCheck, BsCheckAll } from "react-icons/bs";
import { useMarkMessagesAsRead } from "@/components/chat/MarkAsRead";
import { useMediaQuery } from "usehooks-ts";
import ChatInput from "./chat-input";
import { sendChatNotification, notificationManager } from "@/lib/services/notificationService";
import { BiLock } from "react-icons/bi";
import { api } from "@/utils/api";

// Add TypeScript declarations for our global variables
declare global {
  interface Window {
    CHAT_PARTNER_MOUNT_TIMES: Record<string, Date>;
  }
}

// Initialize global state variables
if (typeof window !== "undefined") {
  window.CHAT_PARTNER_MOUNT_TIMES = window.CHAT_PARTNER_MOUNT_TIMES || {};
}

interface ChatHistoryProps {
  partner: any;
  onBack?: () => void;
}

export default function ChatHistory({ partner, onBack }: ChatHistoryProps) {
  console.log("[ChatHistory] Rendering with partner:", partner);

  // Log detailed agency information if present
  if (partner?.role === "AGENCY_CLIENT" || partner?.agencyInfo) {
    console.log("[ChatHistory] Agency information:", {
      role: partner.role,
      agencyInfo: partner.agencyInfo || "Not available",
      displayName: partner.agencyInfo?.agencyName
        ? `${partner.agencyInfo.agencyName}'s Surrogate`
        : "Agency's Surrogate Name",
    });
  }

  const { user } = useAuth();

  // Verify handler - same as MembershipVerify
  const handleVerify = async () => {
    try {
      const res = await api.users.verify();
      const result = res.data;
      window.location = result.url;
    } catch (error) {
      console.log(error);
    }
  };

  const endpointKeys = {
    PARENT: "/parents",
    SURROGATE: "/surrogates",
    AGENCY: "/agencies",
  };

  // Add this handler function inside the ChatHistory component
  const router = useRouter();

  const handlePartnerClick = () => {
    if (partner?.role && partner?.id) {
      const endpoint = endpointKeys[partner.role.toUpperCase()];
      if (endpoint) {
        router.push(`${endpoint}/${partner.id}`);
      }
    }
  };

  const isMobile = useMediaQuery("(max-width: 768px)");
  const bottomRef = useRef(null);
  const topRef = useRef(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [autoScrollToBottom, setAutoScrollToBottom] = useState(true);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const isLoadingMoreRef = useRef<boolean>(false);
  const [showLoadMoreButton, setShowLoadMoreButton] = useState(false);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [windowVisible, setWindowVisible] = useState(document.visibilityState === "visible");
  const { markAsRead, isLoading: isMarkingAsRead } = useMarkMessagesAsRead();
  const isNearTopRef = useRef<boolean>(false);
  const lastScrollCheckRef = useRef<number>(0);
  const autoLoadingRef = useRef<boolean>(false);
  const manualLoadTriggeredRef = useRef<boolean>(false);
  const scrollThresholdPassed = useRef<boolean>(false);

  // Safely get chat data with error handling
  const {
    chat: unsortedChat,
    chatLoading,
    chatError,
    chatEmpty,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useReactQueryGetChat(partner?.id);

  // Check if user can reply to this conversation using React Query
  const { isAllowed: canReplyChatHistory, deniedReason } = useReactQueryChatPermission(
    partner.id,
    ChatAction.REPLY
  );

  // Check if user can start a conversation - this applies when there are no messages yet
  const { isAllowed: canStartChatHistory, deniedReason: startDeniedReason } =
    useReactQueryChatPermission(partner.id, ChatAction.START);

  // Check if user is blocked or has been blocked (user-to-user blocks)
  const isUserBlocked = deniedReason?.includes("blocked") || startDeniedReason?.includes("blocked");

  // Check if user is blocked by admin (different from user-to-user blocking)
  const isAdminBlocked = deniedReason?.includes("no longer active") || startDeniedReason?.includes("no longer active");

  // Create a chronologically sorted version of the chat
  const chat = useMemo(() => {
    if (!unsortedChat || unsortedChat.length === 0) return [];

    return [...unsortedChat].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [unsortedChat]);

  // Record component mount time to prevent notifications for existing messages
  useEffect(() => {
    if (partner?.id) {
      window.CHAT_PARTNER_MOUNT_TIMES[partner.id] = new Date();
      console.log(
        `[ChatHistory] Set mount time for partner ${partner.id}: ${window.CHAT_PARTNER_MOUNT_TIMES[
          partner.id
        ].toISOString()}`
      );
    }

    // Clear any notifications for this conversation when it's mounted
    if (partner?.id && notificationManager) {
      notificationManager.clearNotificationsForConversation(partner.id.toString());
    }

    return () => {
      // Clean up when unmounting
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, [partner?.id]);

  /**
   * CENTRALIZED MESSAGE LOADING FUNCTION
   * This is a dedicated function that handles all message loading operations
   * to ensure a consistent approach and prevent duplicate operations
   */
  const loadMoreMessages = useCallback(
    async (source: "button" | "scroll" = "button") => {
      // Don't proceed if already loading, no more pages, or initial loading not complete
      if (isLoadingMoreRef.current || isFetchingNextPage || !hasNextPage || !initialLoadComplete) {
        console.log(
          `[ChatHistory] [LOADER] Already loading or no more messages. hasNextPage=${hasNextPage}, isFetching=${isFetchingNextPage}`
        );
        return;
      }

      // Prevent multiple close triggers
      if (source === "scroll" && !scrollThresholdPassed.current) {
        return;
      }

      if (source === "button") {
        manualLoadTriggeredRef.current = true;
      }

      // *** DISABLE NOTIFICATIONS VIA MANAGER ***
      console.log(`[ChatHistory] [LOADER] Starting to load more messages via ${source}`);
      if (notificationManager) {
        notificationManager.disable();
      }

      // Set loading state
      isLoadingMoreRef.current = true;

      // Hide button while loading
      setShowLoadMoreButton(false);

      // Store the current message count
      const initialCount = chat?.length || 0;

      // 1. PRE-PROCESSING: Mark all existing messages as processed
      if (chat && chat.length > 0 && notificationManager) {
        // Mark all current messages as processed in the manager
        notificationManager.markAsProcessed(chat.map((message) => message.id.toString()));
      }

      try {
        // 2. LOAD MESSAGES
        console.log(
          `[ChatHistory] [LOADER] Calling fetchNextPage for ${source === "button" ? "button click" : "scroll"
          }`
        );
        await fetchNextPage();

        // 3. POST-PROCESSING
        // Get the new count and calculate how many were loaded
        const newCount = chat?.length || 0;
        const messagesLoaded = newCount - initialCount;

        console.log(
          `[ChatHistory] [LOADER] Loaded ${messagesLoaded} new messages (${initialCount} → ${newCount})`
        );

        // Set a timeout to ensure the DOM updates before we try to adjust scroll or process messages
        loadingTimeoutRef.current = setTimeout(() => {
          // 4. Mark all newly loaded messages as processed
          if (chat && chat.length > initialCount && notificationManager) {
            // Mark all messages as processed in the centralized manager
            notificationManager.markAsProcessed(chat.map((message) => message.id.toString()));
          }

          // 5. Adjust scroll position if needed (for smooth UX)
          if (chatContainerRef.current) {
            if (source === "scroll") {
              // If loaded via scroll, try to maintain relative position
              const scrollTop = chatContainerRef.current.scrollTop;
              const oldScrollHeight =
                chatContainerRef.current.scrollHeight - (newCount - initialCount) * 50; // Approximate
              const newScrollHeight = chatContainerRef.current.scrollHeight;
              const heightDifference = newScrollHeight - oldScrollHeight;

              chatContainerRef.current.scrollTop = scrollTop + heightDifference;
              console.log(`[ChatHistory] [LOADER] Adjusted scroll position after loading`);
            }
          }

          // 6. Determine what to do next
          if (hasNextPage) {
            // Show the load more button if there are more pages
            if (isNearTopRef.current) {
              setShowLoadMoreButton(true);
            }
          }

          // 7. Reset states
          isLoadingMoreRef.current = false;
          manualLoadTriggeredRef.current = false;
          autoLoadingRef.current = false;
          scrollThresholdPassed.current = false;

          // 8. Re-enable notifications via manager
          if (notificationManager) {
            notificationManager.enable();
          }
        }, 300);
      } catch (error) {
        console.error("[ChatHistory] [LOADER] Error loading more messages:", error);

        // Reset states
        isLoadingMoreRef.current = false;
        manualLoadTriggeredRef.current = false;
        autoLoadingRef.current = false;
        scrollThresholdPassed.current = false;

        // Show the button on error if there are more pages
        if (hasNextPage) {
          setShowLoadMoreButton(true);
        }

        // Re-enable notifications
        if (notificationManager) {
          notificationManager.enable();
        }
      }
    },
    [chat, fetchNextPage, hasNextPage, initialLoadComplete, isFetchingNextPage]
  );

  // Get the conversation id from the first message
  const conversationId = chat && chat.length > 0 ? chat[0].conversationId : null;

  // A completely different approach to determine if notifications should be allowed
  const shouldAllowNotification = useCallback(
    (message) => {
      // First check with the notification manager
      if (notificationManager && !notificationManager.canNotify()) {
        return false;
      }

      // Only allow for messages to the current user
      if (message.receiverId !== user?.id) return false;

      // Don't notify for already read messages
      if (message.read) return false;

      // Don't notify for already processed messages
      if (notificationManager && notificationManager.hasProcessed(message.id.toString())) {
        return false;
      }

      // Check if this is a truly new message (after component mount)
      const mountTime = window.CHAT_PARTNER_MOUNT_TIMES[partner.id];
      if (mountTime) {
        const messageTime = new Date(message.createdAt);
        const isAfterMount = messageTime > mountTime;

        if (!isAfterMount) {
          console.log(
            `[ChatHistory] Message from ${messageTime.toISOString()} is before component mount ${mountTime.toISOString()}`
          );
          return false;
        }
      }

      return true;
    },
    [user?.id, partner?.id]
  );

  // Process new messages for notification
  const processNewMessages = useCallback(async () => {
    if (!chat || !chat.length || !user?.id || !partner?.id) {
      console.log("[ChatHistory] [DEBUG] Skipping notification check - missing required data");
      return;
    }

    // Skip if window is visible and focused
    if (windowVisible && document.hasFocus()) {
      console.log("[ChatHistory] [DEBUG] Skipping notification check - window visible and focused");
      return;
    }

    // Check with notification manager if notifications are allowed
    if (notificationManager && !notificationManager.canNotify()) {
      console.log("[ChatHistory] [DEBUG] Notification manager prevented notifications");
      return;
    }

    // Skip if we're actively loading more messages
    if (isLoadingMoreRef.current || isFetchingNextPage) {
      console.log("[ChatHistory] [DEBUG] Skipping notification check - actively loading messages");
      return;
    }

    console.log(
      "[ChatHistory] [DEBUG] 🔍 Checking for messages to notify, total messages:",
      chat.length
    );

    // Find unread messages that should trigger notifications
    const messagesToNotify = chat.filter((message) => shouldAllowNotification(message));

    if (messagesToNotify.length === 0) {
      console.log("[ChatHistory] [DEBUG] No new messages to notify about");
      return;
    }

    // FINAL SAFETY CHECK with notification manager
    if (notificationManager && !notificationManager.canNotify()) {
      console.log("[ChatHistory] [DEBUG] ⛔ Last-minute check prevented notification");
      return;
    }

    console.log(
      `[ChatHistory] [DEBUG] ✅ Found ${messagesToNotify.length} new messages to notify about:`,
      messagesToNotify.map((m) => ({
        id: m.id,
        content: m.content.substring(0, 20) + "...",
        createdAt: new Date(m.createdAt).toISOString(),
      }))
    );

    // Mark these messages as processed in the centralized manager
    if (notificationManager) {
      notificationManager.markAsProcessed(messagesToNotify.map((message) => message.id.toString()));
    }

    // Sort by creation time (newest first)
    const sortedMessages = [...messagesToNotify].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // Only notify about the most recent message
    const latestMessage = sortedMessages[0];
    console.log("[ChatHistory] [DEBUG] Will notify about message:", {
      id: latestMessage.id,
      content: latestMessage.content.substring(0, 30) + "...",
      createdAt: new Date(latestMessage.createdAt).toISOString(),
      senderId: latestMessage.senderId,
      receiverId: latestMessage.receiverId,
    });

    try {
      console.log("[ChatHistory] [DEBUG] Sending notification with partner:", partner.name);
      await sendChatNotification(partner, latestMessage.content, conversationId);
      console.log(
        "[ChatHistory] [DEBUG] Notification sent successfully for message:",
        latestMessage.id
      );
    } catch (err) {
      console.error("[ChatHistory] [DEBUG] Error sending notification:", err);
    }
  }, [
    chat,
    user?.id,
    windowVisible,
    partner,
    conversationId,
    shouldAllowNotification,
    isFetchingNextPage,
  ]);

  // Only check for notifications when the chat data changes
  useEffect(() => {
    if (!isFetchingNextPage && !isLoadingMoreRef.current) {
      processNewMessages();
    }
  }, [chat, processNewMessages, isFetchingNextPage]);

  // Monitor visibility changes at the document level
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = document.visibilityState === "visible";
      console.log(`[ChatHistory] Document visibility changed: ${isVisible ? "visible" : "hidden"}`);
      setWindowVisible(isVisible);

      // If the document becomes visible and has focus, and we have a conversation, check if we should mark messages as read
      if (
        isVisible &&
        document.hasFocus() &&
        conversationId &&
        !isMarkingAsRead &&
        canReplyChatHistory
      ) {
        console.log(
          "[ChatHistory] Document became visible and has focus, marking messages as read"
        );
        markAsRead(conversationId);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [conversationId, markAsRead, isMarkingAsRead, canReplyChatHistory]);

  // Mark messages as read when the component mounts and is visible
  useEffect(() => {
    if (!conversationId || !chat || !chat.length || !canReplyChatHistory || isMarkingAsRead) {
      return;
    }

    // Only mark as read if the window is visible AND has focus
    if (windowVisible && document.hasFocus()) {
      console.log(`[ChatHistory] Initial mark as read for conversation ${conversationId}`);
      markAsRead(conversationId);

      // Also clear notifications if any
      if (notificationManager) {
        notificationManager.clearNotificationsForConversation(conversationId.toString());
      }
    }
  }, [conversationId, chat, windowVisible, canReplyChatHistory, markAsRead, isMarkingAsRead]);

  // Mark messages as read when new messages arrive and the window is visible
  useEffect(() => {
    if (!conversationId || !chat || !chat.length || !canReplyChatHistory || isMarkingAsRead) {
      return;
    }

    // Only proceed if the window is visible AND has focus
    if (!windowVisible || !document.hasFocus()) {
      console.log("[ChatHistory] Window not visible or focused, skipping mark as read");
      return;
    }

    // Only check for messages that are for the current user and unread
    const hasUnreadMessages = chat.some(
      (message) => message.receiverId === user?.id && !message.read
    );

    if (hasUnreadMessages) {
      console.log(`[ChatHistory] Found unread messages, marking as read`);
      markAsRead(conversationId);

      // Also clear notifications if any
      if (notificationManager) {
        notificationManager.clearNotificationsForConversation(conversationId.toString());
      }
    }
  }, [
    chat,
    conversationId,
    windowVisible,
    canReplyChatHistory,
    markAsRead,
    isMarkingAsRead,
    user?.id,
  ]);

  // Add a focus event listener to mark messages as read when window gets focus
  useEffect(() => {
    const handleFocus = () => {
      console.log("[ChatHistory] Window got focus");

      if (
        !conversationId ||
        !chat ||
        !chat.length ||
        !canReplyChatHistory ||
        isMarkingAsRead ||
        !windowVisible
      ) {
        return;
      }

      // Check if there are unread messages meant for the current user
      const hasUnreadMessages = chat.some(
        (message) => message.receiverId === user?.id && !message.read
      );

      if (hasUnreadMessages) {
        console.log(`[ChatHistory] Window focused with unread messages, marking as read`);
        markAsRead(conversationId);

        // Also clear notifications if any
        if (notificationManager) {
          notificationManager.clearNotificationsForConversation(conversationId.toString());
        }
      }
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [
    conversationId,
    chat,
    windowVisible,
    canReplyChatHistory,
    markAsRead,
    isMarkingAsRead,
    user?.id,
  ]);

  // Simple scroll to bottom function
  const scrollToBottom = useCallback((smooth = false) => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      console.log("[ChatHistory] Scrolled to bottom");
    }
  }, []);

  // Initial scroll to bottom when chat loads
  useEffect(() => {
    if (!chatLoading && chat.length > 0 && !initialLoadComplete) {
      console.log("[ChatHistory] Initial scroll to bottom");

      // Disable notifications on initial load
      if (notificationManager) {
        notificationManager.disable();
      }

      // Mark all current messages as processed to prevent notifications
      if (chat && chat.length > 0 && notificationManager) {
        notificationManager.markAsProcessed(chat.map((message) => message.id.toString()));
      }

      // Short timeout to ensure DOM is updated
      setTimeout(() => {
        scrollToBottom(false);
        setInitialLoadComplete(true);

        // Re-enable notifications after initialization
        if (notificationManager) {
          notificationManager.enable();
        }
      }, 500);
    }
  }, [chatLoading, chat, initialLoadComplete, scrollToBottom]);

  // Auto-scroll for new messages
  useEffect(() => {
    if (initialLoadComplete && autoScrollToBottom) {
      console.log("[ChatHistory] New messages, auto-scrolling");
      setTimeout(() => scrollToBottom(true), 100);
    }
  }, [chat, autoScrollToBottom, initialLoadComplete, scrollToBottom]);

  // Handle scroll events to detect when to load more messages
  const handleScroll = useCallback(() => {
    if (
      !chatContainerRef.current ||
      !hasNextPage ||
      isFetchingNextPage ||
      !initialLoadComplete ||
      isLoadingMoreRef.current
    ) {
      return;
    }

    const now = Date.now();
    if (now - lastScrollCheckRef.current < 150) {
      return;
    }
    lastScrollCheckRef.current = now;

    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;

    const scrollThreshold = 100; // Increased threshold
    const isNearTop = scrollTop < scrollThreshold;
    const isVeryCloseToTop = scrollTop < 30;

    isNearTopRef.current = isNearTop;

    if (isNearTop) {
      setAutoScrollToBottom(false);

      if (!isLoadingMoreRef.current && !isFetchingNextPage) {
        // Always show the button when near top and not already loading
        if (!showLoadMoreButton && hasNextPage) {
          setShowLoadMoreButton(true);
          console.log("[ChatHistory] Near top, showing load more button");
        }

        // Only auto-load when very close to top AND not manually triggered yet
        // AND not already auto-loading AND a manual load wasn't just triggered
        if (isVeryCloseToTop && !autoLoadingRef.current && !manualLoadTriggeredRef.current) {
          console.log("[ChatHistory] Very close to top, auto-loading more messages");
          scrollThresholdPassed.current = true;
          autoLoadingRef.current = true;
          loadMoreMessages("scroll");
        }
      }
    } else {
      if (showLoadMoreButton && !isNearTop) {
        setShowLoadMoreButton(false);
      }
    }

    const isAtBottom = scrollHeight - scrollTop - clientHeight < 20;
    if (isAtBottom) {
      setAutoScrollToBottom(true);
    }
  }, [hasNextPage, isFetchingNextPage, initialLoadComplete, loadMoreMessages, showLoadMoreButton]);

  // Set up scroll event listener with throttling
  useEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (!chatContainer) return;

    // Throttle scroll handler to avoid excessive calls
    let lastScrollTime = 0;
    const throttleDelay = 150; // milliseconds

    const throttledScrollHandler = () => {
      const now = Date.now();
      if (now - lastScrollTime >= throttleDelay) {
        lastScrollTime = now;
        handleScroll();
      }
    };

    chatContainer.addEventListener("scroll", throttledScrollHandler);
    return () => {
      chatContainer.removeEventListener("scroll", throttledScrollHandler);
    };
  }, [handleScroll]);

  // Handle message sent - scroll to bottom
  const handleMessageSent = () => {
    setAutoScrollToBottom(true);
    setTimeout(() => scrollToBottom(true), 100);
  };

  // FOR DEBUGGING: Print debug info when shift+N is pressed
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Shift+N to check notification status
      if (e.shiftKey && e.key === "N") {
        console.log("========== NOTIFICATION DEBUG INFO ==========");
        if (notificationManager) {
          console.log("Notification Manager:", notificationManager.getDebugInfo());
        }
        console.log("Current partner:", partner?.id);
        console.log("Is loading more:", isLoadingMoreRef.current);
        console.log("Is fetching next page:", isFetchingNextPage);
        console.log("Total messages:", chat?.length);
        console.log("Window visible:", windowVisible);
        console.log("Window focused:", document.hasFocus());
        console.log("Show load more button:", showLoadMoreButton);
        console.log("Has next page:", hasNextPage);
        console.log("Auto loading triggered:", autoLoadingRef.current);
        console.log("Manual load triggered:", manualLoadTriggeredRef.current);
        console.log("Scroll threshold passed:", scrollThresholdPassed.current);
        console.log("========== END DEBUG INFO ==========");
      }

      // Shift+L to toggle the load more button
      if (e.shiftKey && e.key === "L") {
        if (hasNextPage) {
          setShowLoadMoreButton((prev) => !prev);
          console.log(
            `[ChatHistory] [DEBUG] Manually ${showLoadMoreButton ? "hiding" : "showing"
            } load more button`
          );
        } else {
          console.log("[ChatHistory] [DEBUG] No more messages to load");
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [partner?.id, isFetchingNextPage, chat, windowVisible, hasNextPage, showLoadMoreButton]);

  if (chatLoading && !isFetchingNextPage)
    return (
      <div className="h-full grid place-items-center">
        <p className="text-coral-red">Loading...</p>
      </div>
    );

  if (chatError)
    return (
      <div className="h-full grid place-items-center">
        <p className="text-coral-red">Error loading messages</p>
      </div>
    );

  // Show blocked message if user is blocked (but not admin blocked)
  if (isUserBlocked) {
    return (
      <div className="flex flex-col h-full w-full border border-dark-gray rounded-md">
        {/* Fixed Header with Partner Info */}
        <div className="flex items-center gap-3 p-4 border-b border-dark-gray bg-white sticky top-0 z-10">
          {isMobile && onBack && (
            <button
              onClick={onBack}
              className="flex items-center justify-center text-dark-teal"
              aria-label="ui-back-to-chat-list"
            >
              <FiArrowLeft size={18} />
            </button>
          )}
          <div className="h-[50px] w-[50px] rounded-full bg-stone-100 relative overflow-hidden">
            <Image src={partner?.photo || "/images/avatar.png"} alt="profile" width={50} height={50} className="image-fill-cover" />
          </div>

          <div className="flex-1 overflow-hidden">
            <button
              type="button"
              onClick={handlePartnerClick}
              className="text-left"
              aria-label="ui-view-partner-profile"
            >
              <h2 className="text-xl truncate font-sat font-bold text-[#002D40] ">{partner?.name || "Unknown"}</h2>
            </button>
            {partner?.role === "AGENCY_CLIENT" ? (
              <p className="text-sm text-gray-500 italic truncate">
                {partner.agencyInfo?.agencyName
                  ? `${partner.agencyInfo.agencyName}'s Surrogate`
                  : "Agency's Surrogate Name"}
              </p>
            ) : (
              partner?.role && (
                <p className="text-sm text-gray-500 capitalize truncate">
                  {partner.role.toLowerCase()}
                </p>
              )
            )}
          </div>
        </div>

        {/* Blocked Message Display */}
        <div className="flex-1 flex flex-col items-center justify-center p-5 font-sat">
          <div className="bg-light-gray p-6 rounded-lg max-w-md text-center">
            <div className="text-coral-red text-4xl mb-4 flex justify-center font-sat">
              <BiLock size={50} />
            </div>
            <h3 className="text-xl font-medium mb-2 font-sat">This conversation is not available</h3>
            <p className="text-gray-600 font-sat">
              {deniedReason === 'You need to verify your profile to start a conversation.' ? (
                <>
                  You need to{" "}
                  <span
                    onClick={handleVerify}
                    className="cursor-pointer underline hover:text-red-700 font-sat font-medium"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleVerify();
                      }
                    }}
                  >
                    verify your profile
                  </span>{" "}
                  to start a conversation.
                </>
              ) : (
                deniedReason ||
                "One of you has blocked the other. This conversation cannot be accessed."
              )}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full border border-dark-gray rounded-md font-sat">
      {/* Fixed Header with Partner Info */}
      <div className="flex items-center gap-3 p-[10px] border-b border-dark-gray rounded-md bg-white sticky top-0 z-10">
        {isMobile && onBack && (
          <button
            onClick={onBack}
            className="flex items-center justify-center text-dark-teal"
            aria-label="ui-back-to-chat-list"
          >
            <FiArrowLeft size={18} />
          </button>
        )}
        <div className="h-[50px] w-[50px] rounded-full bg-stone-100 relative overflow-hidden">
          <Image src={partner?.photo || "/images/avatar.png"} alt="profile" width={50} height={50} className="image-fill-cover" />
        </div>
        <div className="flex-1 overflow-hidden">
          <button
            type="button"
            onClick={handlePartnerClick}
            className="text-left"
            aria-label="ui-view-partner-profile"
          >
            <h2 className="text-xl truncate font-sat font-bold text-[#002D40] leading-[130%]">{partner?.name || "Unknown"}</h2>
          </button>
          {partner?.role === "AGENCY_CLIENT" ? (
            <p className="text-sm text-[#002D40] font-normal font-sat italic mt-[-6px] truncate">
              {partner.agencyInfo?.agencyName
                ? `${partner.agencyInfo.agencyName}'s Surrogate`
                : "Agency's Surrogate Name"}
            </p>
          ) : (
            partner?.role && (
              <p className="text-sm text-[#002D40] font-normal font-sat truncate mt-[-6px] capitalize">
                {partner.role.toLowerCase()}
              </p>
            )
          )}
        </div>
      </div>

      {/* Scrollable Chat Messages Area */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto min-h-0 relative"
        data-testid="chat-message-container"
      >
        {/* Loading indicator at the top when fetching more messages */}
        {isFetchingNextPage && (
          <div ref={topRef} className="p-2 text-center">
            <p className="text-coral-red text-sm font-sat">Loading more messages...</p>
          </div>
        )}

        {/* Show "Load More" button only when needed */}
        {showLoadMoreButton && hasNextPage && !isFetchingNextPage && !isLoadingMoreRef.current && (
          <button
            ref={topRef}
            onClick={() => loadMoreMessages("button")}
            className="mx-auto my-2 px-4 py-1 text-sm bg-light-gray text-dark-teal rounded-md font-sat hover:bg-gray-200 block"
            aria-label="ui-load-earlier-messages"
          >
            Load earlier messages
          </button>
        )}

        <div className="px-3 py-5 space-y-3">
          {chat?.map((item, i) => {
            if (!item) return null;

            const isSent = partner?.id === item?.receiverId;

            return (
              <div key={i} className={`flex gap-[11px] ${isSent ? "justify-end" : ""}`}>
                {/* Avatar */}
                {!isSent && (
                  <div className="h-[36px] w-[36px] rounded-full bg-stone-100 flex-shrink-0 overflow-hidden relative">
                    <Image src={partner?.photo || "/images/avatar.png"} alt="avatar" width={36} height={36} className="image-fill-cover" />
                  </div>
                )}

                {/* Message Bubble */}
                <div className={`flex flex-col ${isSent ? "items-end" : ""} max-w-[70%]`}>
                  <div
                    className={`${isSent ? "border border-coral-red" : "bg-[#EAECF0]"
                      } rounded-md w-full`}
                  >
                    <p className="text-sm font-medium py-2 font-sat px-2 whitespace-pre-wrap break-words">
                      {item.content}
                    </p>
                  </div>
                  <div className="flex justify-between w-full text-xs font-sat font-medium font-sat text-ui-gray-400 mt-1">
                    <span>{moment(item.createdAt).format("h:mm A · MMM D")}</span>
                    {isSent && (
                      <span className="flex items-center font-sat">
                        {item.read ? (
                          <BsCheckAll className="text-green-500 ml-1" size={18} title="Read" />
                        ) : (
                          <BsCheck className="ml-1" size={18} title="Sent" />
                        )}
                      </span>
                    )}
                  </div>
                </div>

                {/* Sender Avatar */}
                {isSent && (
                  <div className="h-[36px] w-[36px] rounded-full bg-stone-200 flex-shrink-0 overflow-hidden relative">
                    <Image src={user?.avatar || "/images/avatar.png"} alt="avatar" width={36} height={36} className="image-fill-cover object-cover" />
                  </div>
                )}
              </div>
            );
          })}

          {chatEmpty && (
            <div className="flex justify-center items-center h-[420px]">
              <p className="text-ui-gray-500 text-lg font-sat font-medium">No messages yet. Start a conversation!</p>
            </div>
          )}

          {/* Dummy element to scroll to - positioned at the very bottom */}
          <div ref={bottomRef} className="h-[1px] w-full" />
        </div>
      </div>

      {/* Chat Input */}
      <ChatInput
        partnerId={partner.id}
        partner={partner}
        onMessageSent={handleMessageSent}
        chatEmpty={chatEmpty}
      />
    </div>
  );
}