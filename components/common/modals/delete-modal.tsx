"use client";
import Button from "@/components/ui/button";
import useModal from "@/hooks/state/useModal";
import { Dialog, DialogPanel } from "@headlessui/react";
import { RiDeleteBin6Line } from "react-icons/ri";

export default function DeleteModal({ onClick, isLoading }) {
  const { isDeleteOpen, setDelete } = useModal();

  return (
    <>
      <Dialog
        open={isDeleteOpen}
        as="div"
        className="relative z-20 focus:outline-none"
        onClose={() => setDelete(false)}
      >
        <div className="fixed inset-0 z-10 w-screen overflow-y-auto bg-black/80">
          <div className="flex min-h-full items-center justify-center p-4">
            <DialogPanel
              transition
              className="max-w-[465px] rounded-lg bg-white md:py-9 md:px-10 p-6 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0 space-y-6"
            >
              <div className="h-14 w-14 rounded-xl bg-ui-gray-200 mx-auto grid place-items-center text-coral-red text-2xl">
                <RiDeleteBin6Line />
              </div>
              <div className="text-center space-y-2">
                <h6 className="text-xl">Permanently delete your account?</h6>
                <p className="text-sm">
                  Once you delete you won’t be able to access this account & its data.
                </p>
              </div>
              <Button onClick={onClick} variant="danger" className="w-full">
                {isLoading ? "DELETING..." : "DELETE"}
              </Button>
              <Button onClick={() => setDelete(false)} variant="info" className="w-full">
                DON’T DELETE
              </Button>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </>
  );
}
