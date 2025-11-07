import { useQuery } from '@tanstack/react-query';
import { ProfileResponse, ProfilesResponse, RoleType } from '@/types/profile';
import { useToggleFavorite } from './favorites';

// Base URL for API
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

// Fetch profiles based on type
export const fetchProfiles = async (
  type: RoleType,
  params: { page?: number; limit?: number; query?: string } = {}
): Promise<ProfilesResponse> => {
  const { page = 1, limit = 10, query = '' } = params;
  const endpoint = `/profiles/${type.toLowerCase()}s`;
  const response = await fetch(
    `${API_URL}${endpoint}?page=${page}&limit=${limit}${query ? `&query=${query}` : ''}`,
    {
      credentials: 'include',
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch profiles');
  }

  return await response.json();
};

// Fetch featured profiles
export const fetchFeaturedProfiles = async (type: RoleType): Promise<ProfilesResponse> => {
  const endpoint = `/profiles/${type.toLowerCase()}s/featured`;
  const response = await fetch(`${API_URL}${endpoint}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch featured profiles');
  }

  return await response.json();
};

// Fetch single profile
export const fetchProfile = async (type: RoleType, id: number): Promise<ProfileResponse> => {
  const endpoint = `/profiles/${type.toLowerCase()}s/${id}`;
  const response = await fetch(`${API_URL}${endpoint}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch profile');
  }

  return await response.json();
};

// Re-export from favorites.ts for backward compatibility
export { useToggleFavorite };

// React Query hooks
export const useProfiles = (
  type: RoleType,
  params: { page?: number; limit?: number; query?: string } = {},
  options = {}
) => {
  return useQuery({
    queryKey: ['profiles', type, params],
    queryFn: () => fetchProfiles(type, params),
    ...options,
  });
};

export const useFeaturedProfiles = (type: RoleType, options = {}) => {
  return useQuery({
    queryKey: ['profiles', type, 'featured'],
    queryFn: () => fetchFeaturedProfiles(type),
    ...options,
  });
};

export const useProfile = (type: RoleType, id: number, options = {}) => {
  return useQuery({
    queryKey: ['profile', type, id],
    queryFn: () => fetchProfile(type, id),
    ...options,
  });
};

// React Query hook for my profile
export const useMyProfile = (options = {}) => {
  return useQuery({
    queryKey: ['myProfile'],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/users/me/profile`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      return await response.json();
    },
    ...options,
  });
};