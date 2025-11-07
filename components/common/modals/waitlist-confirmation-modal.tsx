import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Image from "next/image";

interface WaitlistConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  successMessage: boolean;
}

const WaitlistConfirmationModal: React.FC<WaitlistConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  successMessage,
}) => {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={onClose}
      >
      <DialogContent className="sm:max-w-md mx-4">
        
        {successMessage ? (
          <div className="flex flex-col items-center justify-center p-4 text-center">
            <div className="bg-gray-100 rounded-full p-3 mb-4">
              <Image src="/images/icons/doubleTick.svg" alt="Success" width={36} height={36} />
            </div>
            <DialogTitle className="text-xl font-semibold mb-3 font-sat">
              We&apos;ve added you to the waiting list
            </DialogTitle>
            <p className="text-gray-600 mb-4 font-sat">
              We&apos;ll let you know when a slot becomes available
            </p>
            <button
              aria-label="Close"
              onClick={onClose}
              className="w-full px-6 py-2 bg-coral-red font-sat font-meditm text-white rounded-lg hover:opacity-90 transition-colors"
            >
              CLOSE
            </button>
          </div>
        ) : (
          <>
            <div className="p-4 mx-4 text-center flex flex-col items-center justify-center">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold text-center font-sat">
                  Join the Elite Plan Waitlist
                </DialogTitle>
              </DialogHeader>
              <p className="mb-5 font-sat font-medium">
                Would you like to join the waitlist for the Elite Plan? We&apos;ll notify you as
                soon as a slot becomes available.
              </p>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onClose}
                className="w-full sm:w-1/2 px-6 py-2 border font-sat font-medium border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                CANCEL
              </button>
              <button
                aria-label="Join waitlist"
                onClick={onConfirm}
                disabled={isSubmitting}
                className="w-full sm:w-1/2 px-6 mb-4 md:mb-0 mt-2 py-2 bg-coral-red font-sat font-medium text-white rounded-lg hover:opacity-90 transition-colors flex items-center justify-center"
              >
                {isSubmitting ? (
                  <span className="inline-block h-4 w-4 border-2 font-sat font-medium border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                ) : null}
                JOIN WAITLIST
              </button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default WaitlistConfirmationModal;
