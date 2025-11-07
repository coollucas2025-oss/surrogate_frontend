"use client";
import CreateListingModal from "@/components/common/modals/create-listing-modal";
import Button from "@/components/ui/button";
import useModal from "@/hooks/state/useModal";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import ParentMemberTab from "./parent-member-tab";
import UpdateListingModal from "@/components/common/modals/update-listing-modal";
import SurrogateMemberTab from "./surrogate-member-tab";

const tabs = ["Intended Parents", "Surrogates"];

export default function ListingArea({ parentMembers, surrogateMembers }) {
  const { setCreateListingOpen } = useModal();

  return (
    <>
      <div className="px-3 lg:px-8 flex flex-col lg:flex-row gap-6 lg:items-center pb-6 justify-between pt-4 md:pb-4 md:pt-0">
        <div className="space-y-2">
          <h5 className="font-cab text-[#002D40] text-[28px] md:text-[32px] font-bold leading-[130%]">My Listings</h5>
          <p className="md:text-lg text-base  font-sat text-[#002D40] font-normal leading-[150%]">
            These are the profiles you&apos;ve created for your clients.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setCreateListingOpen(true)}
          className="flex-shrink-0 font-sat font-medium"
          aria-label="Create a new profile"
        >
          CREATE A NEW PROFILE
        </Button>
      </div>
      <TabGroup>
        <TabList className="md:border-b-[3px] md:border-b-[#EAECF0] px-3 md:px-8">
          {/* tab start */}
          {tabs?.map((item, i) => (
            <Tab
              className="py-2 text-base text-ui-gray-400 font-sat font-medium px-4 relative md:after:absolute md:after:h-1 md:after:w-full md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all md:after:duration-300 border border-white data-[selected]:border data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none md:border-none"
              key={i}
            >
              {item}
            </Tab>
          ))}
          {/* tab end */}
        </TabList>
        <TabPanels className="py-10 px-3 md:px-8 md:py-8">
          <TabPanel>
            <ParentMemberTab parentMembers={parentMembers} />
          </TabPanel>
          <TabPanel>
            <SurrogateMemberTab surrogateMembers={surrogateMembers} />
          </TabPanel>
        </TabPanels>
      </TabGroup>
      {/* listing modal start */}
      <CreateListingModal />
      {/* listing modal end */}

      {/* listing modal start */}
      <UpdateListingModal />
      {/* listing modal end */}
    </>
  );
}
