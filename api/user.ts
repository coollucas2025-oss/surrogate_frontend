import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/utils/api";

// Define common profile types
export type ProfileUpdateData = {
  firstName?: string;
  lastName?: string;
  about?: string;
  avatar?: string;
  // Parent-specific fields
  surrogacyType?: string;
  surrogateLocation?: string;
  hasFrozenEmbryos?: boolean;
  isFirstSurrogacy?: boolean;
  isAgencyInvolved?: boolean;
  whenPlan?: string;
  journeyType?: string;
  howMuchContact?: string;
  // Surrogate-specific fields
  height?: string;
  weight?: string;
  dateOfBirth?: string;
  travelWillingness?: boolean;
  helpWillingness?: string;
  // Agency-specific fields
  name?: string;
  services?: string[];
  // Common fields for all profile types
  country?: string;
  state?: string;
  phone?: string;
  contactEmail?: string;
  [key: string]: any;
};

export type User = {
  id: number;
  email: string;
  role?: string;
  profileId?: number;
  name?: string;
  firstName?: string;
  lastName?: string;
  about?: string;
  subscription?: any;
  completeness?: number;
  isVerified?: boolean;
  providerId?: String;
  contactEmail?: string;
  [key: string]: any;
};

// Key for current user data
export const USER_QUERY_KEY = "currentUser";

// Fetch current user
export const fetchCurrentUser = async (): Promise<User> => {
  try {
    const response = await api.users.getMe();
    const result = response.data;
    // Handle both formats - direct user object or wrapped in data property
    return result.data || result;
  } catch (error) {
    if ((error as ApiError).status === 401) {
      throw new Error("Unauthorized");
    }
    throw new Error((error as ApiError).message || "Failed to fetch user data");
  }
};

// Update user profile
export const updateUserProfile = async (
  profileData: ProfileUpdateData
): Promise<{ profile: User; message: string }> => {
  try {
    const response = await api.users.updateProfile(profileData);
    return response.data;
  } catch (error) {
    throw new Error((error as ApiError).message || "Failed to update profile");
  }
};

// React Query hook for current user
export const useUser = (options = {}) => {
  return useQuery<User>({
    queryKey: [USER_QUERY_KEY],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false, // Disable refetching when window gains focus
    refetchOnMount: true, // Only refetch on mount if enabled
    retry: (failureCount, error: any) => {
      // Don't retry on 401 Unauthorized
      if (error.message === "Unauthorized") return false;
      return failureCount < 3;
    },
    ...options,
  });
};

// React Query hook for updating user profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newProfileData: ProfileUpdateData) => updateUserProfile(newProfileData),
    onMutate: async (newProfileData: ProfileUpdateData) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: [USER_QUERY_KEY] });

      // Snapshot the previous value
      const previousUser = queryClient.getQueryData<User>([USER_QUERY_KEY]);

      // Optimistically update to the new value
      queryClient.setQueryData<User>([USER_QUERY_KEY], (oldData: User | undefined) => {
        if (!oldData) return oldData;

        // Deep merge the new profile data into the user object
        return {
          ...oldData,
          ...newProfileData, // Update top-level properties
        };
      });

      return { previousUser };
    },
    onError: (err: Error, _newProfileData: ProfileUpdateData, context: any) => {
      // If the mutation fails, use the context to roll back
      if (context?.previousUser) {
        queryClient.setQueryData([USER_QUERY_KEY], context.previousUser);
      }
      toast.error(err.message || "Failed to update profile");
    },
    onSuccess: (data) => {
      // Update the user data with the response from the server
      queryClient.setQueryData<User>([USER_QUERY_KEY], (oldData: User | undefined) => {
        if (!oldData) return oldData;

        // Merge the updated profile data from the response
        return {
          ...oldData,
          ...data.profile, // Update with the server response
        };
      });

      toast.success(data.message || "Profile updated successfully");
    },
    onSettled: () => {
      // Always invalidate the user query after error or success to ensure data consistency
      queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });
    },
  });
};

/**
 * React hook to refresh the current user data
 * Can be used after profile updates or other actions that modify user data
 * @returns A function that when called will refresh user data
 */
export const useRefreshUserData = () => {
  const queryClient = useQueryClient();

  return async (): Promise<User | null> => {
    try {
      // Fetch fresh user data
      const userData = await fetchCurrentUser();

      // Update the cached user data
      queryClient.setQueryData<User>([USER_QUERY_KEY], userData);

      return userData;
    } catch (error) {
      console.error("Failed to refresh user data:", error);
      return null;
    }
  };
};
