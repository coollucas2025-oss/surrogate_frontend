"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PageLink from "@/components/ui/page-link";
import Modal from "@/components/common/modals/modal";
import { api } from "@/utils/api";

export default function VerificationSuccess() {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkVerificationStatus = async () => {
      try {
        const response = await api.users.getVerificationStatus();
        const status = response.data;

        if (status.verified) {
          setIsLoading(false);
          return;
        }

        if (!status.pending ||
          (status.status && ['canceled', 'redacted'].includes(status.status))) {
          router.replace("/verification-failed");
          return;
        }

        if (status.pending && status.status === 'requires_input') {
          router.replace("/verification-failed");
          return;
        }

        setIsLoading(false);
      } catch (error) {
        console.error("Error checking verification status:", error);
        setIsLoading(false);
      }
    };

    checkVerificationStatus();
  }, [router]);

  const handleCloseModal = () => {
    router.push("/dashboard");
    setIsModalOpen(false);
  };

  if (isLoading) {
    return (
      <Modal isOpen={true} onClose={() => { }}>
        <div className="grid place-items-center">
          <div className="flex flex-col items-center gap-5">
            <div className="space-y-3 text-center">
              <h5 className="font-cab text-4xl font-bold leading-[150%]">Verifying Identity</h5>
              <p className="text-deep-blue font-sat font-normal leading-[150%] text-lg">
                Please wait while we confirm your verification...
              </p>
              <div className="mt-3 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
      <div className="grid place-items-center">
        <div className="flex flex-col items-center gap-5">
          <div className="space-y-3 text-center">
            <h5 className="font-cab text-4xl font-bold leading-[150%]">Identity Verified</h5>
            <p className="text-deep-blue font-sat font-normal leading-[150%] text-lg">
              Your identity has been successfully verified. You now have full access to surrogate connections.
            </p>
          </div>
          <PageLink href="/dashboard" variant="danger-outline" className="font-sat font-medium">
            BACK TO DASHBOARD
          </PageLink>
        </div>
      </div>
    </Modal>
  );
}
