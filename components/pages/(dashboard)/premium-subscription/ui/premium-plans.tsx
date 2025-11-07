import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/app/authProvider";
import { getEliteConfig, joinEliteWaitlist } from "@/api/plans";
import { api } from "@/utils/api";
import WaitlistConfirmationModal from "@/components/common/modals/waitlist-confirmation-modal";
import { toast } from "react-hot-toast";
import useMembership from "@/hooks/state/useMembership";
import PremiumPlansDesign from "./premium-plans-design";
import { usePathname } from "next/navigation";
interface EliteConfigResponseType {
  success: boolean;
  data: {
    planId: number;
    totalSlots: number;
    availableSlots: number;
    activeSubscriptions: number;
    eliteConfig: {
      isVisible: boolean;
      isOpen: boolean;
      totalSlots: number;
      price: number;
    };
  };
}

const PremiumPlans: React.FC = () => {
  const { user } = useAuth();
  const pathname = usePathname();
  const isParentMembershipPage = pathname.includes("/memberships");
  const { subscription } = useMembership();
  const [eliteConfig, setEliteConfig] = useState<EliteConfigResponseType | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState(false);
  // console.log("subscriptionlevel===========>",subscription?.level);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    const fetchEliteConfig = async () => {
      try {
        setLoading(true);
        const response = await getEliteConfig();
        setEliteConfig(response);
      } catch (error) {
        console.error("Error fetching elite config:", error);
        toast.error("Failed to load Elite plan configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchEliteConfig();
  }, []);

  // Determine if we should show the Elite Plan section based on user role and visibility setting
  // console.log("user subscription===========>", user?.subscription?.level);

  // Simply check if the user is an agency and the Elite plan is visible
  const shouldShowElitePlan =
    user?.role === "AGENCY" &&
    eliteConfig?.data?.eliteConfig?.isVisible &&
    user?.subscription?.level !== "ELITE";

  // Get the price and slots from the API
  const elitePrice = eliteConfig?.data?.eliteConfig?.price || 999;
  const totalSlots = eliteConfig?.data?.eliteConfig?.totalSlots || 0;
  const availableSlots = eliteConfig?.data?.availableSlots || 0;
  const isOpen = eliteConfig?.data?.eliteConfig?.isOpen ?? true;
  const isElitePlan =
    pathname === "/memberships/agency" || pathname === "/dashboard/premium-subscription";
  // Check if slots are available or if subscriptions are open
  const slotsAvailable = availableSlots > 0 && isOpen;

  const handleOpenWaitlistModal = () => {
    setShowWaitlistModal(true);
  };

  const handleJoinWaitlist = async () => {
    if (!user || !eliteConfig?.data?.planId) {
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
        elitePlanId: eliteConfig.data.planId,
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

  // Handle Elite plan upgrade
  const handleEliteUpgrade = async () => {
    if (!eliteConfig?.data?.planId) {
      toast.error("Elite plan not found. Please try again later.");
      return;
    }

    try {
      setIsUpgrading(true);
      const result = await api.subscription.create({
        planId: eliteConfig.data.planId,
      });

      if (!result) {
        toast.error("Failed to create checkout session");
        return;
      }

      // Redirect to Stripe checkout
      window.open(result.data.url, "_self");
    } catch (error) {
      console.error("Error upgrading to Elite:", error);
      toast.error(error.response?.data?.message || "Failed to upgrade to Elite plan");
    } finally {
      setIsUpgrading(false);
    }
  };

  const eliteFeatures = [
    "Be the first to connect with new surrogates",
    "Get notified as soon as surrogates sign up",
    "Get featured on the homepage",
    "Priority positioning in the directory",
    "Be part of limited Elite users",
  ];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-coral-red"></div>
      </div>
    );
  }

  return (
    <div
      className="md:p-0 space-y-4 sm:space-y-6 md:space-y-8">
      {!isParentMembershipPage && <PremiumPlansDesign />}

      {/* Elite Plan Section - Only shown if user is an agency and elite plan is visible */}
      {shouldShowElitePlan && isElitePlan && (
        <div>
          {!isParentMembershipPage && (
            <h2 className="text-2xl sm:text-3xl font-sat font-semibold text-[#0b0d0e] mb-6">
              Unlock Exclusive Benefits with Our Elite Plan!
            </h2>
          )}

          <div className="relative border-[3px] border-coral-red rounded-xl
           border-coral-red/10 p-6 md:p-6">
            <div className="flex flex-col lg:flex-row
             gap-4 sm:gap-6 md:gap-8">
              {/* Left Side - Elite Plan Details */}
              <div className="lg:w-1/2">
                <h3 className="text-lg sm:text-3xl  text-dark-teal font-bold mb-2 font-cab">Elite Plan</h3>
                <p className="text-gray-500 font-medium text-base mb-4 sm:mb-6 font-sat">
                  Increase your chances to recruit new surrogates
                </p>

                {slotsAvailable ? (
                  <>
                    <div className="mb-6">
                      <p className="text-coral-red font-bold mb-2 text-5xl font-sat">
                        ${elitePrice}
                        <span className="font-bold text-3xl font-sat">/mo</span>{" "}
                      </p>
                      <p className=" text-gray-500 font-medium font-sat text-base">
                        Only {availableSlots}{" "}
                        {availableSlots === 1 ? "subscription" : "subscriptions"} remaining.
                      </p>
                    </div>

                    <button
                      aria-label="ui-go-elite-now"
                      onClick={handleEliteUpgrade}
                      disabled={isUpgrading}
                      className="w-full py-[14px] px-0 font-sat font-medium font-sat bg-coral-red text-white
                      rounded-lg hover:bg-coral-red/90 transition-colors duration-300"
                    >
                      {isUpgrading ? "PROCESSING..." : "GO ELITE NOW"}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="mb-4 sm:mb-6">
                      <p className="text-teal-950 font-medium text-lg mb-2 font-cab">
                        All available slots are filled.
                      </p>
                      <p className="text-base text-gray-600 font-normal font-sat" >
                        Join the waitlist for future openings.
                      </p>
                    </div>

                    <button
                      aria-label="ui-join-waitlist"
                      onClick={handleOpenWaitlistModal}
                      className="w-full py-3 px-6 bg-coral-red font-sat font-medium text-white
                       rounded-lg hover:bg-coral-red/90 transition-colors duration-300"
                    >
                      JOIN WAITLIST
                    </button>
                  </>
                )}
              </div>

              {/* Right Side - Elite Features */}
              <div className="lg:w-1/2">
                <p className="text-gray-700 font-medium mb-2 sm:mb-4 font-sat text-lg">Everything on Premium plan, plus:</p>

                <div className="space-y-2 sm:space-y-3">
                  {eliteFeatures.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <Image
                        src="/images/icons/PinkCheck.svg"
                        alt="Check"
                        width={20}
                        height={20}
                        className="mt-0.5 flex-shrink-0"
                      />
                      <span className="text-gray-700 font-sat font-normal text-base">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Waitlist Confirmation Modal */}
      <WaitlistConfirmationModal
        isOpen={showWaitlistModal}
        onClose={handleCloseModal}
        onConfirm={handleJoinWaitlist}
        isSubmitting={isSubmitting}
        successMessage={showSuccessMessage}
      />
    </div>
  );
};

export default PremiumPlans;
