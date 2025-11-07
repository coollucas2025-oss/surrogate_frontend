import { create } from "zustand";

interface CompletePercentState {
  percent: number;
  setPercent: (val: number) => void;
}

const useCompletePercent = create<CompletePercentState>((set) => ({
  percent: 10,
  setPercent: (val) => set(() => ({ percent: val })),
}));

export default useCompletePercent;