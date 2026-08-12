import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  focusMode: boolean;
  toggleFocusMode: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      focusMode: false,
      toggleFocusMode: () => set((state) => ({ focusMode: !state.focusMode })),
    }),
    {
      name: 'educli-ui-storage',
    }
  )
);
