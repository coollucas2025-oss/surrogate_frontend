// components/Modals/ConfirmationModal.tsx
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

interface ConfirmationModalProps {
  title: string;
  description: string;
  confirmButtonText: string;
  cancelButtonText: string;
  loadingText?: string; // Add loadingText prop
  onConfirm: () => void | Promise<void>; // Allow async onConfirm
  onCancel: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  title,
  description,
  confirmButtonText,
  cancelButtonText,
  loadingText = "Loading...", // Default loading text
  onConfirm,
  onCancel,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false); // Add loading state

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onCancel();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onCancel]);

  // Handle confirm button click
  const handleConfirm = async () => {
    setIsLoading(true); // Set loading state to true
    try {
      await onConfirm(); // Execute the confirm action
    } catch (error) {
      console.error("Error during confirmation:", error);
    } finally {
      setIsLoading(false); // Reset loading state
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      {/* Modal Container */}
      <div
        ref={modalRef}
        className="bg-white rounded-lg shadow-lg w-[400px] p-6 text-center"
      >
        {/* Icon */}
    

        {/* Title */}
        <h2 className="text-xl font-semibold text-lightblack mb-3">{title}</h2>

        {/* Description */}
        <p className="text-secondary font-medium text-base mb-4">{description}</p>

        {/* Buttons */}
        <div className="flex flex-col space-y-3">
          <button
          aria-label="Confirm"
            onClick={handleConfirm}
            disabled={isLoading} // Disable button while loading
            className="w-full px-4 py-3 bg-primary text-white rounded-md font-medium text disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? loadingText : confirmButtonText} {/* Show loading text if loading */}
          </button>
          <button
          aria-label="Cancel"
            onClick={onCancel}
            className="w-full px-4 py-3 border border-lightblack text-lightblack rounded-md font-medium text"
          >
            {cancelButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;