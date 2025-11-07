import React from 'react';
import Image from "next/image";
import Button from "./button";
import { IoCloseSharp } from "react-icons/io5";

interface GoogleLoginModalProps {
  onClose: () => void;
}

export default function GoogleLoginModal({ onClose }: GoogleLoginModalProps) {
  const handleGoogleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <IoCloseSharp size={24} />
        </button>

        <div className="text-center space-y-4">
          <h4 className="text-xl font-bold text-dark-teal">Google Sign In Required</h4>
          <p className="text-gray-600">
            This email address is registered with Google. Please continue with Google Sign In to access your account.
          </p>

          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-dark-gray rounded-md hover:bg-dark-gray transition-colors duration-300"
          >
            <Image height={24} width={24} src="/images/icons/google-icon.svg" alt="Google icon" />
            <span className="text-sm font-medium text-dark-teal">Continue with Google</span>
          </button>
        </div>
      </div>
    </div>
  );
}