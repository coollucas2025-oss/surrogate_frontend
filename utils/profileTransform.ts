import moment from "moment";
import {
  relationshipMap,
  surrogacyTypeMap,
  helpWillingnessMap,
  whenPlanMap,
  howMuchContactMap,
  journeyTypeMap,
  groupMap,
  serviceOption,
  membershipOption,
  heightMap,
  weightMap,
  operatingTimeMap,
} from "@/data/data";
import {
  SurrogateProfile,
  ParentProfile,
  AgencyProfile,
  MemberProfileProp,
  SurrogatePersonalInfoProp,
  SurrogateSurrogacyInfoProp,
  ParentPersonalInfoProp,
  ParentSurrogacyInfoProp,
  AgencyPersonalInfoProp,
} from "@/types/profile";

/**
 * Types augmentation for data from API that's not in our type definitions
 */
// interface ProfileWithSocialMedia {
//    {
//     email?: string;
//     phone?: string;
//     website?: string;
//   };
// }

interface ParentProfileExtended extends ParentProfile {
  journeyType?: string;
  email?: string;
  phone?: string;
  website?: string;
  whenPlan?: string;
}

interface SurrogateProfileExtended extends SurrogateProfile {
  email?: string;
  phone?: string;
  website?: string;
}

// interface AgencyProfileExtended extends AgencyProfile, ProfileWithSocialMedia { }
interface AgencyProfileExtended extends AgencyProfile { }

/**
 * Transforms surrogate profile data for UI display
 */
export const transformSurrogateProfile = (profile: SurrogateProfileExtended) => {
  if (!profile) return { profileInfo: null, personalInfo: null, surrogacyInfo: null, contactInfo: null };

  // Create member profile information
  const profileInfo: MemberProfileProp = {
    id: profile.id,
    agencyId: profile.agencyId,
    agencyUserId: profile.agencyUserId,
    agencyName: profile.agencyName,
    agencyAvatar: profile.agencyAvatar,
    name: profile.name || `${profile.firstName || ''} ${profile.lastName || ''}`.trim(),
    location: profile.country,
    state: profile.state,
    avatar: profile.avatar || "",
    favorite: profile.favorite,
    role: "SURROGATE",
  };

  // Create personal information
  const personalInfo: SurrogatePersonalInfoProp = {
    age: profile.dateOfBirth ? moment().diff(profile.dateOfBirth, "years").toString() : undefined,
    relationship: profile.relationshipStatus ? relationshipMap[profile.relationshipStatus] : undefined,
    height: profile.height ? heightMap[profile.height] : undefined,
    weight: profile.weight ? weightMap[profile.weight] : undefined,
    hasChildren: profile.hasChildren,
    willingToTravel: profile.travelWillingness,
  };

  // Create surrogacy information
  const surrogacyInfo: SurrogateSurrogacyInfoProp = {
    surrogacyType: profile.surrogacyType ? surrogacyTypeMap[profile.surrogacyType] : undefined,
    isFirstSurrogacy: profile.isFirstSurrogacy,
    isAgencyInvolved: profile.isAgencyInvolved,
    intendedParentsLocation: profile.intendedParentsLocation,
    helpWillingness: profile.helpWillingness ? helpWillingnessMap[profile.helpWillingness] : undefined,
    whenPlan: profile.whenPlan ? whenPlanMap[profile.whenPlan] : undefined,
    carryingMultiples: profile.carryingMultiples,
    hasSupportSystem: profile.hasSupportSystem,
    howMuchContact: profile.howMuchContact ? howMuchContactMap[profile.howMuchContact] : undefined,
    smoke: profile.smoke,
  };

  // Create contact information - will be populated by agency data if needed
  const contactInfo = {
    email: profile.email,
    phone: profile.phone,
    website: profile.website,
    facebook: profile.facebook,
    instagram: profile.instagram,
  };

  return {
    profileInfo,
    personalInfo,
    surrogacyInfo,
    contactInfo,
  };
};

/**
 * Transforms parent profile data for UI display
 */
