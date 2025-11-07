import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import SurrogateboutForm from "../profile-management/ui/surrogate-about-form";
import SurrogateSurrogateForm from "../profile-management/ui/surrogate-surrogate-form";
import PhotoGallery from "../profile-management/ui/photo-gallery";

const tabs = ["About", "Photo Gallery"];

export default function CompleteSurrogateProfile() {
  return (
    <>
      <TabGroup>
        <TabList className="md:border-b-4 md:border-b-[#EAECF0] px-3 md:px-8">
          {/* tab start */}
          {tabs?.map((item, i) => (
            <Tab
              className="py-2 text-base text-ui-gray-400 px-4 relative md:after:absolute md:after:h-1 md:after:w-full md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all md:after:duration-300 border border-white data-[selected]:border data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none md:border-none"
              key={i}
              aria-label={`ui-tab-${item.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {item}
            </Tab>
          ))}
          {/* tab end */}
        </TabList>
        <TabPanels className="py-6 px-3 md:py-10 md:px-8">
          <TabPanel>
            <SurrogateboutForm />
          </TabPanel>
          <TabPanel>
            <PhotoGallery />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </>
  );
}
