"use client"

import { Description, Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react"
import { Fragment } from "react"
import { IoCloseSharp } from "react-icons/io5"
import useModal from "@/hooks/state/useModal";
import { FaFingerprint } from "react-icons/fa";
import { api } from "@/utils/api";


export default function IdVerificationModal() {
  const { isIdVerificationOpen, setIdVerificationOpen } = useModal();

  const handleVerify = async () => {
    try {
      const res = await api.users.verify();

      const result = res.data;

      window.location = result.url;
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Transition appear show={isIdVerificationOpen} as={Fragment}>
      <Dialog as="div"
        className="relative z-50"
        open={isIdVerificationOpen}
        onClose={() => setIdVerificationOpen(false)}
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
                  onClick={() => setIdVerificationOpen(false)}
                  className="absolute top-4 right-4 text-2xl text-ui-gray-400"
                >
                  <IoCloseSharp />
                </button>

                {/* FingerPrint Icon */}
                <FaFingerprint className="text-ui-gray-400 text-4xl" />

                {/* Heading */}
                <DialogTitle as="h2" className="text-[#4f4f4f] text-3xl font-semibold text-center mb-4">

                  Identity Verification Required
                </DialogTitle>

                {/* Subheading */}
                <Description className="text-[#888888] text-center mb-8 text-lg">
                  Verify your ID to connect with this member.
                  It takes less than a minute and helps keep our community safe!
                </Description>

                {/* CTA Button */}
                <button
                aria-label="Verify my ID"
                  onClick={handleVerify}
                  className="bg-[#ff414d] text-white w-full py-4 rounded-xl font-bold text-lg hover:bg-[#ff414d]/90 transition-colors"
                >
                  VERIFY MY ID
                </button>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