export const transformParentProfile = (profile: ParentProfileExtended) => {
  if (!profile) return { profileInfo: null, personalInfo: null, surrogacyInfo: null, contactInfo: null };

  // Create member profile information
  const profileInfo: MemberProfileProp = {
    id: profile.id,
    agencyId: profile.agencyId,
    agencyUserId: profile.agencyUserId,
    agencyName: profile.agencyName,
    agencyAvatar: profile.agencyAvatar,
    name: profile.name || `${profile.firstName || ''} ${profile.lastName || ''}`.trim(),
    location: profile.country,
    state: profile.state,
    avatar: profile.avatar || "",
    favorite: profile.favorite,
    role: "PARENT",
  };

  // Create personal information
  const personalInfo: ParentPersonalInfoProp = {
    country: profile.country,
    hasChildren: profile.hasChildren,
    relationship: profile.relationshipStatus ? relationshipMap[profile.relationshipStatus] : undefined,
    willingToTravel: profile.travelWillingness,
  };

  // Create surrogacy information
  const surrogacyInfo: ParentSurrogacyInfoProp = {
    surrogacyType: profile.surrogacyType ? surrogacyTypeMap[profile.surrogacyType] : undefined,
    isFirstSurrogacy: profile.isFirstSurrogacy,
    journeyType: profile.journeyType ? journeyTypeMap[profile.journeyType] : undefined,
    hasFrozenEmbryos: profile.hasFrozenEmbryos,
    surrogateLocation: profile.surrogateLocation,
    isAgencyInvolved: profile.isAgencyInvolved,
    whenPlan: profile.whenPlan ? whenPlanMap[profile.whenPlan] : undefined,
    howMuchContact: profile.howMuchContact ? howMuchContactMap[profile.howMuchContact] : undefined,
  };

  // Create contact information - empty fields by default
  // Will be populated with profile data or agency data depending on context
  const contactInfo = {
    email: profile.email,
    phone: profile.phone,
    website: profile.website,
    facebook: profile.facebook,
    instagram: profile.instagram,
  };

  return {
    profileInfo,
    personalInfo,
    surrogacyInfo,
    contactInfo,
  };
};

/**
 * Transforms agency profile data for UI display
 */
export const transformAgencyProfile = (profile: AgencyProfileExtended) => {
  if (!profile) return { profileInfo: null, personalInfo: null, contactInfo: null };

  // Create member profile information
  const profileInfo: MemberProfileProp = {
    id: profile.id,
    agencyId: profile.agencyId,
    name: profile.name,
    location: profile.country,
    state: profile.state,
    avatar: profile.avatar || "",
    favorite: profile.favorite,
    role: "AGENCY",
  };

  // Filter services
  const services = serviceOption.filter((item) =>
    profile.services?.some((item2) => item.value === item2)
  );

  // Filter memberships
  const memberships = membershipOption.filter((item) =>
    profile.membership?.some((item2) => item.value === item2)
  );

  // Create personal information
  const personalInfo: AgencyPersonalInfoProp = {
    agencyName: profile.name,
    group: profile.group ? groupMap[profile.group] : undefined,
    operatingTime: profile.operatingTime ? operatingTimeMap[profile.operatingTime] : undefined,
    workInternational: profile.workInternational,
    journey: profile.journey ? `${profile.journey} Months` : undefined,
    services: services.map((item) => item.value),
    matching: profile.matching ? `${profile.matching} Months` : undefined,
    membership: memberships.map((item) => item.value),
  };

  // Create contact information
  const contactInfo = {
    email: profile.email,
    phone: profile.phone,
    website: profile.website,
    facebook: profile.facebook,
    instagram: profile.instagram,
  };

  return {
    profileInfo,
    personalInfo,
    contactInfo,
  };
};

/**
 * Updates the contact information with agency data if the profile is from an agency
 */
export const updateContactInfoWithAgency = (contactInfo: any, agencyData: AgencyProfileExtended) => {
  if (!agencyData) return contactInfo;

  return {
    email: agencyData.email,
    phone: agencyData.phone,
    website: agencyData.website,
    facebook: agencyData.facebook,
    instagram: agencyData.instagram,
  };
}; 