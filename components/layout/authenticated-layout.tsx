"use client";

import { useAuth } from "@/app/authProvider";
import { usePathname } from "next/navigation";
import DashboardSidebar from "@/components/layout/sidebar/dashboard-sidebar";
import useToggle from "@/hooks/state/useToggle";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "usehooks-ts";
import Loading from "@/app/loading";

export default function AuthenticatedLayout({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const pathname = usePathname();
  const { isDashboardSidebarOpen, toggleDashboardSidebar } = useToggle();
  const isMobile = useMediaQuery('(max-width: 768px)');

  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isPublicRoute = pathname === "/" ||
    pathname === "/about" ||
    pathname === "/contact" ||
    pathname === "/faqs" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname === "/for-agencies" ||
    pathname === "/for-parents" ||
    pathname === "/for-surrogates" ||
    pathname === "/blog" ||
    pathname === "/agencies" ||
    pathname === "/parents" ||
    pathname === "/surrogates" ||
    pathname === "/memberships" ||
    pathname === "/success" ||
    pathname === "/verification-success" ||
    pathname === "/verification-failed" ||
    pathname.startsWith("/blog/") ||
    pathname.startsWith("/memberships/");

  // For public routes, only return children if user is not authenticated
  if (isPublicRoute && !isAuthenticated) {
    return children;
  }

  if (!isAuthenticated) {
    return children;
  }

  // For dashboard routes
  if (isDashboardRoute) {
    return (
      <section className="pt-6 pb-6 md:pt-0 md:pb-[10px] mt-[60px] md:mt-[90px]">
        <div className="container">
          {/* Mobile backdrop overlay when sidebar is open */}
          {isDashboardSidebarOpen && isMobile && (
            <div
              className="fixed inset-0 bg-black/50 z-40"
              onClick={toggleDashboardSidebar}
            />
          )}

          <div className="flex flex-col lg:flex-row gap-5">
            {/* Mobile sidebar container */}
            {isMobile ? (
              <div
                className={cn(
                  "fixed top-0 left-0 bottom-0 z-50 h-full transition-transform duration-500 ease-in-out overflow-hidden",
                  isDashboardSidebarOpen ? "translate-x-0" : "-translate-x-[280px]"
                )}
              >
                <DashboardSidebar />
              </div>
            ) : (
              <div className="shrink-0 relative">
                <DashboardSidebar />
              </div>
            )}

            {/* Main content */}
            <div className="w-full drop-shadow-lg border-solid border rounded-[8px] md:min-h-[88vh] bg-white shadow-sm flex-1 lg:py-5 lg:px-0 md:ml-[280px]">
              {children}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // For non-dashboard routes (including public routes for authenticated users)
  return (
    <>
      {/* Mobile overlay when sidebar is open */}
      {isDashboardSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={toggleDashboardSidebar}
        />
      )}

      {/* Mobile sidebar for non-dashboard routes */}
      {isDashboardSidebarOpen && (
        <div className="fixed top-0 left-0 bottom-0 z-50">
          <DashboardSidebar />
        </div>
      )}

      {/* Regular content */}
      {children}
    </>
  );
} 