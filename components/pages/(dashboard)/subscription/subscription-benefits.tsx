import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import YourPlan from "./ui/your-plan";
import EliteBenefits from "./ui/elite-benefits";

const tabs = ["Your Plan", "Elite Benefits"];

export default function SubscriptionAndBenefits() {
  return (
    <>
      <TabGroup>
        <TabList className="md:border-b-[3px] md:border-b-[#EAECF0]
         px-4 md:px-8">
          {/* tab start */}
          {tabs?.map((item, i) => (
            <Tab
              className="py-2 sm:py-1 md:py-2 font-sat font-medium text-base text-ui-gray-400 px-3 sm:px-4
               relative md:after:absolute md:after:h-1 md:after:w-
                md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red 
                md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all 
                md:after:duration-300 border border-white data-[selected]:border
                 data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none
                  md:border-none"
              key={i}
            >
              {item}
            </Tab>
          ))}
          {/* tab end */}
        </TabList>
        <TabPanels className="py-4 px-4 md:py-8 md:px-8">
          <TabPanel>
            <YourPlan />
          </TabPanel>
          <TabPanel>
            <EliteBenefits />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </>
  );
}
