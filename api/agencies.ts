import { apiClient } from "@/utils/api";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { AgencyProfile } from "@/types/profile";

export const endpoints = {
  key: `${process.env.NEXT_PUBLIC_API_URL}/agencies`,
};

// Define response interface
interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  error?: {
    message: string;
    code?: string;
    details?: any;
  };
}

// Define agencies response interface
interface AgenciesResponse {
  agencies: AgencyProfile[];
  totalPages: number;
}

/**
 * Hook to fetch agencies with filters
 */
export function useGetAgencies(filters = "") {
  return useQuery({
    queryKey: ["agencies", filters],
    queryFn: async () => {
      try {
        const url = filters ? `${endpoints.key}?${filters}` : endpoints.key;
        const response = await apiClient.get(url);
        return response.data;
      } catch (error) {
        console.error("Error fetching agencies:", error);
        return { agencies: [], totalPages: 0 };
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook for infinite scrolling of agencies with filters
 */
export function useInfiniteAgencies(baseFilters = "") {
  return useInfiniteQuery({
    queryKey: ["infiniteAgencies", baseFilters],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        // Construct the URL with the page parameter and any filters
        const separator = baseFilters ? '&' : '?';
        const url = baseFilters
          ? `${endpoints.key}?${baseFilters}${separator}page=${pageParam}`
          : `${endpoints.key}?page=${pageParam}`;

        const response = await apiClient.get(url);
        return response.data;
      } catch (error) {
        console.error("Error fetching agencies for infinite scroll:", error);
        return {
          data: { agencies: [] },
          meta: {
            page: pageParam,
            totalPages: 0,
            hasNextPage: false
          }
        };
      }
    },
    getNextPageParam: (lastPage: ApiResponse<AgenciesResponse>) => {
      if (!lastPage.meta) return undefined;
      return lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch featured agencies
 */
export function useGetFeaturedAgencies() {
  const url = `${endpoints.key}/featured`;

  return useQuery({
    queryKey: ["agencies", "featured"],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url);
        return response.data?.data?.agencies || [];
      } catch (error) {
        // console.error("Error fetching featured agencies:", error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch a single agency by ID
 */
export function useGetAgency(id: string | number) {
  const url = `${endpoints.key}/${id}`;

  return useQuery({
    queryKey: ["agency", id],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url);
        return response.data?.data || {};
      } catch (error) {
        console.error(`Error fetching agency ${id}:`, error);
        return {} as AgencyProfile;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!id, // Only run the query if an ID is provided
  });
}

/**
 * Hook to fetch surrogate members of an agency
 */
export function useGetSurrogateMembers(id: string | number) {
  const url = `${endpoints.key}/${id}/surrogates`;

  return useQuery({
    queryKey: ["surrogateMembersOfAgency", id],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url);
        return response.data?.data || [];
      } catch (error) {
        console.error(`Error fetching surrogate members for agency ${id}:`, error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!id, // Only run the query if an ID is provided
  });
}

/**
 * Hook to fetch parent members of an agency
 */
export function useGetParentMembers(id: string | number) {
  const url = `${endpoints.key}/${id}/parents`;

  return useQuery({
    queryKey: ["parentMembersOfAgency", id],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url);
        return response.data?.data || [];
      } catch (error) {
        console.error(`Error fetching parent members for agency ${id}:`, error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!id, // Only run the query if an ID is provided
  });
}

/**
 * Hook to fetch my agency members
 */
export function useGetMyAgencyMembers() {
  const url = `${endpoints.key}/me/members`;

  return useQuery({
    queryKey: ["myAgencyMembers"],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url);
        return response.data?.data?.agencies || [];
      } catch (error) {
        console.error("Error fetching my agency members:", error);
        return [];
      }
    },
    staleTime: 1000 * 30, // Reduce to 30 seconds (was 5 minutes) for quicker refresh
  });
}

/**
 * Hook to fetch my parent members
 */
export function useGetMyParentMembers() {
  const url = `${endpoints.key}/me/parents`;

  return useQuery({
    queryKey: ["myParentMembers"],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url);
        return response.data?.data || [];
      } catch (error) {
        console.error(`Error fetching parent members:`, error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch my surrogate members
 */
export function useGetMySurrogateMembers() {
  const url = `${endpoints.key}/me/surrogates`;

  return useQuery({
    queryKey: ["mySurrogateMembers"],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url);
        return response.data?.data || [];
      } catch (error) {
        console.error(`Error fetching surrogate members:`, error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
