"use client";
import helper from "@/lib/helper";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/app/authProvider";

export default function SideProfileInfo() {
  const { user } = useAuth();

  // profile name
  const name = user?.role !== "AGENCY" ? user?.firstName : user?.name;

  return (
    <div className="space-y-[11px] pb-5 border-b border-b-dark-teal">
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          <Image
            height={56}
            width={56}
            src={user?.avatar || "/images/avatar.png"}
            alt="avatar"
            className="rounded-full object-cover w-14 h-14"
          />
        </div>
        <div>
          <h6 className="text-base font-bold leading-[150%] text-[#002D40] font-sat">{name}</h6>
          <p className="text-dark-teal capitalize font-sat fotn-normal leading-[150%]">
            {helper.getNameByRole(user?.role)}
          </p>
        </div>
      </div>

      <div className="space-y-[8px]">
        {user?.completeness < 100 ? (
          <Link
            href="/dashboard/complete-profile"
            className="text-sm text-coral-red underline font-sat font-medium"
          >
            Complete your Profile
          </Link>
        ) : (
          <Link
            href="/dashboard/complete-profile"
            className="text-sm font-medium text-coral-red underline font-sat"
          >
            View your Profile
          </Link>
        )}

        <div className="flex items-center gap-[12px]">
          <div className="relative w-full h-[6px] rounded-md bg-[#ECF9FB] overflow-hidden">
            <div
              className="progress-bar-dynamic font-sat bg-bright-cyan h-full rounded-md inset-y-0 left-0 absolute transition-all duration-500"
              style={{ width: `${user?.completeness || 0}%` }}
            />
          </div>
          <span className="text-[13px] font-medium text-dark-teal font-sat">
            {Math.floor(user?.completeness || 0)}%
          </span>
        </div>
      </div>
    </div>
  );
}
