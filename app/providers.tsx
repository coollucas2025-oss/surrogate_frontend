// findsurrogate-frontend\app\providers.tsx
"use client";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "sonner";
import { Tooltip as ReactTooltip } from "react-tooltip";
// import useMembership from "@/hooks/state/useMembership";
import { AuthProvider } from "@/app/authProvider";
import { useEffect, useState, useMemo } from "react";
import { ReactQueryProvider } from "@/app/reactQueryProvider";
import ModalProvider from "@/components/providers/modal-provider";
import { usePathname } from "next/navigation";

export default function Providers({ children }) {
  // const { isPremium } = useMembership();
  const pathname = usePathname();
  
  const isAdminRoute = useMemo(() => 
    pathname?.startsWith('/admin') || pathname === '/login-admin',
  [pathname]
);
const [isMobile, setIsMobile] = useState(false);

useEffect(() => {
  const updateMobileState = () => {
    setIsMobile(window.innerWidth <= 990);
  };
  updateMobileState();
  window.addEventListener("resize", updateMobileState);
  return () => {
    window.removeEventListener("resize", updateMobileState);
  };
}, []);

  return (
    <>
      <ReactQueryProvider>
        <NuqsAdapter>
          <AuthProvider>
            <>
              {children}
              {!isAdminRoute && <ModalProvider />}
            </>
          </AuthProvider>
        </NuqsAdapter>
      </ReactQueryProvider>

      {/* toast start */}
      <Toaster position="top-center" richColors />
      {/* toast end */}

      {/* tooltips start */}
      <ReactTooltip
        id="ui-tooltip"
        place="top"
        className="ui-tooltip-primary"
      />
      <ReactTooltip
        id="hind-profile"
        place="left"
        className={`ui-tooltip-profile ${isMobile ? 'mobile' : 'desktop'}`}
        clickable={true}
        delayHide={0}
        events={['hover']}
        globalCloseEvents={{
          escape: false,
          scroll: false,
          resize: false,
          clickOutsideAnchor: false,
        }}
      >
        <div className="space-y-1">
          <strong className="text-gray-900 text-xs">For Premium Members only.</strong>
          <p className="text-gray-700 text-xs">
            This feature is reserved for premium members only. If you choose to hide your profile,
            you will no longer appear in searches.
          </p>
        </div>
      </ReactTooltip>
    </>
  );
}