import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { onDevice } from './storage';

type SettingsState = {
  /** Solve OLL and PLL as two easier Cases each. */
  twoLook: boolean;
  setTwoLook: (twoLook: boolean) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      twoLook: false,
      setTwoLook: (twoLook) => set({ twoLook }),
    }),
    { name: 'settings', storage: onDevice() },
  ),
);
