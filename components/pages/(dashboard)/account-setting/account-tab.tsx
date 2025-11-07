"use client";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import MembershipPanel from "./ui/membership-panel";
import SecuritySettingPanel from "./ui/security-setting-panel";
// import NotificationPanel from "./ui/notification-panel";
import { useAuth } from "@/app/authProvider";

const tabs1 = ["Membership ", "Security Setting"];
// const tabs1 = ["Membership ", "Security Setting", "Notifications"];

const tabs2 = ["Security Setting"];
// const tabs2 = ["Security Setting", "Notifications"];

export default function AccountTab() {
  const { user } = useAuth();

  const tab = user?.role === "SURROGATE" ? tabs2 : tabs1;

  return (
    <>
      <TabGroup>
        <TabList className="md:border-b-[3px] md:border-b-[#EAECF0] px-3 md:px-8">
          {/* tab start */}
          {tab?.map((item, i) => (
            <Tab
              className="py-2 text-base font-sat font-medium text-ui-gray-400 px-4 relative md:after:absolute md:after:h-1 md:after:w-full md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all md:after:duration-300 border border-white data-[selected]:border data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none md:border-none"
              key={item}
            >
              {item}
            </Tab>
          ))}
          {/* tab end */}
        </TabList>
        <TabPanels className="pb-5 pt-8 px-3 md:px-8 md:pt-8  md:pb-8">
          {user?.role !== "SURROGATE" && (
            <TabPanel>
              <MembershipPanel />
            </TabPanel>
          )}
          <TabPanel>
            <SecuritySettingPanel />
          </TabPanel>
          {/* <TabPanel>
            <NotificationPanel />
          </TabPanel> */}
        </TabPanels>
      </TabGroup>
    </>
  );
}
