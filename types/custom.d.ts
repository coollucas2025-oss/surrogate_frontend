// Declare the MarkAsRead module
declare module '@/components/chat/MarkAsRead' {
  export function useMarkMessagesAsRead(): {
    markAsRead: (conversationId: string | number) => void;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
  };
} 