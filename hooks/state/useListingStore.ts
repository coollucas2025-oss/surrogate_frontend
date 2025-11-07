import { create } from 'zustand';

type ListingType = 'PARENT' | 'SURROGATE';

interface ListingState {
  // Basic information
  id?: string;
  firstName: string;
  lastName: string;
  memberType: ListingType | null;
  country: string;
  state: string;
  profilePhoto?: string;

  // Parent specific fields
  surrogacyType?: string;
  surrogateLocation?: string;

  // Surrogate specific fields
  helpWillingness?: string;
  intendedParentsLocation?: string;
  dateOfBirth?: string;
  height?: string;
  weight?: string;

  // Common fields
  whenPlan?: string;
  isFirstSurrogacy?: boolean;
  hasFrozenEmbryos?: boolean;
  relationshipStatus?: string;
  hasChildren?: boolean;
  travelWillingness?: boolean;
  about?: string;

  // Actions
  setId: (id: string) => void;

  setBasicInfo: (data: {
    firstName: string;
    lastName: string;
    memberType: ListingType;
    country: string;
    state: string;
  }) => void;

  setParentDetails: (data: {
    surrogacyType: string;
    surrogateLocation: string;
    whenPlan: string;
    isFirstSurrogacy: boolean;
    hasFrozenEmbryos: boolean;
    relationshipStatus: string;
    hasChildren: boolean;
    travelWillingness: boolean;
  }) => void;

  setSurrogateDetails: (data: {
    surrogacyType: string;
    intendedParentsLocation: string;
    whenPlan: string;
    dateOfBirth: string;
    height: string;
    weight: string;
    helpWillingness: string;
    isFirstSurrogacy: boolean;
    relationshipStatus: string;
    hasChildren: boolean;
    travelWillingness: boolean;
  }) => void;

  setAbout: (about: string) => void;

  setProfilePhoto: (profilePhoto: string) => void;

  reset: () => void;
}

const useListingStore = create<ListingState>((set) => ({
  // Initial state
  id: '',
  firstName: '',
  lastName: '',
  memberType: null,
  country: '',
  state: '',
  profilePhoto: undefined,

  // Actions
  setId: (id) => set({ id }),
  setBasicInfo: (data) => set({
    firstName: data.firstName,
    lastName: data.lastName,
    memberType: data.memberType,
    country: data.country,
    state: data.state,
  }),

  setParentDetails: (data) => set({
    surrogacyType: data.surrogacyType,
    surrogateLocation: data.surrogateLocation,
    whenPlan: data.whenPlan,
    isFirstSurrogacy: data.isFirstSurrogacy,
    hasFrozenEmbryos: data.hasFrozenEmbryos,
    relationshipStatus: data.relationshipStatus,
    hasChildren: data.hasChildren,
    travelWillingness: data.travelWillingness,
  }),

  setSurrogateDetails: (data) => set({
    surrogacyType: data.surrogacyType,
    intendedParentsLocation: data.intendedParentsLocation,
    whenPlan: data.whenPlan,
    dateOfBirth: data.dateOfBirth,
    height: data.height,
    weight: data.weight,
    helpWillingness: data.helpWillingness,
    isFirstSurrogacy: data.isFirstSurrogacy,
    relationshipStatus: data.relationshipStatus,
    hasChildren: data.hasChildren,
    travelWillingness: data.travelWillingness,
  }),

  setAbout: (about) => set({ about }),

  setProfilePhoto: (profilePhoto) => set({ profilePhoto }),

  reset: () => set({
    firstName: '',
    lastName: '',
    memberType: null,
    country: '',
    state: '',
    surrogacyType: undefined,
    surrogateLocation: undefined,
    intendedParentsLocation: undefined,
    whenPlan: undefined,
    dateOfBirth: undefined,
    height: undefined,
    weight: undefined,
    helpWillingness: undefined,
    isFirstSurrogacy: undefined,
    hasFrozenEmbryos: undefined,
    relationshipStatus: undefined,
    hasChildren: undefined,
    travelWillingness: undefined,
    about: undefined,
    profilePhoto: undefined,
  }),
}));

export default useListingStore;