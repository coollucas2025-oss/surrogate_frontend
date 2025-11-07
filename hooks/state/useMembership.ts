import { create } from "zustand";
import moment from "moment";

interface MembershipState {
  subscription: any;
  remainingDays: number;
  totalDays: number;
  progress: number;
  endDate: any;
  isPremium: boolean;
  isVerified: boolean;

  setSubscription: (payload: any) => void;
  updateProgress: () => void;
}

const useMembership = create<MembershipState>((set, get) => ({
  subscription: null,
  remainingDays: 0,
  totalDays: 0,
  progress: 100,
  endDate: null,
  isPremium: false,
  isVerified: false,

  setSubscription: (payload) => {
    set(() => ({ subscription: payload }));
    get().updateProgress();
  },

  updateProgress: () => {
    const { subscription } = get();
    if (subscription?.status === "ACTIVE" &&
      (subscription?.level === "PREMIUM" || subscription?.level === "ELITE") &&
      subscription?.startDate &&
      subscription?.endDate
    ) {
      const startDate = moment(subscription.startDate);
      const endDate = moment(subscription.endDate);
      const duration = endDate.diff(startDate, "days");

      const currentDate = moment();
      const daysPassed = currentDate.diff(startDate, "days");
      const remaining = Math.max(0, duration - daysPassed);
      const progressPercentage = Math.max(0, 100 - (daysPassed / duration) * 100);

      if (progressPercentage > 0) {
        set(() => ({ isPremium: true }));
      }

      set({
        totalDays: duration,
        remainingDays: remaining,
        progress: progressPercentage,
        endDate: endDate,
      });
    }

    if (subscription?.isVerified) {
      set(() => ({ isVerified: true }));
    }
  },
}));

export default useMembership;
