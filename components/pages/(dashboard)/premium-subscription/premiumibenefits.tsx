import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import PremiumPlans from "./ui/premium-plans";
const tabs = ["Your Plan"];

export default function PremiumBenefits() {
  return (
    <>
      <TabGroup>
        <TabList className="md:border-b-4 md:border-b-[#EAECF0] px-3 md:px-8">
          {/* tab start */}
          {tabs?.map((item, i) => (
            <Tab
              className="py-2 text-base text-ui-gray-400 px-4 relative md:after:absolute md:after:h-1 md:after:w-full md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all md:after:duration-300 border border-white data-[selected]:border data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none md:border-none"
              key={i}
            >
              {item}
            </Tab>
          ))}
          {/* tab end */}
        </TabList>
        <TabPanels className="py-10 px-4 md:px-8">
          <TabPanel>
            <PremiumPlans />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </>
  );
}
