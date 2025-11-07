import { useQuery } from '@tanstack/react-query';
import { useMemo } from "react";
import { apiClient } from "@/utils/api";

export function useGetGallery(userId) {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/gallery`;

  const { data, isLoading, error, isRefetching } = useQuery({
    queryKey: ['gallery', userId],
    queryFn: async () => {
      const response = await apiClient.get(url);
      return response.data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    enabled: !!userId
  });

  const memoizedValue = useMemo(
    () => ({
      gallery: data || [],
      galleryLoading: isLoading,
      galleryError: error,
      galleryValidating: isRefetching,
      galleryEmpty: !isLoading && !data?.length,
    }),
    [data, error, isLoading, isRefetching]
  );

  return memoizedValue;
}

export function useGetFeaturedParents() {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/users/featured`;

  const { data, isLoading, error, isRefetching } = useQuery({
    queryKey: ['featuredUserParents'],
    queryFn: async () => {
      const response = await apiClient.get(url);
      return response.data || {};
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const memoizedValue = useMemo(
    () => ({
      parents: data?.parents || [],
      parentsLoading: isLoading,
      parentsError: error,
      parentsValidating: isRefetching,
      parentsEmpty: !isLoading && !data?.parents?.length,
    }),
    [data, error, isLoading, isRefetching]
  );

  return memoizedValue;
}

export function useGetParent(id) {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`;

  const { data, isLoading, error, isRefetching } = useQuery({
    queryKey: ['userProfile', id],
    queryFn: async () => {
      const response = await apiClient.get(url);
      return response.data || {};
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    enabled: !!id
  });

  const memoizedValue = useMemo(
    () => ({
      profile: data || {},
      profileLoading: isLoading,
      profileError: error,
      profileValidating: isRefetching,
      profileEmpty: !isLoading && !data,
    }),
    [data, error, isLoading, isRefetching]
  );

  return memoizedValue;
}
