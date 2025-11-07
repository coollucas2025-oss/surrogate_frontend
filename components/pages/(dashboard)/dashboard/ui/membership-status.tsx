"use client";

import PageLink from "@/components/ui/page-link";
import { useAuth } from "@/app/authProvider";
import useMembership from "@/hooks/state/useMembership";

export default function MembershipStatus() {
  const { user } = useAuth();
  const { isPremium } = useMembership();
  if (isPremium || user?.role === "SURROGATE")
    return <></>;

  return (
    <div className="space-y-[9px] pl-3 md:pl-0 pr-3 md:pr-8 pb-5 md:pb-0">
      <p className="text-base font-bold text-[#002D40] font-sat leading-[150%]">Your Membership Status</p>
      <p className="text-base text-coral-red font-sat leading-[150%] font-normal">
        {isPremium ? "Premium User" : "Free User"}
      </p>

      {!isPremium && (
        <PageLink
          variant="primary"
          className="w-full sm:w-auto font-sat font-bold text-base"
          href={user?.role === "PARENT" ? "/memberships/parent" : "/memberships/agency"}
          aria-label="Upgrade membership now"
        >
          UPGRADE NOW
        </PageLink>
      )}
    </div>
  );
}
