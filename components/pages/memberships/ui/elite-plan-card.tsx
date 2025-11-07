"use client";
import { useState } from "react";
import Button from "@/components/ui/button";
import { api } from "@/utils/api";
import { toast } from "sonner";
import EliteWaitlistModal from "@/components/pages/memberships/ui/elite-waitlist-modal";
import WaitlistConfirmationModal from "@/components/common/modals/waitlist-confirmation-modal";
import { useAuth } from "@/app/authProvider";
import Image from "next/image";
import { joinEliteWaitlist } from "@/api/plans";

interface ElitePlanCardProps {
  data: any;
  eliteConfig: any;
  previewMode?: boolean;
}

const ElitePlanCard: React.FC<ElitePlanCardProps> = ({ data, eliteConfig, previewMode = false }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Handle Elite subscription purchase
  const handleEliteSubscription = async () => {
    if (previewMode) {
      return; // Do nothing in preview mode
    }
    
    try {
      setIsLoading(true);
      const result = await api.subscription.create({
        planId: data.id,
      });

      if (!result) {
        toast.error("Failed to create checkout session");
        return;
      }

      window.open(result.data.url, "_self");
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to process subscription");
    } finally {
      setIsLoading(false);
    }
  };

  // Open waitlist modal
  const openWaitlistModal = () => {
    if (previewMode) {
      return; // Do nothing in preview mode
    }
    setShowWaitlistModal(true);
  };

  // Handle join waitlist for logged-in users
  const handleJoinWaitlist = async () => {
    if (!user || !data?.id) {
      toast.error("Unable to join waitlist. Please try again later.");
      return;
    }

    try {
      setIsSubmitting(true);

      // Get user name from auth context based on role
      let fullName = "";
      const email = user.email || "";

      if (user.role === "AGENCY") {
        // For agencies, use the name property
        fullName = user.name || "";
      } else {
        // For other user types, use firstName and lastName
        const firstName = user.firstName || "";
        const lastName = user.lastName || "";
        fullName = `${firstName} ${lastName}`.trim();
      }

      if (!fullName || !email) {
        toast.error("Missing user information. Please update your profile first.");
        setIsSubmitting(false);
        return;
      }

      const response = await joinEliteWaitlist({
        fullName,
        email,
        elitePlanId: data.id,
      });

      setShowSuccessMessage(true);
      toast.success("You've been added to the waitlist!");
    } catch (error) {
      console.error("Error joining waitlist:", error);
      toast.error("Failed to join waitlist. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    if (showSuccessMessage) {
      setShowWaitlistModal(false);
      setShowSuccessMessage(false);
    } else {
      setShowWaitlistModal(false);
    }
  };

  // Get available slots from the correct structure
  const availableSlots = eliteConfig?.data?.availableSlots || eliteConfig?.availableSlots || 0;
  const isEliteOpen = eliteConfig?.data?.eliteConfig?.isOpen ?? eliteConfig?.isOpen ?? true;
  const isEliteVisible = eliteConfig?.data?.eliteConfig?.isVisible ?? eliteConfig?.isVisible ?? true;
  const slotsAvailable = availableSlots > 0 && isEliteOpen;

  // If Elite plan is not visible, don't render anything
  if (!isEliteVisible && !previewMode) {
    return null;
  }

  // Button text and action based on availability
  const buttonConfig = () => {
    if (previewMode) {
      return {
        text: "PREVIEW MODE",
        onClick: () => {},
        disabled: true
      };
    }
    
    if (!eliteConfig) {
      return {
        text: "GO ELITE NOW",
        onClick: handleEliteSubscription,
        disabled: isLoading
      };
    }

    if (slotsAvailable) {
      return {
        text: isLoading ? "PROCESSING..." : "GO ELITE NOW",
        onClick: handleEliteSubscription,
        disabled: isLoading
      };
    } else {
      return {
        text: "JOIN WAITLIST",
        onClick: openWaitlistModal,
        disabled: isLoading
      };
    }
  };

  const { text, onClick, disabled } = buttonConfig();

  const eliteFeatures = [
    "Be the first to see new surrogates",
    "Get notified as soon as surrogates sign up",
    "Priority positioning in the directory",
    "Boost your recruitment efforts",
    "Be part of limited Elite users",
    "Monthly plan, cancel anytime"
  ];

  return (
    <>
      <div className="py-8 px-6 border-4 rounded-xl bg-red-50 border-coral-red">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-8">
            <div>
              <h6 className="text-xl">{data?.name || "Elite Plan"}</h6>
              <p className="text-gray-600">Increase your chances to recruit new surrogates</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-coral-red text-5xl font-bold">
                ${data?.price || 19}
                <span className="text-3xl font-bold">/mo</span>
              </h3>

              {!previewMode && availableSlots > 0 ? (
                <p className="font-medium text-dark-teal">
                  Only {availableSlots} {availableSlots === 1 ? "subscription" : "subscriptions"} remaining
                </p>
              ) : !previewMode && availableSlots <= 0 ? (
                <div>
                  <p className="font-medium text-gray-700">All available slots are filled.</p>
                  <p className="text-sm text-gray-600">Join the waitlist for future openings.</p>
                </div>
              ) : null}
            </div>

            <Button
              onClick={onClick}
              disabled={disabled}
              className="px-8 py-3 w-full md:w-auto"
              variant={previewMode ? "outline" : "danger"}
            >
              {text}
            </Button>
          </div>

          <div className="space-y-3">
            <p className="text-gray-700 font-medium mb-4">Everything on Premium plan, plus:</p>
            
            {eliteFeatures.map((feature, index) => (
              <div key={index} className="flex items-start space-x-3">
                <Image
                  src="/images/icons/PinkCheck.svg"
                  alt="Check"
                  width={20}
                  height={20}
                  className="mt-0.5 flex-shrink-0"
                />
                <span className="text-gray-700 text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Show different modals based on user login status */}
      {showWaitlistModal && !previewMode && (
        user ? (
          <WaitlistConfirmationModal
            isOpen={showWaitlistModal}
            onClose={handleCloseModal}
            onConfirm={handleJoinWaitlist}
            isSubmitting={isSubmitting}
            successMessage={showSuccessMessage}
          />
        ) : (
          <EliteWaitlistModal
            onClose={() => setShowWaitlistModal(false)}
            planId={data?.id}
          />
        )
      )}
    </>
  );
};

export default ElitePlanCard; 