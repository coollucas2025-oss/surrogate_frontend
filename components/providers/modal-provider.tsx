"use client";

import { useEffect, useState } from "react";
import LoginModal from "@/components/common/modals/login-modal";
import ReportModal from "@/components/common/modals/report-modal";
import BlockUserModal from "@/components/common/modals/block-user-modal";
import PremiumUpgradeModal from "@/components/common/modals/premium-upgrade-modal";
import IdVerificationModal from "@/components/common/modals/id-verification-modal";

/**
 * Modal provider component that renders all modals used in the application
 * This ensures we only have one instance of each modal
 */
const ModalProvider = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <>
      <ReportModal />
      <BlockUserModal />

      {/* id verification modal start */}
      <IdVerificationModal />
      {/* id verification modal end */}

      {/* premium upgrade modal start */}
      <PremiumUpgradeModal />
      {/* premium upgrade modal end */}

      {/* login modal start */}
      <LoginModal />
      {/* login modal end */}
    </>
  );
};

export default ModalProvider; 