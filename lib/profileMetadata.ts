import { Metadata } from 'next';
import { 
  getAbsoluteImageUrl, 
  generateOpenGraphImage, 
  generateTwitterImage,
  SOCIAL_SHARING_CONSTANTS 
} from '@/utils/socialSharing';

// Types for profile data
export interface ParentProfileData {
  id: number;
  firstName: string;
  lastName: string;
  country: string;
  state: string;
  about?: string;
  avatar?: string;
  surrogacyType?: string;
  isFirstSurrogacy?: boolean;
  relationshipStatus?: string;
  hasChildren?: boolean;
  whenPlan?: string;
  agencyName?: string;
}

export interface SurrogateProfileData {
  id: number;
  firstName: string;
  lastName: string;
  country: string;
  state: string;
  about?: string;
  avatar?: string;
  surrogacyType?: string;
  isFirstSurrogacy?: boolean;
  relationshipStatus?: string;
  hasChildren?: boolean;
  whenPlan?: string;
  agencyName?: string;
  age?: number;
}

export interface AgencyProfileData {
  id: number;
  name: string;
  country: string;
  state: string;
  about?: string;
  avatar?: string;
  group?: string;
  services?: string[];
  isVerified?: boolean;
  operatingTime?: number;
}

// Configuration
const SITE_NAME = SOCIAL_SHARING_CONSTANTS.SITE_NAME;
const SITE_URL = SOCIAL_SHARING_CONSTANTS.SITE_URL;
const DEFAULT_IMAGE = SOCIAL_SHARING_CONSTANTS.DEFAULT_SOCIAL_IMAGE;

// Utility functions
function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

// Use the social sharing utility for image URL handling

function generateProfileTitle(profileType: 'parent' | 'surrogate' | 'agency', data: ParentProfileData | SurrogateProfileData | AgencyProfileData): string {
  switch (profileType) {
    case 'parent':
      const parentData = data as ParentProfileData;
      return `Intended Parent Profile: ${parentData.firstName} ${parentData.lastName} | FindSurrogate`;
    
    case 'surrogate':
      const surrogateData = data as SurrogateProfileData;
      return `Surrogate Profile: ${surrogateData.firstName} ${surrogateData.lastName} | FindSurrogate`;
    
    case 'agency':
      const agencyData = data as AgencyProfileData;
      return `${agencyData.name} - Verified Surrogacy Agency | FindSurrogate`;
    
    default:
      return `Profile | FindSurrogate`;
  }
}

function generateProfileDescription(profileType: 'parent' | 'surrogate' | 'agency', data: ParentProfileData | SurrogateProfileData | AgencyProfileData): string {
  const baseDescription = "Connect with verified profiles on FindSurrogate - the trusted platform for surrogacy matching.";
  
  switch (profileType) {
    case 'parent':
      const parentData = data as ParentProfileData;
      const parentLocation = `${parentData.state}, ${parentData.country}`;
      const parentAbout = parentData.about ? truncateText(parentData.about, 120) : '';
      
      let parentDesc = `Meet ${parentData.firstName} ${parentData.lastName} from ${parentLocation}`;
      
      if (parentData.surrogacyType) {
        parentDesc += `, seeking ${parentData.surrogacyType.toLowerCase()} surrogacy`;
      }
      
      if (parentData.isFirstSurrogacy) {
        parentDesc += ' for their first journey';
      }
      
      if (parentAbout) {
        parentDesc += `. ${parentAbout}`;
      }
      
      parentDesc += ` ${baseDescription}`;
      return truncateText(parentDesc, 160);
    
    case 'surrogate':
      const surrogateData = data as SurrogateProfileData;
      const surrogateLocation = `${surrogateData.state}, ${surrogateData.country}`;
      const surrogateAbout = surrogateData.about ? truncateText(surrogateData.about, 120) : '';
      
      let surrogateDesc = `Meet ${surrogateData.firstName} ${surrogateData.lastName} from ${surrogateLocation}`;
      
      if (surrogateData.surrogacyType) {
        surrogateDesc += `, offering ${surrogateData.surrogacyType.toLowerCase()} surrogacy`;
      }
      
      if (surrogateData.isFirstSurrogacy) {
        surrogateDesc += ' for the first time';
      } else {
        surrogateDesc += ' with experience';
      }
      
      if (surrogateAbout) {
        surrogateDesc += `. ${surrogateAbout}`;
      }
      
      surrogateDesc += ` ${baseDescription}`;
      return truncateText(surrogateDesc, 160);
    
    case 'agency':
      const agencyData = data as AgencyProfileData;
      const agencyLocation = `${agencyData.state}, ${agencyData.country}`;
      const agencyAbout = agencyData.about ? truncateText(agencyData.about, 120) : '';
      
      let agencyDesc = `${agencyData.name} is a verified surrogacy agency located in ${agencyLocation}`;
      
      if (agencyData.group) {
        agencyDesc += `, specializing in ${agencyData.group.toLowerCase()} services`;
      }
      
      if (agencyData.operatingTime) {
        agencyDesc += ` with ${agencyData.operatingTime}+ years of experience`;
      }
      
      if (agencyAbout) {
        agencyDesc += `. ${agencyAbout}`;
      }
      
      agencyDesc += ` ${baseDescription}`;
      return truncateText(agencyDesc, 160);
    
    default:
      return baseDescription;
  }
}

