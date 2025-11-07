"use client";
import { cn, getTimeBasedMessage } from "@/lib/utils";
import MembershipStatus from "./ui/membership-status";
import MembershipVerify from "./ui/membership-verify";
import { useAuth } from "@/app/authProvider";

export default function TopMembershipStatus({ isBorder = false }) {
  const msg = getTimeBasedMessage();
  const { user } = useAuth();

  return (
    <>
      <div
        className={cn(
          "lg:px-0 flex flex-col lg:flex-row gap-3 md:gap-6 lg:items-center justify-between border-b border-b-dark-gray md:pb-5",
          {
            "border-b-transparent": isBorder,
          }
        )}
      >
        <div className="space-y-1 pl-3 md:pl-8 py-4 md:py-0">
          <h5 className="font-cab text-[#002D40] text-[28px] md:text-[32px] font-bold leading-[130%]">
            {msg} {user?.firstName}
            {user?.role === "AGENCY" && user?.name}
          </h5>
          <p className="text-base md:text-lg font-sat text-[#002D40] font-normal leading-[150%]">Here is the overview of what’s going on.</p>
        </div>

        {user?.role !== "SURROGATE" && user?.subscription?.status !== "ACTIVE" && (
          <MembershipStatus />
        )}

        {user?.role === "SURROGATE" && <MembershipVerify />}
      </div>
    </>
  );
}
