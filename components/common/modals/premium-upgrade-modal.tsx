"use client"

import { Description, Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react"
import { Fragment } from "react"
import { IoCloseSharp } from "react-icons/io5"
import useModal from "@/hooks/state/useModal";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/authProvider";

export default function PremiumUpgradeModal() {
  const { isPremiumUpgradeOpen, setPremiumUpgradeOpen } = useModal();
  const { user } = useAuth();
  const router = useRouter();

  const handleUpgrade = () => {
    router.push(`/memberships/${user.role.toLowerCase()}`);
    setPremiumUpgradeOpen(false);
  };

  return (
    <Transition appear show={isPremiumUpgradeOpen} as={Fragment}>
      <Dialog as="div"
        className="relative z-50"
        open={isPremiumUpgradeOpen}
        onClose={() => setPremiumUpgradeOpen(false)}
      >
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <DialogPanel className="bg-[#ffffff] rounded-2xl max-w-md w-full p-8 relative">
                {/* Close button */}
                <button
                aria-label="Close"
                  type="button"
                  onClick={() => setPremiumUpgradeOpen(false)}
                  className="absolute top-4 right-4 text-2xl text-ui-gray-400"
                >
                  <IoCloseSharp />
                </button>

                {/* VIP Badge */}
                <div className="flex justify-center mb-6">
                  <div className="bg-[#eaecf0] rounded-xl p-4 w-16 h-16 flex items-center justify-center">
                    <div className="text-[#ff414d] font-bold text-xl border-t-2 border-b-2 border-[#ff414d] px-1">
                      VIP
                    </div>
                  </div>
                </div>

                {/* Heading */}
                <DialogTitle as="h2" className="text-[#4f4f4f] text-3xl font-semibold text-center mb-4">
                  Upgrade to Premium!
                </DialogTitle>

                {/* Subheading */}
                <Description className="text-[#888888] text-center mb-8 text-lg">
                  Unlock chat access and connect with this member right away
                </Description>

                {/* CTA Button */}
                <button
                aria-label="Upgrade to premium"
                onClick={handleUpgrade} className="bg-[#ff414d] font-medium text-white w-full py-4 rounded-xl font-sat text-lg hover:bg-[#ff414d]/90 transition-colors">
                  UPGRADE TO PREMIUM
                </button>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

