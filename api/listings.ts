"use client";
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { listingSchema, Listing } from '@/schema/listingSchema';
import { ZodError } from 'zod';
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

// Create a new listing with avatar in a single API call
export const createListing = async ({
  formData
}: {
  formData: FormData
}) => {
  try {
    // Client-side validation with Zod
    const listingDataJson = formData.get('listingData') as string;

    if (!listingDataJson) {
      throw new Error("Listing data is missing");
    }

    const listingData = JSON.parse(listingDataJson);

    try {
      // Validate with Zod schema
      listingSchema.parse(listingData);
    } catch (error) {
      if (error instanceof ZodError) {
        // Format Zod error messages
        const errorMessages = error.errors.map(err =>
          `${err.path.join('.')}: ${err.message}`
        ).join(', ');
        throw new Error(`Validation failed: ${errorMessages}`);
      }
      throw error;
    }

    // Determine endpoint based on member type
    const type = listingData.memberType === "PARENT" ? "parents" : "surrogates";

    // Create a new FormData with flattened fields for the backend
    const backendFormData = new FormData();

    // Add the avatar file
    const avatarFile = formData.get('avatar') as File;
    if (avatarFile) {
      backendFormData.append('file', avatarFile);
    }

    // Add all listing data as individual form fields
    for (const [key, value] of Object.entries(listingData)) {
      if (value !== undefined && value !== null) {
        backendFormData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
      }
    }

    // Make a single API call with FormData
    const res = await fetch(`${API_URL}/agencies/me/${type}`, {
      method: "POST",
      credentials: 'include',
      body: backendFormData,
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to create listing.");
    }

    return {
      message: result.message || "Listing created successfully!",
      data: result
    };
  } catch (error: any) {
    console.error("Error creating listing:", error);
    throw new Error(error.message || "An unexpected error occurred.");
  }
};

// Delete a listing
export const deleteListing = async ({
  type,
  id,
  agencyId
}: {
  type: string,
  id: string | number,
  agencyId?: string | number
}) => {
  try {
    // If agencyId is not provided, we'll need to fetch it from the current user
    let profileId = agencyId;

    if (!profileId) {
      // Fetch the current user data to get the agency ID if not provided
      const userResponse = await fetch(`${API_URL}/users/me`, {
        method: "GET",
        credentials: 'include',
      });

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error(userData.error?.message || "Failed to get user data.");
      }

      // Handle both response formats - direct or wrapped in data property
      profileId = userData.data?.profileId || userData.profileId;

      if (!profileId) {
        throw new Error("Agency ID not found. Make sure you have a complete profile.");
      }
    }

    // Send the DELETE request to the correct endpoint
    const endpoint = `${API_URL}/agencies/${profileId}/${type}/${id}`;

    const res = await fetch(endpoint, {
      method: "DELETE",
      credentials: 'include',
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await res.json();

    if (!res.ok) {
      // Handle standardized error format
      const errorMessage = result.error?.message ||
        result.message ||
        "Failed to delete listing.";
      throw new Error(errorMessage);
    }

    // Handle standardized success format
    return {
      message: result.data?.message ||
        result.message ||
        "Listing deleted successfully!",
      data: result
    };
  } catch (error: any) {
    console.error("Error deleting listing:", error);
    throw new Error(error.message || "An unexpected error occurred while deleting the listing.");
  }
};

// Update a listing with combined avatar upload
export const updateListing = async ({
  formData,
  id,
  type
}: {
  formData: FormData,
  id: string | number,
  type: "PARENT" | "SURROGATE"
}) => {
  try {
    // Client-side validation with Zod
    const listingDataJson = formData.get('listingData') as string;

    if (!listingDataJson) {
      throw new Error("Listing data is missing");
    }

    const listingData = JSON.parse(listingDataJson);

    try {
      // Validate with relaxed requirements for update
      // We don't use .partial() on the discriminated union directly
      if (type === "PARENT") {
        // For parent listings - only validate the specific fields being updated
        // Skip full validation since it's a partial update
        if (Object.keys(listingData).length > 0) {
          // Just check the data types without enforcing required fields
          const { success } = listingSchema.safeParse({
            ...listingData,
            memberType: 'PARENT'
          });

          if (!success) {
            // We could throw detailed errors, but we're just checking if types match
            throw new Error("Invalid data format for parent listing");
          }
        }
      } else {
        // For surrogate listings - only validate the specific fields being updated
        if (Object.keys(listingData).length > 0) {
          // Just check the data types without enforcing required fields
          const { success, error } = listingSchema.safeParse({
            ...listingData,
            memberType: 'SURROGATE'
          });

          if (!success) {
            throw new Error(error.message || "Invalid data format for surrogate listing");
          }
        }
      }
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map(err =>
          `${err.path.join('.')}: ${err.message}`
        ).join(', ');
        throw new Error(`Validation failed: ${errorMessages}`);
      }
      throw error;
    }

    // Create a new FormData with flattened fields for the backend
    const backendFormData = new FormData();

    // Add the avatar file
    const avatarFile = formData.get('avatar') as File;
    if (avatarFile) {
      backendFormData.append('file', avatarFile);
    }

    // Add all listing data as individual form fields
    for (const [key, value] of Object.entries(listingData)) {
      if (value !== undefined && value !== null) {
        backendFormData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
      }
    }

    // Make a single API call with FormData (includes both JSON data and file)
    const res = await fetch(`${API_URL}/agencies/me/${type.toLowerCase()}/${id}`, {
      method: "PUT",
      credentials: 'include',
      body: backendFormData,
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to update profile.");
    }

    return {
      message: result.message || "Profile updated successfully!",
      data: result
    };
  } catch (error: any) {
    console.error("Error updating listing:", error);
    throw new Error(error.message || "An unexpected error occurred.");
  }
};

// Delete an entire agency
export const deleteAgency = async ({ agencyId }: { agencyId?: string | number } = {}) => {
  try {
    // If agencyId is not provided, get it from the current user
    let profileId = agencyId;

    if (!profileId) {
      // Fetch the current user data to get the agency ID
      const userResponse = await fetch(`${API_URL}/users/me`, {
        method: "GET",
        credentials: 'include',
      });

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        // Handle standardized error format
        const errorMessage = userData.error?.message ||
          userData.message ||
          "Failed to get user data.";
        throw new Error(errorMessage);
      }

      // Handle both response formats - direct or wrapped in data property
      profileId = userData.data?.profileId || userData.profileId;

      if (!profileId) {
        throw new Error("Agency ID not found. Make sure you have a complete profile.");
      }
    }

    // Send the DELETE request to the agency endpoint
    const res = await fetch(`${API_URL}/agencies/${profileId}`, {
      method: "DELETE",
      credentials: 'include',
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await res.json();

    if (!res.ok) {
      // Handle standardized error format
      const errorMessage = result.error?.message ||
        result.message ||
        "Failed to delete agency.";
      throw new Error(errorMessage);
    }

    // Handle standardized success format
    return {
      message: result.data?.message ||
        result.message ||
        "Agency deleted successfully!",
      data: result
    };
  } catch (error: any) {
    console.error("Error deleting agency:", error);
    throw new Error(error.message || "An unexpected error occurred while deleting the agency.");
  }
};

// React Query hooks
export const useCreateListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createListing,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['listing'] });
      queryClient.invalidateQueries({ queryKey: ['agency-members'] });
      queryClient.invalidateQueries({ queryKey: ['myAgencyMembers'] });
      queryClient.invalidateQueries({ queryKey: ['mySurrogateMembers'] });
      queryClient.invalidateQueries({ queryKey: ['myParentMembers'] });
      toast.success(data.message || 'Listing created successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create listing');
    }
  });
};

