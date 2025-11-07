import { create } from "zustand";

interface ModalState {
  isDeleteOpen: boolean;
  isCreateListingOpen: boolean;
  isUpdateListingOpen: boolean;
  isReportOpen: boolean;
  isBlockUserOpen: boolean;
  isPremiumUpgradeOpen: boolean;
  isIdVerificationOpen: boolean;
  targetUserId: number | null;

  setDelete: (payload: boolean) => void;
  setCreateListingOpen: (payload: boolean) => void;
  setUpdateListingOpen: (payload: boolean) => void;
  setReportOpen: (payload: boolean, userId?: number) => void;
  setBlockUserOpen: (payload: boolean, userId?: number) => void;
  setPremiumUpgradeOpen: (payload: boolean) => void;
  setIdVerificationOpen: (payload: boolean) => void;
}

const useModal = create<ModalState>((set) => ({
  isDeleteOpen: false,
  isCreateListingOpen: false,
  isUpdateListingOpen: false,
  isReportOpen: false,
  isBlockUserOpen: false,
  isPremiumUpgradeOpen: false,
  isIdVerificationOpen: false,
  targetUserId: null,

  setDelete: (payload) => set(() => ({ isDeleteOpen: payload })),
  setCreateListingOpen: (payload) => set(() => ({ isCreateListingOpen: payload })),
  setUpdateListingOpen: (payload) => set(() => ({ isUpdateListingOpen: payload })),
  setReportOpen: (payload, userId) => set(() => ({ 
    isReportOpen: payload, 
    targetUserId: payload ? userId || null : null 
  })),
  setBlockUserOpen: (payload, userId) => set(() => ({ 
    isBlockUserOpen: payload, 
    targetUserId: payload ? userId || null : null 
  })),
  setPremiumUpgradeOpen: (payload) => set(() => ({ isPremiumUpgradeOpen: payload })),
  setIdVerificationOpen: (payload) => set(() => ({ isIdVerificationOpen: payload })),
}));

export default useModal;
