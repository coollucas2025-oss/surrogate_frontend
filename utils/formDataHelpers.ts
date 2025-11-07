"use client";

import { useListingStore } from "@/hooks/useListing";

/**
 * Prepares FormData for listing creation or update with avatar
 * @param avatarFile - File object for the avatar image (can be null for updates without new image)
 * @param customData - Optional additional data to include
 * @returns FormData object ready for API submission
 */
export const prepareListingFormData = (
  avatarFile: File | null,
  customData?: Record<string, any>
) => {
  const listingStore = useListingStore.getState();

  // Create a new FormData instance
  const formData = new FormData();

  // Add the avatar file if provided
  if (avatarFile) {
    formData.append("avatar", avatarFile);
  }

  // Create listing data object from store
  const listingData = {
    firstName: listingStore.firstName,
    lastName: listingStore.lastName,
    memberType: listingStore.memberType,
    country: listingStore.country,
    state: listingStore.state,
    whenPlan: listingStore.whenPlan,
    isFirstSurrogacy: listingStore.isFirstSurrogacy,
    surrogacyType: listingStore.surrogacyType,
    travelWillingness: listingStore.travelWillingness,
    relationshipStatus: listingStore.relationshipStatus,
    hasChildren: listingStore.hasChildren,
    about: listingStore.about,
    // Merge any custom data provided
    ...customData
  };

  // Add type-specific fields
  if (listingStore.memberType === "PARENT") {
    Object.assign(listingData, {
      surrogateLocation: listingStore.surrogateLocation,
      hasFrozenEmbryos: listingStore.hasFrozenEmbryos,
    });
  } else {
    Object.assign(listingData, {
      intendedParentsLocation: listingStore.intendedParentsLocation,
      dateOfBirth: listingStore.dateOfBirth,
      height: listingStore.height,
      weight: listingStore.weight,
      helpWillingness: listingStore.helpWillingness,
    });
  }

  // Add the listing data as a JSON string
  formData.append("listingData", JSON.stringify(listingData));

  return formData;
};

/**
 * Helper function to prepare FormData for updating a listing
 * @param id - The ID of the listing to update
 * @param avatarFile - Optional new avatar file
 * @param updatedFields - Specific fields to update
 * @returns An object with formData, id, and type for the updateListing function
 */
export const prepareListingUpdateData = (
  id: string | number,
  avatarFile?: File | null,
  updatedFields?: Record<string, any>
) => {
  const formData = new FormData();
  const listingStore = useListingStore.getState();

  // Add avatar if provided
  if (avatarFile) {
    formData.append("avatar", avatarFile);
  }

  // Create a data object with only the fields being updated
  const updateData = {
    memberType: listingStore.memberType, // Always include member type for validation
    ...updatedFields
  };

  // Add the listing data as a JSON string
  formData.append("listingData", JSON.stringify(updateData));

  // Determine the type based on member type
  const type = listingStore.memberType === "PARENT" ? "parents" : "surrogates";

  return {
    formData,
    id,
    type
  };
}; 