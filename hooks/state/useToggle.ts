import { create } from "zustand";

interface ToggleState {
  isModalOpen: boolean;
  isDashboardSidebarOpen: boolean;
  toggleModal: (payload: boolean) => void;
  toggleDashboardSidebar: () => void;
}

const useToggle = create<ToggleState>((set) => ({
  isModalOpen: false,
  isDashboardSidebarOpen: false,

  toggleModal: (payload) => set(() => ({ isModalOpen: payload })),
  toggleDashboardSidebar: () =>
    set(({ isDashboardSidebarOpen }) => ({
      isDashboardSidebarOpen: !isDashboardSidebarOpen,
    })),
}));

export default useToggle;
