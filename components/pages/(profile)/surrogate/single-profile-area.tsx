"use client";

import PersonalInformation from "./ui/personal-information";
import SurrogacyInformation from "./ui/surrogacy-information";
import AboutInfo from "@/components/common/cards/about";
import MemberProfile from "@/components/common/cards/member-profile";
import Gallery from "@/components/common/cards/gallery";
import { useSurrogate } from "@/api/surrogates";
import { useGetGallery } from "@/api/users";
import { useGetAgency } from "@/api/agencies";
import { SurrogateProfile } from "@/types/profile";
import ContactInformation from "@/components/common/cards/contact-information";
import { useEffect, useState } from "react";
import PageLink from "@/components/ui/page-link";
import { transformSurrogateProfile, updateContactInfoWithAgency } from "@/utils/profileTransform";
import { useAuth } from "@/app/authProvider";

interface ProfileResponse {
  data: SurrogateProfile;
}

export default function SingleProfileArea({ profileId }) {
  const { isAuthenticated } = useAuth();
  const { data: profileResponse, isLoading: profileLoading } = useSurrogate(profileId);
  const { gallery, galleryLoading } = useGetGallery(profileId);
  const [agencyData, setAgencyData] = useState(null);

  const profileData = (profileResponse as ProfileResponse)?.data || {} as SurrogateProfile;

  const { data: agencyResponse } = useGetAgency(profileData.agencyUserId || profileData.agencyId || "");

  useEffect(() => {
    if ((profileData.agencyUserId || profileData.agencyId) && agencyResponse) {
      setAgencyData(agencyResponse);
    }
  }, [profileData.agencyUserId, profileData.agencyId, agencyResponse]);

  const {
    profileInfo,
    personalInfo,
    surrogacyInfo,
    contactInfo
  } = transformSurrogateProfile(profileData);

  const finalContactInfo = (profileData.agencyUserId || profileData.agencyId) && agencyData
    ? updateContactInfoWithAgency(contactInfo, agencyData)
    : contactInfo;

  const agencyTitle = agencyData ? `${agencyData.name} Contact Information` : "Agency Contact Information";

  if (profileLoading || galleryLoading) {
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

  if (!profileData) {
    return (
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
        <div className="container">
          <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border ">
            <h2 className="font-cab text-center text-2xl font-bold leading-[140%] text-[#002D40]">Profile Not Found</h2>
            <p className="text-xl text-[#002D40] text-center font-normal leading-[150%] font-sat">The profile you are looking for does not exist or has been removed.</p>
            <div className="flex justify-center mt-6 font-sat">
              <PageLink href={isAuthenticated ? '/dashboard' : '/'} variant="danger">RETURN TO HOME</PageLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[80px] md:mt-[120px]">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-5 md:gap-10">
          <div className="space-y-8 order-2 lg:order-1">
            <PersonalInformation data={personalInfo} />
            <SurrogacyInformation data={surrogacyInfo} />
            {profileData.about && <AboutInfo data={profileData.about} />}
          </div>
          <div className="space-y-8 order-1 lg:order-2">
            {/* <div className="sticky top-[100px]">
              <MemberProfile data={profileInfo} />
            </div> */}

            <MemberProfile data={profileInfo} />

            {(profileData.agencyUserId || profileData.agencyId) && agencyData && (
              <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border border-ui-gray-300 space-y-4">
                <h6 className="text-2xl font-bold font-cab leading-[130%]">Agency Listing</h6>
                <p className="text-base text-[#002D40] font-normal leading-[150%] font-sat">This profile is represented by an agency.</p>
                <PageLink
                  href={`/agencies/${profileData.agencyUserId || profileData.agencyId}`}
                  className="w-full mt-4 font-sat"
                  variant="danger-outline"
                >
                  VIEW AGENCY PROFILE
                </PageLink>
              </div>
            )}

            {
              (profileData.role !== "SURROGATE")
              && (
                finalContactInfo?.phone ||
                finalContactInfo?.website ||
                finalContactInfo?.facebook ||
                finalContactInfo?.instagram
              )
              && (
                <ContactInformation
                  data={finalContactInfo}
                  title={(profileData.agencyUserId || profileData.agencyId) && agencyData ? agencyTitle : "Contact Information"}
                />
              )
            }

            {galleryLoading ? (
              <div className="ui-shadow md:px-9 md:py-10 p-7 rounded-lg border border-ui-gray-300">
                <p className="text-center font-sat">Loading gallery...</p>
              </div>
            ) : (
              gallery && gallery.length > 0 ? <Gallery data={gallery} /> : null
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
