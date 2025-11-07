"use client";

import { usePathname } from "next/navigation";
import { useMediaQuery, useIsClient } from "usehooks-ts";
import { useEffect } from "react";
import { initVisitorTracking } from "@/lib/visitorTracking";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer/footer";
import CookieBanner from "@/components/common/CookieBanner";
import GoogleAnalytics from "@/components/common/GoogleAnalytics";

const simpleRoutes = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/success",
  "/verification-success",
  "/verification-failed",
];

interface ClientLayoutWrapperProps {
  children: React.ReactNode;
}

export default function ClientLayoutWrapper({ children }: ClientLayoutWrapperProps) {
  const pathname = usePathname();
  const isClient = useIsClient();
  const isMobile = useMediaQuery("(max-width: 768px)");


  useEffect(() => {
    // Initialize visitor tracking
    if (isClient) {
      initVisitorTracking();
    }
  }, [isClient]);


  const isAdminRoute = pathname?.startsWith("/admin") || pathname === "/login-admin";
  const isSimpleRoute = simpleRoutes.includes(pathname);
  const isDashboardRoute = pathname?.startsWith("/dashboard");
  const shouldShowFooter = !isSimpleRoute && !isAdminRoute && !isMobile && !isDashboardRoute;
  const regSteps = pathname.includes("/register/steps");

  return (
    <>
      <div className="flex flex-col min-h-screen">
        {!isSimpleRoute && !isAdminRoute && !regSteps && <Header />}

        <main className="flex-1">
          {children}
        </main>

        {isClient && shouldShowFooter && !regSteps && <Footer />}
        {isClient && <CookieBanner />}
        {!isAdminRoute && <GoogleAnalytics />}
      </div>
    </>
  );
}