export const useDeleteListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteListing,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['listing'] });
      queryClient.invalidateQueries({ queryKey: ['agency-members'] });
      queryClient.invalidateQueries({ queryKey: ['myAgencyMembers'] });
      queryClient.invalidateQueries({ queryKey: ['mySurrogateMembers'] });
      queryClient.invalidateQueries({ queryKey: ['myParentMembers'] });
      toast.success(data.message || 'Listing deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete listing');
    }
  });
};

export const useUpdateListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateListing,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['listing'] });
      queryClient.invalidateQueries({ queryKey: ['agency-members'] });
      queryClient.invalidateQueries({ queryKey: ['myAgencyMembers'] });
      queryClient.invalidateQueries({ queryKey: ['mySurrogateMembers'] });
      queryClient.invalidateQueries({ queryKey: ['myParentMembers'] });
      toast.success(data.message || 'Profile updated successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update listing');
    }
  });
};

export const useDeleteAgency = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAgency,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['listing'] });
      queryClient.invalidateQueries({ queryKey: ['agency'] });
      queryClient.invalidateQueries({ queryKey: ['agency-members'] });
      queryClient.invalidateQueries({ queryKey: ['myAgencyMembers'] });
      queryClient.invalidateQueries({ queryKey: ['mySurrogateMembers'] });
      queryClient.invalidateQueries({ queryKey: ['myParentMembers'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success(data.message || 'Agency deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete agency');
    }
  });
};