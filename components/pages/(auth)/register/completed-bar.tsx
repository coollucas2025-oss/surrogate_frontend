"use client";

import useCompletePercent from "@/hooks/state/useCompletePercent";

export default function CompletedBar() {
  const { percent } = useCompletePercent();

  return (
    <>
      <div className="text-center w-10/12 mx-auto space-y-1 mb-4" data-testid="completed-bar">
        <div className="h-4 w-full bg-[#EAECF0] rounded-[40px] relative overflow-hidden">
          <div
            className="progress-bar-dynamic bg-bright-turquoise h-full rounded-[40px] absolute inset-y-0 left-0"
            style={{ '--progress-width': `${percent}%` } as React.CSSProperties}
          />
        </div>
        <p className="font-bold text-bright-turquoise font-sat text-base pt-2">{percent}%</p>
      </div>
    </>
  );
}