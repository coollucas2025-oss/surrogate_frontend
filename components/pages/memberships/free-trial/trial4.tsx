"use client";

import React, { useState } from "react";
import { X, ChevronDown } from "lucide-react";

interface Trial5ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  onBack: () => void;
  postLink?: string;
  setPostLink?: (link: string) => void;
  selectedPlatform?: string;
  setSelectedPlatform?: (platform: string) => void;
}

const Trial4Modal: React.FC<Trial5ModalProps> = ({
  isOpen,
  onClose,
  onNext,
  onBack,
  postLink = "",
  setPostLink = () => { },
  selectedPlatform = "",
  setSelectedPlatform = () => { },
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const platforms = ["Facebook", "Instagram", "Twitter", "LinkedIn", "Other"];

  const handleSubmit = () => {
    if (postLink.trim()) {
      onNext();
    }
  };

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
          <h2 className="text-xl font-bold text-gray-900 mb-6 font-sat">Submit your post link</h2>

          {/* Post link input */}
          <div className="mb-4">
            <label className="block  font-medium text-gray-700 mb-2 font-sat text-base">
              Paste the link to your shared post:
            </label>
            <input
              type="url"
              value={postLink}
              onChange={(e) => setPostLink(e.target.value)}
              placeholder="https://facebook.com/your-post-link"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-coral-red focus:border-transparent outline-none transition-all"
            />
          </div>

          {/* Platform selection */}
          <div className="mb-8">
            <label className="block  font-medium text-gray-700 mb-2 font-sat text-base">
              Where did you share? (Optional)
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-coral-red focus:border-transparent outline-none transition-all text-left flex items-center justify-between bg-white"
              >
                <span className={selectedPlatform ? "text-gray-900" : "text-gray-500"}>
                  {selectedPlatform || "Select platform..."}
                </span>
                <ChevronDown
                  size={20}
                  className={`transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                  {platforms.map((platform) => (
                    <button
                      key={platform}
                      onClick={() => {
                        setSelectedPlatform(platform);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg"
                    >
                      {platform}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={!postLink.trim()}
            className="w-full bg-coral-red font-sat font-medium text-white h-[48px] font-sat rounded-lg 
            text-base hover:bg-coral-red/90 transition-colors
             mb-6 disabled:bg-gray-300 disabled:cursor-not-allowed py-0"
          >
            SUBMIT FOR REVIEW
          </button>

          {/* Back button */}
          <button
            onClick={onBack}
            className="w-full text-coral-red border-[1px] h-[48px] py-0 bg-white text-base font-sat font-medium border-coral-red rounded-lg
             text-center hover:bg-coral-red hover:text-white transition-colors"
          >
            <span>BACK</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Trial4Modal;
