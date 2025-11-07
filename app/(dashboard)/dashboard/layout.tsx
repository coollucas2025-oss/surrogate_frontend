"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export default function DashboardLayout({ children }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    document.title = "Dashboard - FindSurrogate";

    const status = searchParams.get("status");

    // Check if toast already shown in this session
    const hasShown = sessionStorage.getItem("checkout_canceled_toast_shown");

    if (status === "checkout_canceled" && !hasShown) {
      toast.info("Checkout process was canceled. You can try again anytime.");
      sessionStorage.setItem("checkout_canceled_toast_shown", "true");

      // Remove query param
      const newUrl = window.location.pathname;
      router.replace(newUrl);
    }
  }, [searchParams, router]);

  return <div className="min-h-[88vh]">{children}</div>;
}
