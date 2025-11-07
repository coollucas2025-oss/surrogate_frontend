"use client";

import React from "react";
import { X, Users, Share2 } from "lucide-react";

interface Trial2ModalProps {
  isOpen: boolean;
  onClose: () => void;
  // onBack: () => void;
  onSelectPrivateGroups: () => void;
  onSelectSocialMedia: () => void;
}

const Trial2Modal: React.FC<Trial2ModalProps> = ({
  isOpen,
  onClose,
  // onBack,
  onSelectPrivateGroups,
  onSelectSocialMedia,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full mx-4 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Heading */}
          <h2 className="text-xl font-bold text-gray-900 mb-8">
            Choose how you&apos;d like to share:
          </h2>

          {/* Private Groups Option */}
          <button
            onClick={onSelectPrivateGroups}
            className="w-full p-6 border-2 border-gray-200 rounded-lg mb-4 hover:border-coral-red hover:bg-coral-red/5 transition-all text-left group"
          >
            <div className="flex items-start space-x-4">
              <div className="bg-coral-red/10 p-2 rounded-lg group-hover:bg-coral-red/20 transition-colors">
                <Users className="text-coral-red" size={24} />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="font-semibold text-gray-900 text-xl">PRIVATE GROUPS</h3>
                  <span className="bg-coral-red text-white text-xs px-2 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-3">
                  Share in closed fertility/surrogacy Facebook groups
                </p>
                <ul className="text-sm text-gray-500 space-y-1">
                  <li>• Your post stays within supportive communities</li>
                  <li>• Connect with others on similar journeys</li>
                </ul>
              </div>
            </div>
          </button>

          {/* Personal Social Media Option */}
          <button
            onClick={onSelectSocialMedia}
            className="w-full p-6 border-2 border-gray-200 rounded-lg mb-8 hover:border-coral-red hover:bg-coral-red/5 transition-all text-left group"
          >
            <div className="flex items-start space-x-4">
              <div className="bg-coral-red/10 p-2 rounded-lg group-hover:bg-coral-red/20 transition-colors">
                <Share2 className="text-coral-red" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2 text-xl">PERSONAL SOCIAL MEDIA</h3>
                <p className="text-gray-600 text-sm mb-3">
                  Share on your Facebook, Instagram, or Twitter
                </p>
                <ul className="text-sm text-gray-500 space-y-1">
                  <li>• Reach friends who might need this resource</li>
                  <li>• Help expand the community</li>
                </ul>
              </div>
            </div>
          </button>

          {/* Back button */}
          {/* <button
            onClick={onBack}
            className="w-full text-coral-red border-2 bg-white border-coral-red rounded-lg
            py-2 text-center hover:bg-coral-red hover:text-white transition-colors"
          >
            <span>Back</span>
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default Trial2Modal;
