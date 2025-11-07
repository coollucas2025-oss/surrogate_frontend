import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcherPost } from '@/utils/api';
import { useRef, useCallback } from 'react';

// React Query hook to mark messages as read with debouncing
export function useMarkMessagesAsRead() {
  const queryClient = useQueryClient();
  const lastCalledRef = useRef<{ conversationId?: string | number, timestamp?: number }>({});

  const mutation = useMutation({
    mutationFn: async (conversationId: string | number) => {
      console.log(`[MarkAsRead] Sending mark-as-read request for conversation: ${conversationId}`);

      const URL = `${process.env.NEXT_PUBLIC_API_URL}/chat/conversations/${conversationId}/read`;
      return fetcherPost(URL, {});
    },
    onSuccess: (data, conversationId) => {
      console.log(`[MarkAsRead] Successfully marked messages as read:`, data);

      // Invalidate related queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
      queryClient.invalidateQueries({ queryKey: ['chatPartners'] });
    },
    onError: (error) => {
      console.error("[MarkAsRead] Failed to mark messages as read:", error);
    }
  });

  // Wrap the mutation function with debouncing logic
  const markAsRead = useCallback((conversationId: string | number) => {
    const now = Date.now();

    // Debounce: Don't call if same conversation was marked as read in the last 2 seconds
    if (
      lastCalledRef.current.conversationId === conversationId &&
      lastCalledRef.current.timestamp &&
      now - lastCalledRef.current.timestamp < 2000
    ) {
      console.log(`[MarkAsRead] Skipping duplicate call (${now - lastCalledRef.current.timestamp}ms ago)`);
      return;
    }

    // Don't call if already pending
    if (mutation.isPending) {
      console.log(`[MarkAsRead] Skipping call (another request in progress)`);
      return;
    }

    // Update the tracking ref
    lastCalledRef.current = { conversationId, timestamp: now };

    // Make the API call
    mutation.mutate(conversationId);
  }, [mutation]);

  return {
    markAsRead,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error
  };
} 