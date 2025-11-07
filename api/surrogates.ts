import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { apiClient } from "@/utils/api";

export const endpoints = {
  key: "/surrogates"
};

/**
 * Define response interface for API responses
 */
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

/**
 * Define surrogates response interface
 */
interface SurrogatesResponse {
  surrogates: any[];
}

/**
 * React Query hook for infinite scrolling of surrogates with filters
 */
export function useInfiniteSurrogates(baseFilters = "") {
  return useInfiniteQuery({
    queryKey: ["infiniteSurrogates", baseFilters],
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
        console.error("Error fetching surrogates for infinite scroll:", error);

        return {
          data: {
            surrogates: []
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
    getNextPageParam: (lastPage: ApiResponse<SurrogatesResponse>) => {
      if (!lastPage.meta) return undefined;
      return lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60, // 1 minute
  });
}

/**
 * React Query hook to fetch featured surrogates
 */
export function useFeaturedSurrogates() {
  return useQuery({
    queryKey: ["surrogates", "featured"],
    queryFn: async () => {
      try {
        const url = `${endpoints.key}/featured`;
        const response = await apiClient.get(url);
        return response.data?.data?.surrogates || [];
      } catch (error) {
        // console.error("Error fetching featured surrogates:", error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * React Query hook to fetch a single surrogate profile
 */
export function useSurrogate(id) {
  return useQuery({
    queryKey: ["surrogate", id],
    queryFn: async () => {
      try {
        const url = `${endpoints.key}/${id}`;
        const response = await apiClient.get(url);
        return response.data;
      } catch (error) {
        console.error(`Error fetching surrogate ${id}:`, error);
        return { data: {} };
      }
    },
    staleTime: 1000 * 60, // 1 minute
    enabled: !!id, // Only run the query if an ID is provided
  });
}
