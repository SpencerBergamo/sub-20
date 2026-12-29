import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { ColourName } from './cube/colours';
import { onDevice } from './storage';

type SettingsState = {
  /** Solve OLL and PLL as two easier Cases each. */
  twoLook: boolean;
  setTwoLook: (twoLook: boolean) => void;
  /** The colour of the Cross, which is built on the bottom. */
  startingColour: ColourName;
  setStartingColour: (startingColour: ColourName) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      twoLook: false,
      setTwoLook: (twoLook) => set({ twoLook }),
      startingColour: 'white',
      setStartingColour: (startingColour) => set({ startingColour }),
    }),
    { name: 'settings', storage: onDevice() },
  ),
);
