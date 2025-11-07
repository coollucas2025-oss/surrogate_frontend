"use client";

import { useState, useEffect, useRef } from "react";
import PartnerList from "@/components/pages/(dashboard)/messages/partner-list";
import ChatHistory from "@/components/pages/(dashboard)/messages/chat-history";
import { BiSolidError } from "react-icons/bi";
import { ChatAction, useReactQueryChatPermission } from "@/api/chat";
import useChat from "@/hooks/state/useChat";
import { useRouter } from "next/navigation";
import { parseAsString, useQueryState } from "nuqs";
import { useMediaQuery, useIsClient } from "usehooks-ts";
import { initNotificationServices, requestNotificationPermission } from "@/lib/services/notificationService";
import ChatSafetyAlert from "@/components/common/alerts/chat-safety-alert";
import { useAuth } from "@/app/authProvider";

export default function Messages() {
  const [partner, setPartner] = useState(null);
  const [showChatList, setShowChatList] = useState(true);
  const [headerHeight, setHeaderHeight] = useState(64); // Default header height
  const containerRef = useRef(null);
  const { withUser } = useChat();
  const router = useRouter();
  const [partnerId, setPartnerId] = useQueryState("partner", parseAsString);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const isClient = useIsClient();
  const { user } = useAuth();

  // Helper function to check if the error is premium subscription related
  const isPremiumSubscriptionError = (reason: string | null): boolean => {
    if (!reason) return false;
    return reason === 'Premium subscription required to chat with surrogates' ||
      reason === 'Premium subscription required to reply or start chats';
  };

  // Measure header height after component mounts
  useEffect(() => {
    // Only run this effect on the client-side when isClient is true
    if (!isClient) return;

    const header = document.querySelector('header');
    if (header) {
      const height = header.offsetHeight;
      setHeaderHeight(height + 40);
    }
  }, [isClient]); // Only depend on isClient to run once when client-side rendering is available

  // Initialize partner from withUser or URL params if available
  useEffect(() => {
    if (partnerId) {

      fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat/partner/${partnerId}`, {
        credentials: 'include'
      })
        .then(res => {
          if (!res.ok) {
            throw new Error(`Failed to fetch partner: ${res.status}`);
          }
          return res.json();
        })
        .then(data => {
          if (data) {
            // Log agency-related information for debugging
            if (data.role === 'AGENCY_CLIENT' || data.agencyInfo) {
              setPartner(data);
            }
            setPartner(data);
            if (isMobile) {
              setShowChatList(false);
            }
          }
        })
        .catch(err => {
          console.error("[Messages] Error fetching partner:", err);
        });
    } else if (withUser) {

      // Ensure withUser has consistent structure with API response
      const partnerData = { ...withUser };

      // If legacy format with agencyId/agencyName at the root level, convert to new format
      if (partnerData.agencyId && !partnerData.agencyInfo) {

        delete partnerData.agencyId;
        delete partnerData.agencyName;
      }

      // Set the updated partner data
      setPartner(partnerData);
      if (isMobile) {
        setShowChatList(false);
      }
    }
  }, [withUser, partnerId, isMobile]);

  // Initialize notification permissions and services
  useEffect(() => {
    // Request notification permission when component mounts
    // Place in a user interaction handler to ensure browser allows it
    const requestPermission = async () => {
      try {
        const result = await requestNotificationPermission();

        // If permission granted, initialize notification services
        if (result) {
          initNotificationServices()
            .then(() => console.log('[NOTIFICATION-DEBUG] Notification services initialized successfully'))
            .catch(err => console.error('[NOTIFICATION-DEBUG] Error initializing notification services:', err));
        }
      } catch (error) {
        console.error('[NOTIFICATION-DEBUG] Error requesting notification permission:', error);
      }
    };

    // Call immediately
    requestPermission();

    // Set up the interval for hourly checks
    const intervalId = setInterval(() => {
      // Only send the request if the user is not actively looking at the chat
      if (document.hidden || !window.location.pathname.includes('/messages')) {
        // API call to trigger email reminders for unread messages
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/email-reminder`, {
          method: 'POST',
          credentials: 'include',
        }).catch(error => {
          console.error('Error triggering email reminders:', error);
        });
      }
    }, 60 * 60 * 1000); // 1 hour in milliseconds

    // Listen for notification clicks to focus on specific chats
    const handleNotificationClick = (event) => {
      const { senderId } = event.detail;
      if (senderId) {
        // Update URL with the partner ID
        router.push(`/dashboard/messages?partner=${senderId}`);
      }
    };

    window.addEventListener('chat:notification:click', handleNotificationClick);

    return () => {
      // Clean up event listeners and interval
      window.removeEventListener('chat:notification:click', handleNotificationClick);
      clearInterval(intervalId);
    };
  }, [router]);

  // Always call the hook, but only pass a partner ID if one exists
  // This ensures hooks are called in the same order every render
  const recipientId = partner?.id || "0"; // Use "0" as a fallback when no partner is selected

  // Use React Query version instead of SWR - check REPLY permission since READ is always allowed
  const { isAllowed: canReplyMessages, deniedReason } = useReactQueryChatPermission(recipientId, ChatAction.REPLY);



  // Check if we should show MembershipStatus based on premium subscription errors
  // We show it when there are premium subscription errors, even if chat is visible
  const shouldShowMembershipStatus = partner && !canReplyMessages && isPremiumSubscriptionError(deniedReason);

  const handleBackToList = () => {
    setShowChatList(true);
  };

  const containerStyle = {
    height: isClient ? `calc(100vh - ${headerHeight}px)` : 'calc(100vh - 118px)',
    maxHeight: isClient ? `calc(100vh - ${headerHeight}px)` : 'calc(100vh - 118px)',
  };

  if (!isClient) {
    return (
      <div className="flex flex-col w-full overflow-hidden lg:px-8 h-[calc(100vh-118px)]">
        <div className="flex items-center justify-center h-full">
          <p>Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col w-full overflow-hidden lg:px-5" style={containerStyle}>


      <div className="flex flex-1 w-full overflow-hidden lg:gap-4">
        {/* Chat List - Hidden on mobile when viewing a conversation */}
        <div className={`${isMobile && !showChatList ? 'hidden' : 'block'} ${isMobile ? 'w-full' : 'w-[320px]'} h-full flex-shrink-0 flex flex-col overflow-hidden`}>
          <PartnerList
            setPartner={(selectedPartner) => {

              if (selectedPartner.role === 'AGENCY_CLIENT' || selectedPartner.agencyInfo) {

              }

              setPartner(selectedPartner);
              if (isMobile) {
                setShowChatList(false);
              }
            }}
            partner={partner}
          />
        </div>

        {/* Chat History - Shown on mobile only when a conversation is selected */}
        <div className={`${isMobile && showChatList ? 'hidden' : 'block'} flex-grow h-full overflow-hidden flex flex-col`}>
          {partner ? (
            <ChatHistory partner={partner} onBack={handleBackToList} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full border border-dark-gray rounded-md grow space-y-2 px-10 text-center">
              <BiSolidError className="text-coral-red" size={38} />
              <h6 className="text-xl text-[#002D40] font-sat font-bold leading-[150%]">Select a conversation to start messaging</h6>
            </div>
          )}
        </div>
      </div>

      {/* Global Chat Safety Alert for desktop view (shown at the bottom) */}
      {!isMobile && (
        <div className="w-full flex-shrink-0 lg:mt-4">
          <ChatSafetyAlert />
        </div>
      )}
    </div>
  );
}
