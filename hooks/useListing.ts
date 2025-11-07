import useListingStore from './state/useListingStore';

/**
 * Custom hook that provides access to the listing store state and actions
 * This is a React-friendly wrapper around the Zustand store
 */
export const useListing = () => {
  return useListingStore();
};

// Re-export the store for direct access if needed
export { default as useListingStore } from './state/useListingStore'; 