function generateProfileUrl(profileType: 'parent' | 'surrogate' | 'agency', profileId: number): string {
  return `${SITE_URL}/${profileType}s/${profileId}`;
}

// Main metadata generation functions
export function generateParentMetadata(profileData: ParentProfileData): Metadata {
  const title = generateProfileTitle('parent', profileData);
  const description = generateProfileDescription('parent', profileData);
  const url = generateProfileUrl('parent', profileData.id);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: 'profile',
      images: [generateOpenGraphImage(profileData.avatar, `Profile photo of ${profileData.firstName} ${profileData.lastName}`)],
      siteName: SITE_NAME,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [generateTwitterImage(profileData.avatar)],
      site: SOCIAL_SHARING_CONSTANTS.TWITTER_HANDLE,
      creator: SOCIAL_SHARING_CONSTANTS.TWITTER_HANDLE,
    },
    alternates: {
      canonical: url,
    },
    robots: {
      index: false, // Individual profiles should not be indexed
      follow: true,
    },
  };
}

export function generateSurrogateMetadata(profileData: SurrogateProfileData): Metadata {
  const title = generateProfileTitle('surrogate', profileData);
  const description = generateProfileDescription('surrogate', profileData);
  const url = generateProfileUrl('surrogate', profileData.id);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: 'profile',
      images: [generateOpenGraphImage(profileData.avatar, `Profile photo of ${profileData.firstName} ${profileData.lastName}`)],
      siteName: SITE_NAME,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [generateTwitterImage(profileData.avatar)],
      site: SOCIAL_SHARING_CONSTANTS.TWITTER_HANDLE,
      creator: SOCIAL_SHARING_CONSTANTS.TWITTER_HANDLE,
    },
    alternates: {
      canonical: url,
    },
    robots: {
      index: false, // Individual profiles should not be indexed
      follow: true,
    },
  };
}

export function generateAgencyMetadata(profileData: AgencyProfileData): Metadata {
  const title = generateProfileTitle('agency', profileData);
  const description = generateProfileDescription('agency', profileData);
  const url = generateProfileUrl('agency', profileData.id);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      images: [generateOpenGraphImage(profileData.avatar, `${profileData.name} - Surrogacy Agency`)],
      siteName: SITE_NAME,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [generateTwitterImage(profileData.avatar)],
      site: SOCIAL_SHARING_CONSTANTS.TWITTER_HANDLE,
      creator: SOCIAL_SHARING_CONSTANTS.TWITTER_HANDLE,
    },
    alternates: {
      canonical: url,
    },
    robots: {
      index: true, // Agency profiles can be indexed
      follow: true,
    },
  };
}

// Fallback metadata for error cases
export function generateFallbackMetadata(profileType: 'parent' | 'surrogate' | 'agency'): Metadata {
  const title = `${profileType.charAt(0).toUpperCase() + profileType.slice(1)} Profile | FindSurrogate`;
  const description = `View this ${profileType} profile on FindSurrogate - the trusted platform for surrogacy matching.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: 'FindSurrogate - Surrogacy Matching Platform',
        },
      ],
      siteName: SITE_NAME,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_IMAGE],
      site: SOCIAL_SHARING_CONSTANTS.TWITTER_HANDLE,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}
