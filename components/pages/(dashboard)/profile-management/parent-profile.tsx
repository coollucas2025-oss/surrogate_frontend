import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import ParentAboutForm from "./ui/parent-about-form";
import ParentSurrogateForm from "./ui/parent-surrogate-form";
import ContactForm from "./ui/contact-form";
import PhotoGallery from "./ui/photo-gallery";

const tabs = ["About", "Surrogacy Information", "Contact Details", "Photo Gallery"];

export default function ParentProfile() {
  return (
    <>
      <TabGroup>
        <TabList className="md:border-b-[3px] md:border-b-[#EAECF0] px-3 md:px-8">
          {/* tab start */}
          {tabs?.map((item, i) => (
            <Tab
              className="py-2 text-base font-sat font-medium text-ui-gray-400 px-4 relative md:after:absolute md:after:h-1 md:after:w-full md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all md:after:duration-300 border border-white data-[selected]:border data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none md:border-none"
              key={i}
            >
              {item}
            </Tab>
          ))}
          {/* tab end */}
        </TabList>
        <TabPanels className="pb-5 pt-5 px-3 md:px-8 md:pt-8 md:pb-1">
          <TabPanel>
            <ParentAboutForm />
          </TabPanel>
          <TabPanel>
            <ParentSurrogateForm />
          </TabPanel>
          <TabPanel>
            <ContactForm />
          </TabPanel>
          <TabPanel>
            <PhotoGallery />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </>
  );
}
