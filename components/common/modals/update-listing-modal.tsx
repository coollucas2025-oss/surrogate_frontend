"use client";

import useModal from "@/hooks/state/useModal";
import useStep from "@/hooks/state/useStep";
import { Dialog, DialogPanel } from "@headlessui/react";
import UpdateListing from "@/components/pages/(dashboard)/my-listing/ui/update-listing";
import { useListingStore } from "@/hooks/useListing";
import UpdateParentDetailInfo from "@/components/pages/(dashboard)/my-listing/ui/update-parent-detail-info";
import UpdateAboutSection from "@/components/pages/(dashboard)/my-listing/ui/update-about-section";
import UpdateProfilePhoto from "@/components/pages/(dashboard)/my-listing/ui/update-profile-photo";
import UpdateSurrogateDetailInfo from "@/components/pages/(dashboard)/my-listing/ui/update-surrogate-detail-info";

export default function UpdateListingModal() {
  const { isUpdateListingOpen, setUpdateListingOpen } = useModal();
  const { listingStep, setListingStep } = useStep();
  const { memberType } = useListingStore();

  return (
    <Dialog
      open={isUpdateListingOpen}
      as="div"
      className="relative z-20 focus:outline-none"
      onClose={() => {
        setListingStep(0);
        setUpdateListingOpen(false);
      }}
    >
      <div className="fixed inset-0 z-40 w-screen overflow-y-auto  bg-black/80">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="max-w-[695px] w-full max-h-[90vh] overflow-y-auto rounded-lg bg-white md:py-20 md:px-16 p-6 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0 space-y-6"
          >
            {listingStep === 0 && <UpdateListing />}
            {listingStep === 1 && (
              <>
                {memberType === "PARENT" && <UpdateParentDetailInfo />}
                {memberType === "SURROGATE" && <UpdateSurrogateDetailInfo />}
              </>
            )}
            {listingStep === 2 && <UpdateAboutSection />}
            {listingStep === 3 && <UpdateProfilePhoto />}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
