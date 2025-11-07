"use client";

import { toast } from "sonner";
import moment from "moment";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/button";
import PlanProgress from "@/components/pages/(dashboard)/account-setting/ui/plan-progress";
import useMembership from "@/hooks/state/useMembership";
import { useAuth } from "@/app/authProvider";
import { api } from "@/utils/api";
import { getPlanName } from "@/lib/utils";

export default function MembershipPanel() {
  const router = useRouter();
  const { user } = useAuth();
  const { subscription, setSubscription, remainingDays, endDate } = useMembership() || {};

  // upgrateHandler is the function that handles the upgrade plan button click
  const upgrateHandler = () => {
    router.push(`/memberships/${user.role.toLowerCase()}`);
  };

  // cancelHandler is the function that handles the cancel subscription button click
  const cancelHandler = async () => {
    if (confirm("Are you sure you want to cancel your subscription?")) {
      try {
        const res = await api.subscription.cancel({
          subscriptionId: subscription?.subscriptionId,
        });
        const data = res.data;

        if (!res.data) {
          return toast.error(data.message);
        }

        subscription.cancelAtPeriodEnd = data.subscription.cancelAtPeriodEnd;

        setSubscription(subscription);
        toast.success("Subscription canceled successfully");
      } catch (error) {
        console.log(error);
      }
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 md:gap-8 gap-16">
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <h6 className="text-base md:text-lg text-dark-teal font-bold font-sat leading-[150%]">Current Plan</h6>
              <p className="font-sat text-dark-teal text-base">
                You&apos;re signed up for the <strong>{getPlanName(subscription?.level) || "Free plan"}</strong>
              </p>
            </div>
            {subscription?.status === "ACTIVE" && (
              <div className="space-y-2">
                <h6 className="text-base md:text-lg text-dark-teal font-bold font-sat leading-[150%]">Active until {moment(endDate).format("MMMM DD, YYYY")}</h6>
                {!subscription?.cancelAtPeriodEnd && <p className="font-sat text-dark-teal text-base">We will send you a notification when your subscription expires.</p>}
              </div>
            )}
          </div>

          <div className="space-x-4">
            {subscription?.status === "ACTIVE" && !subscription?.cancelAtPeriodEnd && (
              <Button onClick={cancelHandler} variant="danger-outline" className="w-full font-sat font-medium" aria-label="ui-cancel-subscription">
                CANCEL SUBSCRIPTION
              </Button>
            )}
            {subscription?.status !== "ACTIVE" && (
              <Button onClick={upgrateHandler} variant="danger" className="w-full font-sat font-medium" aria-label="ui-upgrade-plan">
                UPGRADE PLAN
              </Button>
            )}
          </div>
        </div>
        <div>
          <div className="space-y-4">
            {subscription?.status === "ACTIVE" && (
              <div className="space-y-2">
                {remainingDays <= 10 && (
                  <div className="space-y-2">
                    <h6 className="text-base md:text-lg text-dark-teal font-bold font-sat leading-[150%]">We need your attention!</h6>
                    <p className="font-sat text-dark-teal text-base">It’s time to update your plan.</p>
                  </div>
                )}

                {subscription?.cancelAtPeriodEnd && (
                  <div className="bg-coral-red p-2 rounded-lg font-sat font-medium">
                    <p className="text-white font-sat text-lg">
                      Subscription has been canceled
                    </p>
                  </div>
                )}
              </div>
            )}
            {subscription?.status === "ACTIVE" && <PlanProgress />}
          </div>
        </div>
      </div>
    </>
  );
}
