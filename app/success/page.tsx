"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PageLink from "@/components/ui/page-link";
import Modal from "@/components/common/modals/modal";

export default function SuccessPayment() {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const router = useRouter();

  // Close modal and redirect to home
  const handleCloseModal = () => {
    router.push("/dashboard");
    setIsModalOpen(false);
  };

  return (
    <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
      <div className="grid place-items-center">
        <div className="flex flex-col items-center gap-6">
          <div className="space-y-1 text-center">
            <h5 className="font-cab text-[38px] leading-[150%] font-bold text-dark-teal">Thank You</h5>
            <p className="text-dark-teal font-normal font-sat leading-[150%] text-base">
              Your purchase was successful. You have been upgraded to Premium Member.
            </p>
          </div>
          <PageLink href="/dashboard" variant="danger-outline" className="font-sat ">
            BACK TO HOME
          </PageLink>
        </div>
      </div>
    </Modal>
  );
}
