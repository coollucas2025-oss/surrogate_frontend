export type RoleType = 'SURROGATE' | 'PARENT' | 'AGENCY';

export interface BaseProfile {
  id: number;
  name: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  country: string;
  state: string;
  isVerified?: boolean;
  favorite?: boolean;
  agencyId?: number;
  agencyName?: string;
  agencyUserId?: number;
  agencyAvatar?: string;
  email?: string;
  phone?: string;
  website?: string,
  facebook?: string,
  instagram?: string
}

export interface SurrogateProfile extends BaseProfile {
  role: 'SURROGATE';
  surrogacyType: string;
  isFirstSurrogacy: boolean;
  isAgencyInvolved: boolean;
  helpWillingness: string;
  whenPlan: string;
  dateOfBirth?: string;
  relationshipStatus: string;
  hasChildren: boolean;
  height?: string;
  weight?: string;
  smoke: boolean;
  travelWillingness: boolean;
  intendedParentsLocation?: string;
  carryingMultiples?: boolean;
  hasSupportSystem?: boolean;
  howMuchContact?: string;
  about?: string;
}

export interface ParentProfile extends BaseProfile {
  role: 'PARENT';
  surrogacyType: string;
  relationshipStatus: string;
  hasChildren: boolean;
  travelWillingness: boolean;
  isFirstSurrogacy: boolean;
  isAgencyInvolved: boolean;
  hasFrozenEmbryos: boolean;
  surrogateLocation?: string;
  howMuchContact?: string;
}

export interface AgencyProfile extends BaseProfile {
  role: 'AGENCY';
  group: string;
  services: string[];
  matching: number;
  journey: number;
  membership: string[];
  operatingTime?: number;
  workInternational?: boolean;
}

export type Profile = SurrogateProfile | ParentProfile | AgencyProfile;

export interface ProfileResponse {
  profile: Profile;
}

export interface ProfilesResponse {
  profiles: Profile[];
  total: number;
  page: number;
  limit: number;
}

export interface MemberProfileProp {
  id: number;
  name: string;
  avatar: string;
  location: string;
  state: string;
  agencyId?: number;
  agencyUserId?: number;
  agencyName?: string;
  agencyAvatar?: string;
  favorite?: boolean;
  role: RoleType;
}

export interface SurrogateSurrogacyInfoProp {
  surrogacyType: string;
  isAgencyInvolved: boolean;
  isFirstSurrogacy: boolean;
  intendedParentsLocation: string;
  helpWillingness: string;
  whenPlan: string;
  carryingMultiples: boolean;
  hasSupportSystem: boolean;
  howMuchContact: string;
  smoke: boolean;
}

export interface ParentSurrogacyInfoProp {
  surrogacyType: string;
  isFirstSurrogacy: boolean;
  journeyType: string;
  hasFrozenEmbryos: boolean;
  surrogateLocation: string;
  isAgencyInvolved: boolean;
  whenPlan: string;
  howMuchContact: string;
}

export interface SurrogatePersonalInfoProp {
  age: string;
  height: string;
  relationship: string;
  weight: string;
  hasChildren: boolean;
  willingToTravel: boolean;
}

export interface ParentPersonalInfoProp {
  country: string;
  hasChildren: boolean;
  relationship: string;
  willingToTravel: boolean;
}

export interface AgencyPersonalInfoProp {
  agencyName: string;
  group: string;
  operatingTime: string;
  workInternational: boolean;
  journey: string;
  services: string[];
  matching: string;
  membership: string[];
}

export interface ContactData {
  email?: string;
  phone?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
}

export interface ContactInformationProps {
  data?: ContactData;
  title?: string;
}