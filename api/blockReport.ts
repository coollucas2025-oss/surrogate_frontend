"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

// Fetch user's blocked users
export const fetchBlockedUsers = async () => {
  const response = await fetch(`${API_URL}/users/me/blocked`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch blocked users');
  }

  return await response.json();
};

// Check if a specific user is blocked
export const checkIfBlocked = async (userId: number) => {
  const response = await fetch(`${API_URL}/users/me/blocked/${userId}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to check block status');
  }

  return await response.json();
};

// Check if a specific user has been reported
export const checkIfReported = async (userId: number) => {
  const response = await fetch(`${API_URL}/users/me/reported/${userId}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to check report status');
  }

  return await response.json();
};

// Toggle block status for a user
export const toggleBlockUser = async (blockUserId: number) => {
  const response = await fetch(`${API_URL}/users/me/blocked/${blockUserId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to toggle block status');
  }

  return await response.json();
};

// Report a user
export const reportUser = async (reportData: {
  reportedId: number;
  issue: string;
  description: string;
  blockUser: boolean;
  reason: string;
}) => {
  const response = await fetch(`${API_URL}/users/report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(reportData),
  });

  if (!response.ok) {
    throw new Error('Failed to report user');
  }

  return await response.json();
};

// React Query hooks
export const useBlockedUsers = (options = {}) => {
  return useQuery({
    queryKey: ['blockedUsers'],
    queryFn: fetchBlockedUsers,
    ...options,
  });
};

export const useCheckIfBlocked = (userId: number, options = {}) => {
  return useQuery({
    queryKey: ['blockStatus', userId],
    queryFn: () => checkIfBlocked(userId),
    ...options,
  });
};

export const useCheckIfReported = (userId: number, options = {}) => {
  return useQuery({
    queryKey: ['reportStatus', userId],
    queryFn: () => checkIfReported(userId),
    ...options,
  });
};

export const useToggleBlockUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ blockUserId }: { blockUserId: number }) => toggleBlockUser(blockUserId),
    onMutate: async ({ blockUserId }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['blockedUsers'] });
      await queryClient.cancelQueries({ queryKey: ['blockStatus', blockUserId] });

      // Snapshot previous values
      const previousBlockedUsers = queryClient.getQueryData(['blockedUsers']);
      const previousBlockStatus = queryClient.getQueryData(['blockStatus', blockUserId]);

      // Optimistically update the block status
      queryClient.setQueryData(['blockStatus', blockUserId], (old: any) => {
        if (!old) return { blocked: true };
        return { ...old, blocked: !old.blocked };
      });

      // No need to modify the blocked users list optimistically
      // since we don't have a complete user object to add to it

      return { previousBlockedUsers, previousBlockStatus };
    },
    onError: (err, _variables, context) => {
      // Revert optimistic updates
      if (context?.previousBlockedUsers) {
        queryClient.setQueryData(['blockedUsers'], context.previousBlockedUsers);
      }
      if (context?.previousBlockStatus) {
        queryClient.setQueryData(
          ['blockStatus', _variables.blockUserId],
          context.previousBlockStatus
        );
      }

      toast.error(err.message || 'Failed to update block status');
    },
    onSuccess: (data) => {
      // Show success toast
      if (data.blocked) {
        toast.success('User blocked successfully');
      } else {
        toast.success('User unblocked successfully');
      }
    },
    onSettled: (_data, _error, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
      queryClient.invalidateQueries({ queryKey: ['blockStatus', variables.blockUserId] });
    },
  });
};

export const useReportUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reportData: {
      reportedId: number;
      issue: string;
      description: string;
      blockUser: boolean;
      reason: string;
    }) => reportUser(reportData),
    onSuccess: (data, variables) => {
      toast.success('User reported successfully');
      // Invalidate report status query to update the UI
      queryClient.invalidateQueries({ queryKey: ['reportStatus', variables.reportedId] });
      // If the user was also blocked as part of the report, invalidate block-related queries
      if (data.blockUser) {
        queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
        queryClient.invalidateQueries({ queryKey: ['blockStatus', variables.reportedId] });
      }
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to report user');
    },
  });
}; 