"use client";
import useSWR, { mutate } from "swr";
import { useMemo, useState, useEffect } from "react";
import { useQuery, useQueryClient, useMutation, useInfiniteQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

// utils
import { api, apiClient, ensureData } from "@/utils/api";
import { usePusher } from "@/hooks/usePusher";
import { useAuth } from "@/app/authProvider";
import { sendChatNotification } from '@/lib/services/notificationService';

// Custom fetchers that work with the updated API client
const fetcher = (url) => apiClient.get(url);
const fetcherPost = (url, data) => apiClient.post(url, data);

export enum ChatAction {
  READ = 'read',
  REPLY = 'reply',
  START = 'start'
}

export const endpoints = {
  key: "api/chat",
  list: "/users", // server URL
  update: "/filter", // server URL
};

// Add types at the top of the file
interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  receiverId: number;
  content: string;
  read: boolean;
  createdAt: string;
}

interface PaginationMetadata {
  totalMessages: number;
  hasMore: boolean;
  nextCursor: number | null;
  limit: number;
}

interface MessagesResponse {
  messages: Message[];
  pagination: PaginationMetadata;
}

// Helper function to safely extract data
function extractData<T>(response: any): T {
  if (response && typeof response === 'object') {
    if ('data' in response) {
      return response.data as T;
    }
    return response as T;
  }
  return response as T;
}

