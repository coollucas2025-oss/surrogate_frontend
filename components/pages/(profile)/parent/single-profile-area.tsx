"use client";

import PersonalInformation from "./ui/personal-information";
import SurrogacyInformation from "./ui/surrogacy-information";
import AboutInfo from "@/components/common/cards/about";
import MemberProfile from "@/components/common/cards/member-profile";
import ContactInformation from "@/components/common/cards/contact-information";
import { useGetParent } from "@/api/parents";
import { useGetAgency } from "@/api/agencies";
import { useGetGallery } from "@/api/users";
import { useEffect, useState } from "react";
import PageLink from "@/components/ui/page-link";
import { transformParentProfile, updateContactInfoWithAgency } from "@/utils/profileTransform";
import Gallery from "@/components/common/cards/gallery";
import { useAuth } from "@/app/authProvider";

export default function SingleProfileArea({ profileId }) {
  const { isAuthenticated } = useAuth();
  const { data: profile, isLoading: parentLoading } = useGetParent(profileId);
  const { gallery, galleryLoading } = useGetGallery(profileId);
  const [agencyData, setAgencyData] = useState(null);
  const [isPremiumMember, setIsPremiumMember] = useState(false);

  // Get agency data if profile has agency information
  const { data: agencyResponse } = useGetAgency(
    profile?.agencyUserId || profile?.agencyId || ""
  );

  useEffect(() => {
    if (agencyResponse) {
      setAgencyData(agencyResponse);
    }
  }, [agencyResponse]);

  useEffect(() => {
    if (profile) {
      // Check if user has a premium membership using case-insensitive comparison
      const membershipLevel = profile.membershipPlan?.level || "FREE";
      const isPremium = membershipLevel.toUpperCase() !== "FREE";
      setIsPremiumMember(isPremium);
    }
  }, [profile]);

  if (parentLoading || galleryLoading) {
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

  if (!profile || profile.message === "PROFILE_NOT_FOUND") {
    return (
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
        <div className="container">
          <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border border-ui-gray-300">
            <h2 className="font-cab text-2xl text-center font-bold leading-[140%] text-[#002D40] mb-4">Profile Not Found</h2>
            <p className="text-xl text-[#002D40] text-center font-normal leading-[150%] font-sat">The profile you are looking for does not exist or has been removed.</p>
            <div className="flex justify-center mt-6 font-sat">
              <PageLink href={isAuthenticated ? '/dashboard' : '/'} variant="danger">RETURN TO HOME</PageLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (profile.message === "PROFILE_HIDDEN") {
    return (
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
        <div className="container">
          <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border ">
            <h2 className="font-cab text-center text-2xl font-bold leading-[140%] text-[#002D40] mb-2">Private Profile</h2>
            <p className="text-xl text-[#002D40] text-center font-normal leading-[150%] font-sat">You don&apos;t have access to view this profile. The user has chosen to keep it private.</p>
            <div className="flex justify-center mt-6 font-sat">
              <PageLink href={isAuthenticated ? '/dashboard' : '/'} variant="danger">RETURN TO HOME</PageLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const {
    profileInfo,
    personalInfo,
    surrogacyInfo,
    contactInfo
  } = transformParentProfile(profile);

  const finalContactInfo = (profile?.agencyUserId || profile?.agencyId) && agencyData
    ? updateContactInfoWithAgency(contactInfo, agencyData)
    : contactInfo;

  const agencyTitle = agencyData ? `${agencyData.name} Contact Information` : "Agency Contact Information";

  return (
    <>
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-5 md:gap-10">
            <div className="space-y-6 md:space-y-12 order-2 lg:order-1">
              <PersonalInformation data={personalInfo} />
              <SurrogacyInformation data={surrogacyInfo} />
              {profile.about && <AboutInfo data={profile.about} />}
            </div>
            <div className="space-y-12 order-1 lg:order-2">
              <MemberProfile data={profileInfo} />

              {(profile.agencyUserId || profile.agencyId) && agencyData && (
                <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border border-ui-gray-300 space-y-4">
                  <h3 className="text-2xl font-bold">Agency Listing</h3>
                  <p className="text-base">This profile is represented by an agency.</p>
                  <PageLink
                    href={`/agencies/${profile.agencyUserId || profile.agencyId}`}
                    className="w-full mt-4"
                    variant="danger-outline"
                  >
                    VIEW AGENCY PROFILE
                  </PageLink>
                </div>
              )}

              {
                isPremiumMember && (profile.role !== "SURROGATE") && (
                  finalContactInfo?.phone ||
                  finalContactInfo?.website ||
                  finalContactInfo?.facebook ||
                  finalContactInfo?.instagram
                ) && (
                  <ContactInformation
                    data={finalContactInfo}
                    title={(profile.agencyUserId || profile.agencyId) && agencyData ? agencyTitle : "Contact Information"}
                  />
                )
              }

              {isPremiumMember && (galleryLoading ? (
                <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border border-ui-gray-300">
                  <p className="text-center">Loading gallery...</p>
                </div>
              ) : (
                gallery && gallery.length > 0 ? <Gallery data={gallery} /> : null
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
