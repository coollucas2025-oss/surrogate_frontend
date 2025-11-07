"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useReactQueryInitChat, useReactQueryChatPermission, ChatAction } from '@/api/chat';
import useChat from '@/hooks/state/useChat';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Button from '@/components/ui/button';

interface MessageButtonProps {
  userId: string | number;
  userName: string;
  className?: string;
  buttonText?: string;
  redirectAfterSend?: boolean;
}

export default function MessageButton({
  userId,
  userName,
  className = "h-[26px] !leading-[26px] text-xs px-2 border border-coral-red text-coral-red px-6 rounded-[6px] hover:bg-coral-red hover:text-white",
  buttonText = "MESSAGE",
  redirectAfterSend = true
}: MessageButtonProps) {
  const router = useRouter();
  const { setWithUser } = useChat();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Check permission to send messages
  const { isAllowed, deniedReason, isLoading } = useReactQueryChatPermission(userId.toString(), ChatAction.START);

  // Use the React Query mutation for initiating a chat
  const { mutate: initChat, isPending } = useReactQueryInitChat();

  const handleButtonClick = () => {
    if (isLoading) return;

    if (!isAllowed) {
      setError(deniedReason || "You don't have permission to message this user");
      setIsDialogOpen(true);
      return;
    }

    // Open dialog to compose a message
    setError("");
    setIsDialogOpen(true);
  };

  const handleSendMessage = () => {
    if (!message.trim()) {
      setError("Please enter a message");
      return;
    }

    initChat(
      {
        partnerId: userId.toString(),
        initialMessage: message.trim()
      },
      {
        onSuccess: (data) => {
          setIsDialogOpen(false);

          // Store the partner in local state for the chat page
          if (redirectAfterSend) {
            const partnerInfo = {
              id: userId.toString(),
              name: userName
            };
            setWithUser(partnerInfo);

            // Navigate to messages page
            router.push('/dashboard/messages');
          }
        },
        onError: (err: any) => {
          // Extract and display the most specific error message possible
          console.error("Message error:", err); // Log the full error for debugging
          
          let errorMessage = "Failed to send message. Please try again.";
          
          if (err?.message) {
            errorMessage = err.message;
          } else if (typeof err === 'string') {
            errorMessage = err;
          } else if (err?.response?.data?.message) {
            errorMessage = err.response.data.message;
          } else if (err?.response?.data?.error) {
            errorMessage = err.response.data.error;
          }
          
          setError(errorMessage);
        }
      }
    );
  };

  return (
    <>
      <button
        onClick={handleButtonClick}
        className={className}
        disabled={isLoading}
      >
        {buttonText}
      </button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Send Message to {userName}</DialogTitle>
          </DialogHeader>

          {error && (
            <div className="text-coral-red text-sm mt-2">{error}</div>
          )}

          {!error || error === "Please enter a message" ? (
            <>
              <div className="mt-4">
                <textarea
                  className="w-full border border-dark-gray rounded-md p-2 min-h-[100px]"
                  placeholder="Type your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <DialogFooter className="mt-4">
                <Button
                  onClick={() => setIsDialogOpen(false)}
                  variant="gray-outline"
                  className=""
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSendMessage}
                  variant="danger"
                  className=""
                  disabled={isPending}
                >
                  {isPending ? "Sending..." : "Send Message"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <DialogFooter className="mt-4">
              <Button
                onClick={() => setIsDialogOpen(false)}
                variant="gray-outline"
                className=""
              >
                Close
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
} 