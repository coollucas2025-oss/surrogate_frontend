import { Dialog, DialogPanel } from "@headlessui/react";
import { IoCloseSharp } from "react-icons/io5";

export default function Modal({ children, isOpen, onClose }) {
  return (
    <>
      <Dialog open={isOpen} onClose={onClose} className="relative z-50 ">
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-black bg-opacity-50">
          <DialogPanel className="max-w-[800px] relative space-y-4 rounded-lg bg-white p-10">
            {children}
            <button
            aria-label="Close modal"
              type="button"
              onClick={onClose}
              className="absolute top-0 right-4 text-2xl text-ui-gray-400"
            >
              <IoCloseSharp />
            </button>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
