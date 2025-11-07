"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

// Fetch user favorites
export const fetchFavorites = async () => {
  const response = await fetch(`${API_URL}/users/me/favorites`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch favorites');
  }

  return await response.json();
};

// Fetch user followers
export const fetchFollowers = async () => {
  const response = await fetch(`${API_URL}/users/me/followers`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch followers');
  }

  return await response.json();
};

// Toggle favorite status
export const toggleFavorite = async (favoritedId: number) => {
  const response = await fetch(`${API_URL}/users/me/favorites`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ favoritedId }),
  });

  if (!response.ok) {
    throw new Error('Failed to toggle favorite');
  }

  return await response.json();
};

// React Query hooks
export const useFavorites = (options = {}) => {
  return useQuery({
    queryKey: ['favorites'],
    queryFn: fetchFavorites,
    ...options,
  });
};

export const useFollowers = (options = {}) => {
  return useQuery({
    queryKey: ['followers'],
    queryFn: fetchFollowers,
    ...options,
  });
};

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ favoritedId }: { favoritedId: number }) => toggleFavorite(favoritedId),
    onMutate: async ({ favoritedId }) => {
      // Cancel any outgoing refetches for all possible related queries
      await queryClient.cancelQueries({ queryKey: ['favorites'] });
      await queryClient.cancelQueries({ queryKey: ['followers'] });
      await queryClient.cancelQueries({ queryKey: ['profiles'] });
      await queryClient.cancelQueries({ queryKey: ['profile'] });
      await queryClient.cancelQueries({ queryKey: ['agencies'] });
      await queryClient.cancelQueries({ queryKey: ['parents'] });
      await queryClient.cancelQueries({ queryKey: ['surrogates'] });
      await queryClient.cancelQueries({ queryKey: ['blockedUsers'] });

      // Snapshot previous values
      const previousFavorites = queryClient.getQueryData(['favorites']);
      const previousFollowers = queryClient.getQueryData(['followers']);

      // Get all possible queries that might need updating
      const profilesData = queryClient.getQueriesData({ queryKey: ['profiles'] });
      const agenciesData = queryClient.getQueriesData({ queryKey: ['agencies'] });
      const parentsData = queryClient.getQueriesData({ queryKey: ['parents'] });
      const surrogatesData = queryClient.getQueriesData({ queryKey: ['surrogates'] });
      const blockedUsersData = queryClient.getQueriesData({ queryKey: ['blockedUsers'] });

      // Update favorites list
      queryClient.setQueryData(['favorites'], (old: any) => {
        if (!old) return old;

        // Check if the user is already in favorites
        const isFavorited = old.some(favorite => favorite.id === favoritedId);

        if (isFavorited) {
          // Remove from favorites
          return old.filter(favorite => favorite.id !== favoritedId);
        } else {
          // We don't have enough data to add a complete profile, so we'll rely on refetch
          return old;
        }
      });

      // Update any profiles list that contains this profile
      const updateProfileInList = (old: any, listKey = 'profiles') => {
        if (!old || !old[listKey]) return old;

        return {
          ...old,
          [listKey]: old[listKey].map((profile: any) =>
            profile.id === favoritedId ? { ...profile, favorite: !profile.favorite } : profile
          )
        };
      };

      // Update all possible profile lists
      profilesData.forEach(([key, data]) => {
        queryClient.setQueryData(key, updateProfileInList(data));
      });

      // Update agencies list
      agenciesData.forEach(([key, data]) => {
        queryClient.setQueryData(key, updateProfileInList(data, 'agencies'));
      });

      // Update parents list
      parentsData.forEach(([key, data]) => {
        queryClient.setQueryData(key, updateProfileInList(data, 'parents'));
      });

      // Update surrogates list
      surrogatesData.forEach(([key, data]) => {
        queryClient.setQueryData(key, updateProfileInList(data, 'surrogates'));
      });

      // Update blocked users list
      blockedUsersData.forEach(([key, data]) => {
        queryClient.setQueryData(key, updateProfileInList(data, 'blockedUsers'));
      });

      // Update single profile if it exists
      queryClient.setQueriesData({ queryKey: ['profile'] }, (old: any) => {
        if (!old?.profile || old.profile.id !== favoritedId) return old;

        return {
          ...old,
          profile: { ...old.profile, favorite: !old.profile.favorite }
        };
      });

      return {
        previousFavorites,
        previousFollowers,
        profilesData,
        agenciesData,
        parentsData,
        surrogatesData,
        blockedUsersData
      };
    },
    onError: (err, _variables, context) => {
      // Revert optimistic updates
      if (context?.previousFavorites) {
        queryClient.setQueryData(['favorites'], context.previousFavorites);
      }
      if (context?.previousFollowers) {
        queryClient.setQueryData(['followers'], context.previousFollowers);
      }

      // Restore original data
      if (context?.profilesData) {
        context.profilesData.forEach(([key, value]) => {
          queryClient.setQueryData(key, value);
        });
      }

      if (context?.agenciesData) {
        context.agenciesData.forEach(([key, value]) => {
          queryClient.setQueryData(key, value);
        });
      }

      if (context?.parentsData) {
        context.parentsData.forEach(([key, value]) => {
          queryClient.setQueryData(key, value);
        });
      }

      if (context?.surrogatesData) {
        context.surrogatesData.forEach(([key, value]) => {
          queryClient.setQueryData(key, value);
        });
      }

      toast.error(err.message || 'Failed to update favorite status');
    },
    onSuccess: (data) => {
      // Show different toast based on whether favorite was added or removed
      if (data.message && data.message.includes('removed')) {
        toast.success('Favorite removed');
      } else {
        toast.success('Favorite added');
      }
    },
    onSettled: () => {
      // Invalidate all queries to ensure data consistency
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: ['followers'] });
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['agencies'] });
      queryClient.invalidateQueries({ queryKey: ['parents'] });
      queryClient.invalidateQueries({ queryKey: ['surrogates'] });
      queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
    },
  });
};
