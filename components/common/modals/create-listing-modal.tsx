"use client";

import AboutSection from "@/components/pages/(dashboard)/my-listing/ui/about-section";
import CreateListing from "@/components/pages/(dashboard)/my-listing/ui/create-listing";
import ParentDetailInfo from "@/components/pages/(dashboard)/my-listing/ui/parent-detail-info";
import ProfilePhoto from "@/components/pages/(dashboard)/my-listing/ui/profile-photo";
import SurrogateDetailInfo from "@/components/pages/(dashboard)/my-listing/ui/surrogate-detail-info";
import useModal from "@/hooks/state/useModal";
import useStep from "@/hooks/state/useStep";
import { useListingStore } from "@/hooks/useListing";
import { Dialog, DialogPanel } from "@headlessui/react";

export default function CreateListingModal() {
  const { isCreateListingOpen, setCreateListingOpen } = useModal();
  const { listingStep } = useStep();
  const { memberType } = useListingStore();

  return (
    <>
      <Dialog
        open={isCreateListingOpen}
        as="div"
        className="relative z-40 focus:outline-none"
        onClose={() => setCreateListingOpen(false)}
      >
        <div className="fixed inset-0 z-20 w-screen overflow-y-auto  bg-black/80">
          <div className="flex min-h-full items-center justify-center p-4">
            <DialogPanel
              transition
              className="max-w-[695px] w-full max-h-[90vh] overflow-y-auto rounded-lg bg-white md:py-20 md:px-16 p-6 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0 space-y-6 "
            >
              {listingStep === 0 && <CreateListing />}
              {listingStep === 1 && (
                <>
                  {memberType && memberType === "PARENT" && <ParentDetailInfo />}
                  {memberType && memberType === "SURROGATE" && <SurrogateDetailInfo />}
                </>
              )}
              {listingStep === 2 && <AboutSection />}
              {listingStep === 3 && <ProfilePhoto />}
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </>
  );
}
