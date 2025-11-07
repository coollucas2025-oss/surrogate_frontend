"use client";
import useMembership from "@/hooks/state/useMembership";
import { useEffect } from "react";

export default function PlanProgress() {
  const { remainingDays, totalDays, progress, updateProgress } = useMembership() || {};

  // Update progress every minute
  useEffect(() => {
    updateProgress();
    const interval = setInterval(updateProgress, 60000);
    return () => clearInterval(interval);
  }, [updateProgress]);

  return (
    <div className="space-y-[10px]">
      <p className="text-base font-medium text-coral-red font-sat">
        {remainingDays >= 10 ? "Your plan is active" : "Your plan will expire in 10 days"}
      </p>

      <div className="h-[8px] w-full bg-[#ECF9FB] rounded-full relative overflow-hidden">
        <div
          className="progress-bar-dynamic h-full bg-bright-cyan inset-y-0 left-0 rounded-full absolute transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-sm font-medium text-coral-red font-sat">
        {remainingDays} of {totalDays} days
      </p>
    </div>
  );
}
