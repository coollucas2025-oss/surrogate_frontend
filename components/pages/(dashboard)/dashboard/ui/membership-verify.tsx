"use client";

import Button from "@/components/ui/button";
import { useAuth } from "@/app/authProvider";
import { api } from "@/utils/api";

export default function MembershipVerify() {
  const { user } = useAuth();

  // Only show for free parents (PARENT role and not verified)
  if (!user || user.role !== "SURROGATE" || user.isVerified) {
    return null;
  }

  // Verify handler
  const handleVerify = async () => {
    try {
      const res = await api.users.verify();

      const result = res.data;

      window.location = result.url;
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <div className="space-y-[9px] pl-3 md:pl-0 pr-3 md:pr-8 pb-5 md:pb-0">
        <p className="text-base font-bold text-[#002D40] font-sat leading-[150%]">Your Membership Status</p>
        <p className="text-base text-coral-red font-sat leading-[150%] font-normal">
          {user?.isVerified ? "Verified" : "Free User"}
        </p>

        {!user.isVerified && (
          <Button
            variant="primary"
            onClick={handleVerify}
            className="w-full sm:w-auto font-sat font-bold text-base"
            aria-label="Verify membership now"
          >
            VERIFY NOW
          </Button>
        )}
      </div>
    </>
  );
}
