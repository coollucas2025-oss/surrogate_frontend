"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/utils/api";
import Button from "./button";
import Image from "next/image";

interface EmailVerificationModalProps {
  email: string;
  onClose: () => void;
}

export default function EmailVerificationModal({ email, onClose }: EmailVerificationModalProps) {
  const [isResending, setIsResending] = useState(false);

  const handleResendEmail = async () => {
    try {
      setIsResending(true);
      await api.auth.sendVerificationEmail({ email });
      toast.success("Verification email sent successfully!");
    } catch (error) {
      console.error("Failed to resend verification email:", error);
      toast.error("Failed to resend verification email. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 flex items-center justify-center">
            <Image 
              src="/images/icons/email-verification.svg" 
              alt="Email verification" 
              width={96} 
              height={96}
              className="object-contain"
            />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800">Email verification required</h2>
          
          <p className="text-gray-600">
            To activate your account, please click the verification link in the email we sent to{" "}
            <span className="font-medium">{email}</span>
          </p>
          
          <div className="flex flex-col w-full gap-3 pt-2">
            <Button 
              onClick={handleResendEmail} 
              disabled={isResending}
              variant="danger"
              className="w-full"
            >
              {isResending ? "SENDING..." : "RESEND EMAIL"}
            </Button>
            
            <Button 
              onClick={onClose} 
              variant="outline"
              className="w-full border-dark-gray text-dark-gray hover:bg-gray-100"
            >
              CLOSE
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
