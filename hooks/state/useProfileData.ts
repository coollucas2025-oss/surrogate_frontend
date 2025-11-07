import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ISelectedItem } from "@/types";

// Define the generic profile data structure 
// This will store form data as it's collected across steps
interface ProfileDataState {
  // Common fields
  role: string | null;

  // Step 1 fields
  firstName?: string;
  lastName?: string;
  name?: string; // for agency
  country?: string | ISelectedItem;
  state?: string | ISelectedItem;

  // Step 2 fields (surrogacy details)
  surrogacyType?: string | ISelectedItem;
  isFirstSurrogacy?: boolean;
  isAgencyInvolved?: boolean;
  hasFrozenEmbryos?: boolean;
  helpWillingness?: string | ISelectedItem;
  surrogateLocation?: string | ISelectedItem;
  intendedParentsLocation?: string | ISelectedItem;
  whenPlan?: string | ISelectedItem;

  // Agency specific fields
  group?: ISelectedItem;
  services?: ISelectedItem[];
  matching?: ISelectedItem;
  journey?: ISelectedItem;
  membership?: ISelectedItem[];

  // Step 3 fields (personal details)
  relationshipStatus?: string;
  dateOfBirth?: string;
  hasChildren?: boolean;
  height?: string | number;
  weight?: string | number;
  travelWillingness?: boolean;
  avatar?: string;

  // Functions
  setField: <K extends keyof ProfileDataState>(key: K, value: ProfileDataState[K]) => void;
  setFields: (data: Partial<ProfileDataState>) => void;
  reset: () => void;
  getProfilePayload: () => Record<string, any>;
}

// Create the store with persistence
const useProfileData = create<ProfileDataState>()(
  persist(
    (set, get) => ({
      role: null,

      setField: (key, value) => set((state) => ({ [key]: value })),

      setFields: (data) => set((state) => ({ ...data })),

      reset: () => set((state) => ({
        role: state.role,
        firstName: undefined,
        lastName: undefined,
        name: undefined,
        country: undefined,
        state: undefined,
        surrogacyType: undefined,
        isFirstSurrogacy: undefined,
        isAgencyInvolved: undefined,
        hasFrozenEmbryos: undefined,
        helpWillingness: undefined,
        surrogateLocation: undefined,
        intendedParentsLocation: undefined,
        whenPlan: undefined,
        group: undefined,
        services: undefined,
        matching: undefined,
        journey: undefined,
        membership: undefined,
        relationshipStatus: undefined,
        dateOfBirth: undefined,
        hasChildren: undefined,
        height: undefined,
        weight: undefined,
        travelWillingness: undefined,
        avatar: undefined,
      })),

      getProfilePayload: () => {
        const state = get();

        const getCountryValue = (field) => {
          if (!field) return undefined;
          return typeof field !== 'string' ? field.value : field;
        };
        const getStateValue = (field) => {
          if (!field) return undefined;
          return typeof field !== 'string' ? field.value : field;
        };
        const getHeightValue = (field) => {
          if (!field) return undefined;
          return typeof field !== 'string' ? field.value : field;
        };
        const getWeightValue = (field) => {
          if (!field) return undefined;
          return typeof field !== 'string' ? field.value : field;
        };
        
        // Extract value safely from objects
        const getValueSafely = (field) => {
          if (!field) return undefined;
          return typeof field === 'object' && field.value !== undefined ? field.value : field;
        };

        const commonFields = {
          firstName: state.firstName,
          lastName: state.lastName,
          country: getCountryValue(state.country),
          state: getStateValue(state.state),
          relationshipStatus: state.relationshipStatus,
          hasChildren: state.hasChildren,
          travelWillingness: state.travelWillingness,
          avatar: state.avatar,
        };

        // Ensure we're using the correct role
        const role = state.role;
        
        switch (role) {
          case 'PARENT':
            return {
              role: 'PARENT',
              ...commonFields,
              surrogacyType: getValueSafely(state.surrogacyType),
              isFirstSurrogacy: state.isFirstSurrogacy,
              isAgencyInvolved: state.isAgencyInvolved,
              hasFrozenEmbryos: state.hasFrozenEmbryos,
              surrogateLocation: getCountryValue(state.surrogateLocation),
            };

          case 'SURROGATE':
            return {
              role: 'SURROGATE',
              ...commonFields,
              intendedParentsLocation: getCountryValue(state.intendedParentsLocation),
              surrogacyType: getValueSafely(state.surrogacyType),
              isFirstSurrogacy: state.isFirstSurrogacy,
              isAgencyInvolved: state.isAgencyInvolved,
              helpWillingness: getValueSafely(state.helpWillingness),
              whenPlan: getValueSafely(state.whenPlan),
              dateOfBirth: state.dateOfBirth || new Date().toISOString().split('T')[0], // Provide default date if missing
              height: getHeightValue(state.height) || '170', // Default height
              weight: getWeightValue(state.weight) || '70', // Default weight
            };

          case 'AGENCY':
            // For AGENCY role, ensure all required fields are present
            return {
              role: 'AGENCY',
              name: state.name || 'Agency Name', // Provide a default name if missing
              country: getCountryValue(state.country),
              state: getStateValue(state.state),
              // Ensure these fields are explicitly set as the expected types
              group: typeof state.group === 'object' ? state.group.value : (state.group || 'BOTH'),
              services: Array.isArray(state.services) ? state.services.map(service => service.value) : ['BILLING'],
              matching: typeof state.matching === 'object' ? Number(state.matching.value) : 1,
              journey: typeof state.journey === 'object' ? Number(state.journey.value) : 12,
              membership: Array.isArray(state.membership) ? state.membership.map(item => item.value) : ['ASRM'],
              avatar: state.avatar,
            };

          default:
            return {};
        }
      }
    }),
    {
      name: 'profile-data',
      partialize: (state) => {
        const { setField, setFields, reset, getProfilePayload, ...rest } = state;
        return rest;
      },
    }
  )
);

export default useProfileData; 