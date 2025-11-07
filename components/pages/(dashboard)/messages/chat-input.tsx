"use client";

import { useReactQueryInsertChat, useReactQueryChatPermission, ChatAction } from "@/api/chat";
import { useState, useRef, useEffect } from "react";
import { FiSend } from "react-icons/fi";
import { BiLock } from "react-icons/bi";
import Link from "next/link";
import { useAuth } from "@/app/authProvider";
import { api } from "@/utils/api";

interface ChatInputProps {
  partnerId: string;
  partner?: any;
  className?: string;
  onMessageSent?: () => void;
  chatEmpty?: boolean;
}

export default function ChatInput({ partnerId, partner, className = "", onMessageSent, chatEmpty = false }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const { mutate: sendMessage } = useReactQueryInsertChat();
  const { user } = useAuth();

  const { isAllowed: canReplyChatHistory, deniedReason: replyDeniedReason } = useReactQueryChatPermission(
    partnerId,
    ChatAction.REPLY
  );

  const { isAllowed: canStartChatHistory, deniedReason: startDeniedReason } = useReactQueryChatPermission(
    partnerId,
    ChatAction.START
  );

  const canSendMessage = chatEmpty ? canStartChatHistory : canReplyChatHistory;
  const deniedReason = chatEmpty ? startDeniedReason : replyDeniedReason;

  // Check if user is admin blocked (different message)
  const isAdminBlocked = deniedReason?.includes("no longer active");
  const displayReason = isAdminBlocked ? "This user is no longer active. You cannot reply to this conversation." : deniedReason;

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

  // Helper function to render error message with premium subscription links
  const renderErrorMessage = (reason: string) => {
    if (reason === 'Premium subscription required to chat with surrogates') {
      return (
        <span className="font-sat text-sm text-dark-teal">
          <Link
            href="/memberships/parent"
            className="text-coral-red hover:text-red-700 underline font-medium"
          >
            Premium subscription
          </Link>{' '}
          required to chat with surrogates
        </span>
      );
    }

    if (reason === 'Premium subscription required to reply or start chats') {
      return (
        <span className="font-sat text-sm text-dark-teal">
          <Link
            href="/memberships/agency"
            className="text-coral-red hover:text-red-700 underline font-medium"
          >
            Premium subscription
          </Link>{' '}
          required to reply or start chats
        </span>
      );
    }


    if (reason === 'You need to verify your profile to start a conversation.') {
      return (
        <span className="font-sat text-sm text-dark-teal">
          You need to{' '}
          <span
            onClick={handleVerify}
            className="cursor-pointer text-coral-red hover:text-red-700 underline font-medium"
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
          </span>{' '}
          to start a conversation.
        </span>
      );
    }
    // Return regular text for other error messages
    return reason;
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "40px";

      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 120) + "px";
    }
  }, [message]);

  const handleOnSend = () => {
    if (message.trim() === "") return;

    if (partner?.role === 'AGENCY_CLIENT' && partner?.agencyInfo?.agencyUserId) {
      console.log('[ChatInput] Routing message to agency owner:', {
        fromClient: partner.id,
        toAgencyOwner: partner.agencyInfo.agencyUserId,
        agencyName: partner.agencyInfo.agencyName || 'Unknown Agency'
      });

      sendMessage({
        partnerId: partner.agencyInfo.agencyUserId.toString(),
        message,
        metadata: {
          originalTargetId: partnerId,
          targetType: 'AGENCY_CLIENT'
        }
      });
    } else {
      console.log('[ChatInput] Sending direct message to:', {
        partnerId,
        role: partner?.role || 'Unknown'
      });

      sendMessage({ partnerId, message });
    }

    setMessage("");
    if (onMessageSent) {
      onMessageSent();
    }
  };

  const handleEnter = (event) => {
    if (event?.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleOnSend();
    }
  };

  return (
    <div className={`border-t border-dark-gray py-[10px] px-[10px] bg-white shadow-sm rounded-md ${className}`}>
      {canSendMessage ? (
        <div className="relative min-h-[42px] mt-[6px] max-h-[140px]">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleEnter}
            placeholder="Type your message..."
            className="w-full min-h-[42px] text-[#002D40] font-medium max-h-[120px] border border-gray-200 rounded-md px-4 py-2 pr-12 resize-none focus:outline-none focus:border-coral-red placeholder:text-gray-500 font-sat"
            rows={1}
          />
          <div className="absolute right-3 top-0 h-[42px] bottom-0 flex items-center">
            <button
              onClick={handleOnSend}
              type="submit"
              className="text-coral-red hover:text-red-700 font-sat transition-colors"
              aria-label="Send message"
            >
              <FiSend size={20} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-coral-red border border-coral-red rounded-md py-3 px-5">
          <BiLock size={20} />
          <p className="text-sm font-medium">
            {displayReason ? renderErrorMessage(displayReason) : "You cannot send messages in this conversation"}
          </p>
        </div>
      )}
    </div>
  );
} 