export function useGetPartners() {
  const { data: rawData, isLoading, error, isValidating } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/chat/chat-users`,
    fetcher,
    {
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  // Use ensureData to safely extract partners
  const data = ensureData<{ partners: any[] }>(rawData);

  const memoizedValue = useMemo(
    () => ({
      partners: data?.partners || [], // Direct access works now
      partnersLoading: isLoading,
      partnersError: error,
      partnersValidating: isValidating,
      partnersEmpty: !isLoading && !data?.partners?.length,
    }),
    [data, error, isLoading, isValidating]
  );

  return memoizedValue;
}

export function useGetChat(partnerId) {
  // Always call usePusher with empty string as fallback
  const channelName = partnerId ? `chat-channel-${partnerId}` : '';
  const channel = usePusher(channelName);

  const { data: rawData, isLoading, error, isValidating, mutate } = useSWR(
    partnerId ? `${process.env.NEXT_PUBLIC_API_URL}/chat/messages/${partnerId}` : null,
    fetcher,
    {
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  // Use ensureData to safely extract data
  const data = ensureData<any[]>(rawData);

  useEffect(() => {
    if (!channel || !partnerId) return;

    channel.bind("new-message", (newData) => {
      mutate();
    });

    return () => {
      if (channel) {
        channel.unbind_all();
      }
    };
  }, [channel, mutate, partnerId]);

  const memoizedValue = useMemo(
    () => ({
      chat: data || [],
      chatLoading: isLoading,
      chatError: error,
      chatValidating: isValidating,
      chatEmpty: !isLoading && !data?.length,
      mutate, // Expose mutate to update the local cache
    }),
    [data, error, isLoading, isValidating, mutate]
  );

  return memoizedValue;
}

export async function insertChat(partnerId, message) {
  const URL = `${process.env.NEXT_PUBLIC_API_URL}/chat/messages/${partnerId}`;

  // Update local state immediately
  // mutate(
  //   URL,
  //   (currentChat) => {
  //     const addedChat = [...(currentChat || []), newChat];
  //     return addedChat;
  //   },
  //   false
  // );

  // Persist the new chat on the server
  try {
    const response = await fetcherPost(URL, { content: message });
    // Revalidate the data to ensure it's up-to-date
    mutate(URL);
    mutate(`${process.env.NEXT_PUBLIC_API_URL}/chat/chat-users`);
    return response;
  } catch (error) {
    console.error("Failed to insert chat:", error);
    // Revert the local state if the server request fails
    mutate(URL);
    throw error;
  }
}

// New hook to check chat permissions
export const useChatPermission = (targetUserId, action = ChatAction.START) => {
  // Only make the API call if we have a valid ID that's not our fallback "0"
  const shouldFetch = targetUserId && targetUserId !== "0";

  const { data: response, error, isLoading } = useSWR(
    shouldFetch ? `/chat/permission/${targetUserId}?action=${action}` : null,
    fetcher
  );

  // Use the helper to extract data safely
  const data = extractData<{ allowed?: boolean; reason?: string }>(response);

  return {
    isAllowed: shouldFetch && data?.allowed || false,
    deniedReason: data?.reason || '',
    isLoading,
    error,
  };
};

// React Query version of the chat permission hook
export const useReactQueryChatPermission = (targetUserId, action = ChatAction.START) => {
  const shouldFetch = targetUserId && targetUserId !== "0";

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['chatPermission', targetUserId, action],
    queryFn: () => fetcher(`/chat/permission/${targetUserId}?action=${action}`),
    enabled: shouldFetch,
  });

  // Use the helper to extract data safely
  const data = extractData<{ allowed?: boolean; reason?: string }>(response);

  return {
    isAllowed: shouldFetch && data?.allowed || false,
    deniedReason: data?.reason || '',
    isLoading,
    error,
  };
};

// React Query version of the useGetChat hook
export function useReactQueryGetChat(partnerId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const currentUserId = user?.id;
  const router = useRouter();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

  // State to track conversation ID
  const [conversationId, setConversationId] = useState(null);

  // Track processed message IDs to prevent duplicate notifications
  const [processedMessageIds, setProcessedMessageIds] = useState(new Set());

  // Helper functions for notifications
  const getSenderDetails = async (senderId) => {
    console.log(`[NOTIFICATION-DEBUG] Fetching sender details for ID: ${senderId}`);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat/partner/${senderId}`, {
        credentials: 'include'
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch sender: ${res.status}`);
      }

      const data = await res.json();
      console.log(`[NOTIFICATION-DEBUG] Sender details received:`, data);
      return data;
    } catch (error) {
      console.error(`[NOTIFICATION-DEBUG] Error fetching sender details:`, error);
      throw error;
    }
  };

  const getSenderDisplayName = (sender) => {
    return sender?.name || 'New message';
  };

  // Track if window is focused - initialize properly
  const [isWindowFocused, setIsWindowFocused] = useState(() => {
    if (typeof document !== 'undefined') {
      return !document.hidden;
    }
    return true; // Default to true if document is not available
  });

  // Track previous message count to detect new messages
  const [previousMessagesCount, setPreviousMessagesCount] = useState(0);

  // Update focus state on window focus/blur
  useEffect(() => {
    const handleVisibilityChange = () => {
      const newFocusState = !document.hidden;
      console.log(`[Chat] Document visibility changed: ${newFocusState ? 'visible' : 'hidden'}`);
      setIsWindowFocused(newFocusState);
    };

    const handleFocus = () => {
      console.log('[Chat] Window focused');
      setIsWindowFocused(true);
    };

    const handleBlur = () => {
      console.log('[Chat] Window blurred');
      setIsWindowFocused(false);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Get chat messages with this partner using infinite query
  const {
    data,
    isLoading: chatLoading,
    error: chatError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery<MessagesResponse>({
    queryKey: ['chatMessages', partnerId],
    queryFn: async ({ pageParam = null }) => {
      // If pageParam is null, get the latest messages
      // Otherwise use the cursor to get older messages
      const url = pageParam
        ? `${process.env.NEXT_PUBLIC_API_URL}/chat/messages/${partnerId}?before_id=${pageParam}&limit=30`
        : `${process.env.NEXT_PUBLIC_API_URL}/chat/messages/${partnerId}?limit=30`;

      // Get data and ensure it matches the MessagesResponse interface
      const response = await apiClient.get(url);
      // Transform to match expected format using the helper
      return extractData<MessagesResponse>(response);
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasMore ? lastPage.pagination.nextCursor : undefined,
    enabled: !!partnerId,
    initialPageParam: null
  });

  // Extract all messages from all pages
  const chatData = useMemo(() => {
    if (!data) return [];

    // Flatten the pages of messages
    return data.pages.flatMap(page => page.messages);
  }, [data]);

  // Extract conversation ID when messages load
  useEffect(() => {
    if (chatData && chatData.length > 0) {
      const id = chatData[0].conversationId;
      console.log(`[Chat] Setting conversation ID to: ${id}`);
      setConversationId(id);
    }
  }, [chatData]);

  // Effect to detect new messages and trigger notifications
  useEffect(() => {
    if (!chatData || !currentUserId) {
      console.log('[Chat] Not checking for new messages - missing chatData or currentUserId');
      return;
    }

    const currentMessagesCount = chatData.length;
    console.log(`[NOTIFICATION-DEBUG] Current message count: ${currentMessagesCount}, Previous: ${previousMessagesCount}`);

    // Skip first load
    if (previousMessagesCount === 0) {
      console.log(`[Chat] Initial load of ${currentMessagesCount} messages - not triggering notifications`);
      setPreviousMessagesCount(currentMessagesCount);
      return;
    }

    // Check if we have new messages by comparing counts
    const hasNewMessages = currentMessagesCount > previousMessagesCount;
    console.log(`[NOTIFICATION-DEBUG] Has new messages: ${hasNewMessages}`);

    if (hasNewMessages) {
      console.log(`[Chat] New messages detected: ${currentMessagesCount} > ${previousMessagesCount}`);

      // Get the newest message (since messages are chronological, it's the last one)
      const newestMessage = chatData[chatData.length - 1];

      console.log('[NOTIFICATION-DEBUG] Newest message:', {
        id: newestMessage?.id,
        content: newestMessage?.content?.substring(0, 30) + '...',
        senderId: newestMessage?.senderId,
        receiverId: newestMessage?.receiverId,
        currentUserId: currentUserId,
        conversationId: newestMessage?.conversationId
      });

      // Skip if we've already processed this message
      if (processedMessageIds.has(newestMessage.id)) {
        console.log(`[NOTIFICATION-DEBUG] Skipping already processed message (count effect): ${newestMessage.id}`);
        setPreviousMessagesCount(currentMessagesCount);
        return;
      }

      // Only notify if the message is from the partner (not from current user)
      if (newestMessage && newestMessage.senderId !== currentUserId) {
        console.log('[NOTIFICATION-DEBUG] Message is from partner, checking notification conditions');

        // Don't show notification if we're already in the conversation with this partner
        const isInCurrentConversation = pathname.includes(`/messages/${partnerId}`);

        console.log('[NOTIFICATION-DEBUG] Notification conditions:', {
          windowFocused: isWindowFocused,
          inConversation: isInCurrentConversation,
          pathname: pathname,
          partnerId: partnerId,
          conversationId: conversationId
        });

        // Only show notification if window is not focused OR we're not in this conversation
        if (!isWindowFocused || !isInCurrentConversation) {
          console.log('[NOTIFICATION-DEBUG] Showing notification for new message');

          // Mark message as processed to prevent duplicate notifications
          setProcessedMessageIds(prev => new Set([...prev, newestMessage.id]));

          if (!conversationId) {
            console.warn('[NOTIFICATION-DEBUG] No conversationId available for notification');
            if (newestMessage.conversationId) {
              console.log(`[NOTIFICATION-DEBUG] Setting conversationId from newest message: ${newestMessage.conversationId}`);
              setConversationId(newestMessage.conversationId);
            }
          }

          // Get sender details
          console.log(`[NOTIFICATION-DEBUG] Fetching sender details for ID: ${newestMessage.senderId}`);
          getSenderDetails(newestMessage.senderId)
            .then(sender => {
              const senderName = getSenderDisplayName(sender);
              console.log(`[NOTIFICATION-DEBUG] Sending notification for ${senderName} (count effect)`);

              // Use message conversationId as fallback if our state doesn't have it
              const chatConversationId = conversationId || newestMessage.conversationId;

              if (chatConversationId) {
                console.log(`[NOTIFICATION-DEBUG] Calling sendChatNotification with:`, {
                  senderName,
                  partnerId,
                  contentPreview: newestMessage.content.substring(0, 30) + '...',
                  conversationId: chatConversationId
                });

                try {
                  sendChatNotification(
                    {
                      name: senderName,
                      id: partnerId,
                      photo: sender.photo || '/images/avatar.png'
                    },
                    newestMessage.content,
                    chatConversationId
                  );
                  console.log('[NOTIFICATION-DEBUG] sendChatNotification called successfully');
                } catch (error) {
                  console.error('[NOTIFICATION-DEBUG] Error calling sendChatNotification:', error);
                }
              } else {
                console.error('[NOTIFICATION-DEBUG] Cannot send notification: No valid conversationId found');
              }
            })
            .catch(error => {
              console.error('[NOTIFICATION-DEBUG] Failed to fetch sender details:', error);
              // Fall back to basic notification
              if (conversationId || newestMessage.conversationId) {
                try {
                  console.log('[NOTIFICATION-DEBUG] Sending fallback notification');
                  sendChatNotification(
                    {
                      name: 'New message',
                      id: partnerId,
                      photo: '/images/avatar.png'
                    },
                    newestMessage.content,
                    conversationId || newestMessage.conversationId
                  );
                } catch (fallbackError) {
                  console.error('[NOTIFICATION-DEBUG] Error sending fallback notification:', fallbackError);
                }
              } else {
                console.error('[NOTIFICATION-DEBUG] Cannot send fallback notification: No valid conversationId found');
              }
            });
        } else {
          console.log('[NOTIFICATION-DEBUG] Not showing notification - window focused and in conversation');
        }
      } else {
        console.log('[NOTIFICATION-DEBUG] New message is from current user or invalid, not showing notification');
      }
    }

    // Update the previous count
    setPreviousMessagesCount(currentMessagesCount);
  }, [chatData, currentUserId, isWindowFocused, partnerId, previousMessagesCount, pathname, conversationId, processedMessageIds]);

  // Set up the conversation channel when ID is available - Always call usePusher with empty string as fallback
  const conversationChannelName = conversationId ? `conversation-${conversationId}` : '';
  const conversationChannel = usePusher(conversationChannelName);

  useEffect(() => {
    if (!conversationChannel || !conversationId) return;

    console.log(`[NOTIFICATION-DEBUG] Setting up Pusher listener for channel: ${conversationChannelName}`);

    conversationChannel.bind("new-message", (data) => {
      console.log('[NOTIFICATION-DEBUG] Received new-message event from Pusher:', data);

      // Process new message for notification
      if (data && data.message && currentUserId) {
        const newMessage = data.message;

        // Skip if we've already processed this message
        if (processedMessageIds.has(newMessage.id)) {
          console.log(`[NOTIFICATION-DEBUG] Skipping already processed message: ${newMessage.id}`);
          return;
        }

        // Only notify if the message is from the partner (not from current user)
        if (newMessage.senderId !== currentUserId) {
          console.log('[NOTIFICATION-DEBUG] New message is from partner, checking notification conditions');

          // Don't show notification if we're already in the conversation with this partner
          const isInCurrentConversation = pathname.includes(`/messages/${partnerId}`);

          console.log('[NOTIFICATION-DEBUG] Notification conditions:', {
            windowFocused: isWindowFocused,
            inConversation: isInCurrentConversation,
            conversationId: newMessage.conversationId
          });

          // Only show notification if window is not focused OR we're not in this conversation
          if (!isWindowFocused || !isInCurrentConversation) {
            console.log('[NOTIFICATION-DEBUG] Showing notification for new message from Pusher event');

            // Mark message as processed to prevent duplicate notifications
            setProcessedMessageIds(prev => new Set([...prev, newMessage.id]));

            // Get sender details
            getSenderDetails(newMessage.senderId)
              .then(sender => {
                const senderName = getSenderDisplayName(sender);
                console.log(`[NOTIFICATION-DEBUG] Sending notification for ${senderName}`);

                try {
                  sendChatNotification(
                    {
                      name: senderName,
                      id: newMessage.senderId,
                      photo: sender.photo || '/images/avatar.png'  // Ensure photo is passed correctly
                    },
                    newMessage.content,
                    newMessage.conversationId
                  );
                  console.log('[NOTIFICATION-DEBUG] Notification sent successfully from Pusher event');
                } catch (error) {
                  console.error('[NOTIFICATION-DEBUG] Error sending notification from Pusher event:', error);
                }
              })
              .catch(error => {
                console.error('[NOTIFICATION-DEBUG] Failed to fetch sender details for Pusher notification:', error);
                // Fall back to basic notification
                try {
                  sendChatNotification(
                    {
                      name: 'New message',
                      id: newMessage.senderId,
                      photo: '/images/avatar.png'
                    },
                    newMessage.content,
                    newMessage.conversationId
                  );
                } catch (fallbackError) {
                  console.error('[NOTIFICATION-DEBUG] Error sending fallback notification from Pusher event:', fallbackError);
                }
              });
          } else {
            console.log('[NOTIFICATION-DEBUG] Not showing notification - window focused and in conversation');
          }
        } else {
          console.log('[NOTIFICATION-DEBUG] New message from Pusher is from current user, not showing notification');
        }
      }

      // Invalidate and refetch when a new message arrives
      refetch();
    });

    return () => {
      console.log(`[NOTIFICATION-DEBUG] Cleaning up Pusher listener for channel: ${conversationChannelName}`);
      if (conversationChannel) {
        conversationChannel.unbind_all();
      }
    };
  }, [conversationChannel, partnerId, conversationId, refetch, currentUserId, isWindowFocused, pathname, processedMessageIds]);

  // Also listen for user-specific updates - Always call usePusher with empty string as fallback
  const userChannelName = currentUserId ? `user-${currentUserId}` : '';
  const userChannel = usePusher(userChannelName);

  useEffect(() => {
    if (!userChannel || !currentUserId) return;

    console.log(`[NOTIFICATION-DEBUG] Setting up Pusher listener for user channel: ${userChannelName}`);

    userChannel.bind("conversation-update", (data) => {
      console.log('[NOTIFICATION-DEBUG] Received conversation-update event from Pusher:', data);

      // Update the partners list when conversations change
      queryClient.invalidateQueries({ queryKey: ['chatPartners'] });

      // Also update messages if this is relevant to current chat
      refetch();

      // Check if this conversation update contains the current partnerId
      if (data && data.conversations && partnerId) {
        const partnerConversation = data.conversations.find(conv => conv.id === Number(partnerId));
        if (partnerConversation && partnerConversation.lastMessage) {
          console.log('[NOTIFICATION-DEBUG] Found relevant conversation update for current partner:', partnerConversation);

          // We need to get the actual message from the API
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat/messages/${partnerId}?limit=1`, {
            credentials: 'include'
          })
            .then(res => res.json())
            .then(messageData => {
              if (messageData && messageData.messages && messageData.messages.length > 0) {
                const newMessage = messageData.messages[0];

                // Skip if we've already processed this message
                if (processedMessageIds.has(newMessage.id)) {
                  console.log(`[NOTIFICATION-DEBUG] Skipping already processed message (user channel): ${newMessage.id}`);
                  return;
                }

                // Only notify if the message is from the partner (not from current user)
                if (newMessage.senderId !== currentUserId) {
                  console.log('[NOTIFICATION-DEBUG] New message is from partner, checking notification conditions');

                  // Don't show notification if we're already in the conversation with this partner
                  const isInCurrentConversation = pathname.includes(`/messages/${partnerId}`);

                  console.log('[NOTIFICATION-DEBUG] Notification conditions from user channel:', {
                    windowFocused: isWindowFocused,
                    inConversation: isInCurrentConversation,
                    conversationId: newMessage.conversationId
                  });

                  // Only show notification if window is not focused OR we're not in this conversation
                  if (!isWindowFocused || !isInCurrentConversation) {
                    console.log('[NOTIFICATION-DEBUG] Showing notification for new message from user channel event');

                    // Mark message as processed to prevent duplicate notifications
                    setProcessedMessageIds(prev => new Set([...prev, newMessage.id]));

                    // Get sender details
                    getSenderDetails(newMessage.senderId)
                      .then(sender => {
                        const senderName = getSenderDisplayName(sender);
                        console.log(`[NOTIFICATION-DEBUG] Sending notification for ${senderName} (user channel)`);

                        try {
                          sendChatNotification(
                            {
                              name: senderName,
                              id: newMessage.senderId,
                              photo: sender.photo || '/images/avatar.png'
                            },
                            newMessage.content,
                            newMessage.conversationId
                          );
                          console.log('[NOTIFICATION-DEBUG] Notification sent successfully from user channel event');
                        } catch (error) {
                          console.error('[NOTIFICATION-DEBUG] Error sending notification from user channel event:', error);
                        }
                      })
                      .catch(error => {
                        console.error('[NOTIFICATION-DEBUG] Failed to fetch sender details for user channel notification:', error);
                        // Fall back to basic notification
                        try {
                          sendChatNotification(
                            {
                              name: 'New message',
                              id: newMessage.senderId,
                              photo: '/images/avatar.png'
                            },
                            newMessage.content,
                            newMessage.conversationId
                          );
                        } catch (fallbackError) {
                          console.error('[NOTIFICATION-DEBUG] Error sending fallback notification from user channel event:', fallbackError);
                        }
                      });
                  } else {
                    console.log('[NOTIFICATION-DEBUG] Not showing notification - window focused and in conversation');
                  }
                } else {
                  console.log('[NOTIFICATION-DEBUG] New message from user channel is from current user, not showing notification');
                }
              }
            })
            .catch(error => {
              console.error('[NOTIFICATION-DEBUG] Error fetching latest message for notification:', error);
            });
        }
      }
    });

    return () => {
      console.log(`[NOTIFICATION-DEBUG] Cleaning up Pusher listener for user channel: ${userChannelName}`);
      if (userChannel) {
        userChannel.unbind_all();
      }
    };
  }, [userChannel, partnerId, queryClient, currentUserId, refetch, isWindowFocused, pathname, processedMessageIds]);

  // Better tracking of read status in the chat messages - Always call usePusher with empty string as fallback
  const readChannelName = conversationId ? `conversation-${conversationId}-read` : '';
  const readStatusChannel = usePusher(readChannelName);

  useEffect(() => {
    // Don't set up messaging tracking if no valid channel or data
    if (!readStatusChannel || !chatData || !partnerId || !conversationId) return;

    // Add a listener for read status update events
    const handleReadStatusUpdates = (data) => {
      // If we get a read status update for messages in this conversation
      if (data.messageIds && data.messageIds.length > 0) {
        // Update the local cache to reflect that messages have been read
        queryClient.setQueryData<{ pages: MessagesResponse[] }>(['chatMessages', partnerId], (oldData) => {
          if (!oldData) return oldData;

          // Update messages in each page
          return {
            ...oldData,
            pages: oldData.pages.map(page => ({
              ...page,
              messages: page.messages.map(message => {
                // If this message ID is in the list of read messages, mark it as read
                if (data.messageIds.includes(message.id)) {
                  return { ...message, read: true };
                }
                return message;
              })
            }))
          };
        });
      }
    };

    readStatusChannel.bind('messages-read', handleReadStatusUpdates);

    return () => {
      readStatusChannel.unbind('messages-read');
    };
  }, [readStatusChannel, chatData, partnerId, conversationId, queryClient]);

  return {
    chat: chatData || [],
    chatLoading,
    chatError,
    chatEmpty: !chatLoading && (!chatData || chatData.length === 0),
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  };
}

