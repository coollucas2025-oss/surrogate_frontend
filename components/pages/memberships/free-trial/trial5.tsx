"use client";

import React from "react";
import { X, Check } from "lucide-react";

interface Trial6ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Trial6Modal: React.FC<Trial6ModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-1">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full mx-4 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>

        {/* Content */}
        <div className="p-6 text-center">
          {/* Success icon */}
          <div className="flex items-center justify-center mb-5">
            <div className="bg-blue-100 p-3 rounded-full">
              <Check className="text-blue-600" size={32} />
            </div>
          </div>

          {/* Heading */}
          <h2 className="text-2xl font-bold text-gray-900 mb-5 font-sat">Thank you for sharing!</h2>

          {/* Description */}
          <div className="text-gray-700 mb-8 space-y-2 font-sat font-medium">
            <p>
              We&apos;ve received your submission and will review it within the next{" "}
              <span className="font-semibold text-gray-900 font-sat">48 hours</span>.
            </p>
            <p>Once approved we will send you your discount code.</p>
          </div>

          {/* Optional: Close button */}
          <button
            onClick={onClose}
            className="w-full bg-coral-red font-sat font-medium text-white py-0 rounded-lg h-[48px] hover:bg-coral-red/90 transition-colors"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};

export default Trial6Modal;
