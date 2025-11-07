import { create } from "zustand";

interface StepState {
  listingStep: number;
  setListingStep: (payload: number) => void;
}

const useStep = create<StepState>((set) => ({
  listingStep: 0,
  setListingStep: (payload) => set(() => ({ listingStep: payload })),
}));

export default useStep;
