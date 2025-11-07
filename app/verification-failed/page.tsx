"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/button";
import Modal from "@/components/common/modals/modal";
import { api } from "@/utils/api";

export default function VerificationFailed() {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkVerificationStatus = async () => {
      try {
        const response = await api.users.getVerificationStatus();
        const status = response.data;

        if (status.verified) {
          router.replace("/verification-success");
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

  const handleVerifyClick = async () => {
    try {
      const res = await api.users.verify();

      const result = res.data;

      window.location = result.url;
    } catch (error) {
      console.log(error);
    }
  };

  if (isLoading) {
    return (
      <Modal isOpen={true} onClose={() => { }}>
        <div className="grid place-items-center">
          <div className="flex flex-col items-center gap-10">
            <div className="space-y-2 text-center">
              <h5>Checking Verification Status</h5>
              <p className="text-deep-blue">
                Please wait...
              </p>
              <div className="mt-4 flex justify-center">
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
        <div className="flex flex-col items-center gap-10">
          <div className="space-y-2 text-center">
            <h5>Oops! Verification Failed</h5>
            <p className="text-deep-blue">
              It looks like there was an issue with your ID. Please try again.
            </p>
          </div>
          <Button
            variant="danger-outline"
            onClick={handleVerifyClick}
            className=""
          >
            VERIFY IDENTITY
          </Button>
          <p className="text-sm">
            If the problem persists, please contact our support team.
          </p>
        </div>
      </div>
    </Modal>
  );
} 