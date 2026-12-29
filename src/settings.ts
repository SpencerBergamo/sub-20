import { create } from 'zustand';

type SettingsState = {
  /** Solve OLL and PLL as two easier Cases each. */
  twoLook: boolean;
  setTwoLook: (twoLook: boolean) => void;
};

export const useSettings = create<SettingsState>((set) => ({
  twoLook: false,
  setTwoLook: (twoLook) => set({ twoLook }),
}));
