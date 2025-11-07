"use client";

import AboutInfo from "@/components/common/cards/about";
import ContactInformation from "@/components/common/cards/contact-information";
import Gallery from "@/components/common/cards/gallery";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import AgencyPersonalInformation from "@/components/pages/(profile)/agency/ui/personal-information";
import MemberProfile from "@/components/common/cards/member-profile";
import SingleAgencySurrogate from "@/components/pages/(profile)/agency/ui/single-agency-surrogate";
import SingleAgencyParent from "@/components/pages/(profile)/agency/ui/single-agency-parent";
import { useGetAgency } from "@/api/agencies";
import { useGetGallery } from "@/api/users";
import { transformAgencyProfile } from "@/utils/profileTransform";
import { useAuth } from "@/app/authProvider";
import PageLink from "@/components/ui/page-link";
import { useEffect, useState } from "react";

const tabs = ["About", "Agency's Surrogates", "Agency's Parents"];

export default function SingleProfileArea({ profileId }) {
  const { isAuthenticated } = useAuth();
  const { data: profileData, isLoading: isProfileLoading } = useGetAgency(profileId);
  const { gallery: galleryData, galleryLoading: isGalleryLoading } = useGetGallery(profileId);
  const [isPremiumMember, setIsPremiumMember] = useState(false);

  useEffect(() => {
    if (profileData) {
      console.log("Agency Profile data:", profileData);

      // Check if agency has a premium membership using case-insensitive comparison
      const membershipLevel = profileData.membershipPlan?.level || "FREE";
      const isPremium = membershipLevel.toUpperCase() !== "FREE";

      console.log("Membership plan:", profileData.membershipPlan);
      console.log("Membership level:", membershipLevel);
      console.log("Is premium member:", isPremium);

      setIsPremiumMember(isPremium);
    }
  }, [profileData]);

  if (isProfileLoading || isGalleryLoading) {
    return (
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
        <div className="container">
          <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border border-ui-gray-300">
            <h2 className="font-cab text-2xl text-center font-bold leading-[140%] text-[#002D40] mb-4">Loading profile...</h2>
            <p className="text-xl text-[#002D40] text-center font-normal leading-[150%] font-sat">Please wait while we retrieve the profile information.</p>
          </div>
        </div>
      </section>
    );
  }

  if (!profileData || profileData.message === "PROFILE_NOT_FOUND") {
    return (
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
        <div className="container">
          <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border ">
            <h2 className="font-cab text-center text-2xl font-bold leading-[140%] text-[#002D40] mb-2">Profile Not Found</h2>
            <p className="text-xl text-[#002D40] text-center font-normal leading-[150%] font-sat">The profile you are looking for does not exist or has been removed.</p>
            <div className="flex justify-center mt-6 font-sat">
              <PageLink href={isAuthenticated ? '/dashboard' : '/'} variant="danger">RETURN TO HOME</PageLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const { profileInfo, personalInfo, contactInfo } = transformAgencyProfile(profileData);

  return (
    <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-5 md:gap-10">
          <div className="space-y-6 md:space-y-12 order-2 lg:order-1">
            <TabGroup>
              <TabList className="md:border-b-4 md:border-b-[#EAECF0]">
                {tabs?.map((item, i) => (
                  <Tab
                    className="py-2 text-base text-ui-gray-400 font-sat font-medium px-4 relative md:after:absolute md:after:h-1 md:after:w-full md:after:data-[selected]:bg-coral-red data-[selected]:text-coral-red md:after:-bottom-1 md:after:inset-x-0 focus:outline-none md:after:transition-all md:after:duration-300 border border-white data-[selected]:border data-[selected]:border-coral-red w-full md:w-auto rounded-lg md:rounded-none md:border-none"
                    key={i}
                  >
                    {item}
                  </Tab>
                ))}
              </TabList>
              <TabPanels className="py-8">
                <TabPanel>
                  <div className="space-y-8">
                    <AgencyPersonalInformation data={personalInfo} />
                    {profileData?.about && <AboutInfo data={profileData?.about} />}
                  </div>
                </TabPanel>
                <TabPanel>
                  <SingleAgencySurrogate id={profileId} />
                </TabPanel>
                <TabPanel>
                  <SingleAgencyParent id={profileId} />
                </TabPanel>
              </TabPanels>
            </TabGroup>
          </div>
          <div className="space-y-12 order-1 lg:order-2">
            <MemberProfile data={profileInfo} />
            {
              isPremiumMember &&
              (profileData.role !== "SURROGATE")
              && (
                contactInfo?.phone ||
                contactInfo?.website ||
                contactInfo?.facebook ||
                contactInfo?.instagram
              )
              && (
                <ContactInformation data={contactInfo} title="Contact Information" />
              )
            }

            {isPremiumMember && (isGalleryLoading ? (
              <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border border-ui-gray-300">
                <p className="text-center">Loading gallery...</p>
              </div>
            ) : (
              galleryData && galleryData.length > 0 ? <Gallery data={galleryData} /> : null
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
