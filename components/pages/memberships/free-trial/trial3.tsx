"use client";

import React from "react";
import { X, Copy, Check } from "lucide-react";

interface Trial4ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  onBack: () => void;
  onCopyProfileLink: () => Promise<void>;
  profileLinkCopied: boolean;
}

const Trial3Modal: React.FC<Trial4ModalProps> = ({ 
  isOpen, 
  onClose, 
  onNext, 
  onBack,
  onCopyProfileLink,
  profileLinkCopied
}) => {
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
        <div className="p-6">
          {/* Heading */}
          {/* <h2 className="text-xl font-bold text-gray-900 text-center mb-8">After sharing:</h2> */}

          {/* Steps */}
          <div className="space-y-4 mb-4">
            {/* Step 1 */}
            <div className="flex items-start space-x-4">
              <div className="bg-coral-red text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                1
              </div>
              <div className="pt-1 flex-1">
                <p className="text-gray-700 mb-2 font-sat text-base font-medium">Share your Profile</p>
                
                {/* Copy Profile Link Button */}
                <button 
                  onClick={onCopyProfileLink}
                  className="flex items-center justify-center font-sat font-medium gap-2 bg-gray-100 hover:bg-gray-200 transition-colors px-4 py-2 rounded-md w-full"
                >
                  {profileLinkCopied ? (
                    <Check size={18} className="text-green-600" />
                  ) : (
                    <Copy size={18} className="text-gray-600" />
                  )}
                  <span>{profileLinkCopied ? "Copied!" : "Copy My Profile Link"}</span>
                </button>
              </div>
            </div>


            <div className="flex items-start space-x-4">
              <div className="bg-coral-red text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                2
              </div>
              <div className="pt-1">
                <p className="text-gray-700 font-sat text-base font-medium">Click &quot;Claim my free month&quot;</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start space-x-4">
              <div className="bg-coral-red text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                3
              </div>
              <div className="pt-1">
                <p className="text-gray-700 font-sat text-base font-medium">Provide the link to your post</p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex items-start space-x-4">
              <div className="bg-coral-red text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                4
              </div>
              <div className="pt-1">
                <p className="text-gray-700 font-sat text-base font-medium">Get premium access!</p>
              </div>
            </div>
          </div>

          {/* Claim button */}
          <button
            onClick={onNext}
            className="w-full bg-coral-red font-sat font-medium text-white py-4 rounded-lg  text-base hover:bg-coral-red/90 transition-colors mb-3"
          >
            CLAIM MY FREE MONTH
          </button>

          {/* Back button */}
          <button
            onClick={onBack}
            className="w-full text-coral-red border-[1px] font-sat font-medium bg-white border-coral-red rounded-lg
            py-4 text-center hover:bg-coral-red hover:text-white transition-colors "
          >
            <span>BACK TO SHARING OPTIONS</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Trial3Modal;
