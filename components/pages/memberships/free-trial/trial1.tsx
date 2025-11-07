"use client";

import React from "react";
import { X, Gift, Check } from "lucide-react";
import Image from "next/image";

interface TrialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
}

const TrialModal: React.FC<TrialModalProps> = ({ isOpen, onClose, onNext }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-1">
      <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full mx-4 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>

        {/* Content */}
        <div className="p-6">
          {/* Gift icon */}
          <div className="flex items-center justify-center mb-3">
            <div className="bg-coral-red/10 p-3 rounded-lg">
              <Gift className="text-coral-red" size={32} />
            </div>
          </div>

          {/* Heading */}
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2 font-sat">
            GET YOUR FIRST MONTH FREE!
          </h2>

          {/* Subheading */}
          <p className="text-gray-500 font-normal text-center mb-6 font-sat">
            Share your profile and connect with surrogates at no cost
          </p>

          {/* Features list */}
          <div className="space-y-4 mb-8">
            <div className="flex items-center space-x-3">
              <Check className="text-coral-red flex-shrink-0" size={20} />
              <span className="text-gray-700 font-sat">Full premium access for 30 days</span>
            </div>
            <div className="flex items-center space-x-3">
              <Check className="text-coral-red flex-shrink-0" size={20} />
              <span className="text-gray-700 font-sat">Unlimited messaging with verified surrogates</span>
            </div>
            <div className="flex items-center space-x-3">
              <Check className="text-coral-red flex-shrink-0" size={20} />
              <span className="text-gray-700 font-sat">Priority profile placement</span>
            </div>
          </div>

          {/* Main CTA button */}
          <button
            onClick={onNext}
            className="w-full bg-coral-red text-white py-4 text-base font-sat font-medium rounded-lg  hover:bg-coral-red/90 transition-colors mb-3"
          >
            SHARE & ENJOY 1 MONTH FREE
          </button>

          {/* Maybe later button */}
          <button
            onClick={onClose}
            className="w-full text-coral-red border-[1px] bg-white font-sat  text-base font-medium border-coral-red rounded-lg
            py-4 text-center hover:bg-coral-red hover:text-white transition-colors"
          >
            MAYBE LATER
          </button>

          {/* Privacy note */}
          <div className="flex items-center space-x-2 mt-6 pt-4 border-t border-gray-100">
            <Image
              height={12}
              width={12}
              src="/images/icons/lockIcon.svg"
              alt="lock icon"
              className="pt-0.5"
              priority
            />

            <p className="text-sm text-gray-600 font-sat">
              Your privacy matters. Share only what you&apos;re comfortable with.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrialModal;
