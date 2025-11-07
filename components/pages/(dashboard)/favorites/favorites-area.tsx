"use client";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import FavoritesPanel from "./favorites-panel";
import FollowersPanel from "./followers-panel";
import { useSearchParams } from "next/navigation";

const tabs = ["My Favorites", "People Who Favorited Me"];

export default function FavoritesArea() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const defaultIndex = tabParam === 'followers' ? 1 : 0;

  return (
    <>
      <div className="px-3 md:px-8 md:pb-6 pt-3 md:pt-4 mb-0 md:mb-0">
        <h5 className="mb-[10px] md:mb-[12px] font-bold text-[#002D40] font-cab text-[28px] md:text-[32px] leading-[130%]">Favorites</h5>
      </div>
      <TabGroup defaultIndex={defaultIndex}>
        <TabList className="md:border-b-[3px] md:border-b-[#EAECF0] px-3 md:px-8">
          {/* tab start */}
          {tabs?.map((item, i) => (
            <Tab
              className="pb-2 text-base text-ui-gray-400 font-sat font-medium px-4 py-2 relative md:after:absolute md:after:h-1 md:after:w-full md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all md:after:duration-300 border border-white data-[selected]:border data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none md:border-none"
              key={i}
              aria-label={`ui-tab-${item.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {item}
            </Tab>
          ))}
          {/* tab end */}
        </TabList>
        <TabPanels className="py-8 px-3 md:px-8 md:py-8">
          <TabPanel>
            <FavoritesPanel />
          </TabPanel>
          <TabPanel>
            <FollowersPanel />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </>
  );
}