// React Query version of the useGetPartners hook
export function useReactQueryGetPartners() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['chatPartners'],
    queryFn: () => fetcher(`${process.env.NEXT_PUBLIC_API_URL}/chat/chat-users`),
  });

  // Use the helper to extract data safely
  const data = extractData<{ partners: any[] }>(response);

  // Listen for user-specific chat updates - Always call usePusher with empty string as fallback
  const userId = user?.id;
  const userChannelName = userId ? `user-${userId}` : '';
  const userChannel = usePusher(userChannelName);

  useEffect(() => {
    if (!userChannel || !userId) return;

    userChannel.bind("conversation-update", (data) => {
      queryClient.invalidateQueries({ queryKey: ['chatPartners'] });
    });

    return () => {
      if (userChannel) {
        userChannel.unbind_all();
      }
    };
  }, [userChannel, queryClient, userId]);

  return {
    partners: data?.partners || [],
    partnersLoading: isLoading,
    partnersError: error,
    partnersEmpty: !isLoading && !data?.partners?.length,
  };
}

// React Query version of the insertChat function
export function useReactQueryInsertChat() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const currentUserId = user?.id;

  return useMutation({
    mutationFn: async ({
      partnerId,
      message,
      metadata
    }: {
      partnerId: string,
      message: string,
      metadata?: {
        originalTargetId?: string,
        targetType?: string
      }
    }) => {
      const URL = `${process.env.NEXT_PUBLIC_API_URL}/chat/messages/${partnerId}`;
      try {
        // Include metadata in the request if provided
        const payload = metadata
          ? { content: message, metadata }
          : { content: message };

        const response = await fetcherPost(URL, payload);
        return response;
      } catch (error) {
        // Extract and throw the error message from the API response if available
        if (error.response?.data?.message) {
          throw new Error(error.response.data.message);
        }
        if (error.response?.data?.error) {
          throw new Error(error.response.data.error);
        }
        throw error;
      }
    },
    onSuccess: (data, variables: {
      partnerId: string,
      message: string,
      metadata?: {
        originalTargetId?: string,
        targetType?: string
      }
    }) => {
      // Get the conversation ID from the response if available
      const responseData = extractData<{ message?: { conversationId?: number } }>(data);
      const conversationId = responseData?.message?.conversationId;

      // Invalidate and refetch both the messages and partners list
      queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.partnerId] });
      queryClient.invalidateQueries({ queryKey: ['chatPartners'] });

      // If we have conversation ID in the response, we can update that query too
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
      }

      // If we're routing to an agency owner (for an agency client), also invalidate the original target's messages
      if (variables.metadata?.originalTargetId) {
        queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.metadata.originalTargetId] });
      }
    },
    onError: (error) => {
      console.error("Failed to send message:", error);
    }
  });
}

// React Query function to initiate a new chat with a user
export function useReactQueryInitChat() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const currentUserId = user?.id;

  return useMutation({
    mutationFn: async ({ partnerId, initialMessage }: { partnerId: string, initialMessage: string }) => {
      const URL = `${process.env.NEXT_PUBLIC_API_URL}/chat/messages/${partnerId}`;
      try {
        const response = await fetcherPost(URL, { content: initialMessage });
        return response;
      } catch (error) {
        // Extract and throw the error message from the API response if available
        if (error.response?.data?.message) {
          throw new Error(error.response.data.message);
        }
        if (error.response?.data?.error) {
          throw new Error(error.response.data.error);
        }
        throw error;
      }
    },
    onSuccess: (data, variables) => {
      // Get the conversation ID from the response if available
      const responseData = extractData<{ message?: { conversationId?: number } }>(data);
      const conversationId = responseData?.message?.conversationId;

      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.partnerId] });
      queryClient.invalidateQueries({ queryKey: ['chatPartners'] });

      // If we have conversation ID in the response, we can update that query too
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
      }
    },
    onError: (error) => {
      console.error("Failed to initiate chat:", error);
    }
  });
}
