import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from "@/utils/api";

// Define a consistent response type
export interface ParentsResponse {
  data: {
    parents: any[];
  };
  meta: {
    totalPages: number;
    totalItems: number;
    page: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export const endpoints = {
  key: `${process.env.NEXT_PUBLIC_API_URL}/parents`,
  favorites: "/favorites",
  followers: "/followers",
};

/**
 * Hook for infinite scrolling of parents with filters
 */
export function useInfiniteParents(baseFilters = "") {
  return useInfiniteQuery({
    queryKey: ["infiniteParents", baseFilters],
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
        console.error("Error fetching parents for infinite scroll:", error);

        return {
          data: {
            parents: []
          },
          meta: {
            page: pageParam,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false
          }
        };
      }
    },
    getNextPageParam: (lastPage: ParentsResponse) => {
      if (!lastPage.meta) return undefined;
      return lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60, // 1 minute
    // Fix: Prevent showing stale data first
    refetchOnMount: true, // Always refetch on mount to get fresh data
    refetchOnWindowFocus: false, // Prevent unnecessary refetches on window focus
    placeholderData: undefined, // Don't show stale data while loading
    // Fix: Ensure fresh data for initial load
    refetchOnReconnect: true, // Refetch when reconnecting to network
  });
}

export function useGetFeaturedParents() {
  return useQuery({
    queryKey: ["parents", "featured"],
    queryFn: async () => {
      try {
        const url = `${endpoints.key}/featured`;
        const response = await apiClient.get(url);
        return response.data?.data?.parents || [];
      } catch (error) {
        console.error("Error fetching featured parents:", error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useGetParent(id) {
  return useQuery({
    queryKey: ["parents", id],
    queryFn: async () => {
      try {
        const url = `${endpoints.key}/${id}`;
        const response = await apiClient.get(url);
        return response.data?.data || {};
      } catch (error) {
        if (error.response.status === 404) {
          return {
            message: "PROFILE_NOT_FOUND"
          };
        } else if (error.response.status === 403 && error.data.error.code === "PROFILE_HIDDEN") {
          return {
            message: "PROFILE_HIDDEN"
          }
        }
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
