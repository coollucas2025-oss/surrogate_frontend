import { ParentProfileData, SurrogateProfileData, AgencyProfileData } from './profileMetadata';

// API base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://findsurrogate.com';

// Types for API responses
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}

interface ParentApiData {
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

interface SurrogateApiData {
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

interface AgencyApiData {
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

// Fetch profile data with error handling
async function fetchProfileData<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Add cache for metadata generation (5 minutes)
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Profile not found
      }
      if (response.status === 403) {
        return null; // Profile hidden or access denied
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ApiResponse<T> = await response.json();
    
    if (!result.success || !result.data) {
      return null;
    }

    return result.data;
  } catch (error) {
    console.error('Error fetching profile data:', error);
    return null;
  }
}

// Transform API data to metadata format
function transformParentData(apiData: ParentApiData): ParentProfileData {
  return {
    id: apiData.id,
    firstName: apiData.firstName,
    lastName: apiData.lastName,
    country: apiData.country,
    state: apiData.state,
    about: apiData.about,
    avatar: apiData.avatar,
    surrogacyType: apiData.surrogacyType,
    isFirstSurrogacy: apiData.isFirstSurrogacy,
    relationshipStatus: apiData.relationshipStatus,
    hasChildren: apiData.hasChildren,
    whenPlan: apiData.whenPlan,
    agencyName: apiData.agencyName,
  };
}

function transformSurrogateData(apiData: SurrogateApiData): SurrogateProfileData {
  return {
    id: apiData.id,
    firstName: apiData.firstName,
    lastName: apiData.lastName,
    country: apiData.country,
    state: apiData.state,
    about: apiData.about,
    avatar: apiData.avatar,
    surrogacyType: apiData.surrogacyType,
    isFirstSurrogacy: apiData.isFirstSurrogacy,
    relationshipStatus: apiData.relationshipStatus,
    hasChildren: apiData.hasChildren,
    whenPlan: apiData.whenPlan,
    agencyName: apiData.agencyName,
  };
}

function transformAgencyData(apiData: AgencyApiData): AgencyProfileData {
  return {
    id: apiData.id,
    name: apiData.name,
    country: apiData.country,
    state: apiData.state,
    about: apiData.about,
    avatar: apiData.avatar,
    group: apiData.group,
    services: apiData.services,
    isVerified: apiData.isVerified,
    operatingTime: apiData.operatingTime,
  };
}

// Public functions for fetching profile data
export async function fetchParentProfile(profileId: number): Promise<ParentProfileData | null> {
  const url = `${API_BASE_URL}/parents/${profileId}`;
  const apiData = await fetchProfileData<ParentApiData>(url);
  
  if (!apiData) {
    return null;
  }

  return transformParentData(apiData);
}

export async function fetchSurrogateProfile(profileId: number): Promise<SurrogateProfileData | null> {
  const url = `${API_BASE_URL}/surrogates/${profileId}`;
  const apiData = await fetchProfileData<SurrogateApiData>(url);
  
  if (!apiData) {
    return null;
  }

  return transformSurrogateData(apiData);
}

export async function fetchAgencyProfile(profileId: number): Promise<AgencyProfileData | null> {
  const url = `${API_BASE_URL}/agencies/${profileId}`;
  const apiData = await fetchProfileData<AgencyApiData>(url);
  
  if (!apiData) {
    return null;
  }

  return transformAgencyData(apiData);
}

// Utility function to validate profile ID
export function validateProfileId(id: string | number): number | null {
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
  
  if (isNaN(numericId) || numericId <= 0) {
    return null;
  }
  
  return numericId;
}

// Error handling utilities
export function isProfileNotFound(error: any): boolean {
  return error?.response?.status === 404 || error?.code === 'PROFILE_NOT_FOUND';
}

export function isProfileHidden(error: any): boolean {
  return error?.response?.status === 403 || error?.code === 'PROFILE_HIDDEN';
}
