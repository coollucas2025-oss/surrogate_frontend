"use client";
import { useAuth } from "@/app/authProvider";
import MembershipStatus from "../dashboard/ui/membership-status";
import MembershipVerify from "../dashboard/ui/membership-verify";
import useMembership from "@/hooks/state/useMembership";

export default function TopHeader({ title, subTitle }) {
  const { user } = useAuth();
  const { subscription } = useMembership() || {};

  return (
    <>
      <div className="px-3 lg:px-8 pt-4 md:pt-1 flex flex-col md:flex-row gap-4 lg:items-center
       justify-between pb-6 sm:pb-5">
        <div className="space-y-1">
          <h4 className="font-cab text-[#002D40] text-[28px] md:text-[32px] font-bold leading-[130%]">{title}</h4>
          <p className="text-base md:text-lg font-sat text-[#002D40] font-normal leading-[150%]">{subTitle}</p>
        </div>
        <div className="hidden md:block">
          {user?.role !== "SURROGATE" && subscription?.status !== "ACTIVE" && (
            <MembershipStatus />
          )}

          {user?.role === "SURROGATE" && !user?.isVerified && <MembershipVerify />}
        </div>
      </div>
    </>
  );
}
