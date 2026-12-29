import { create } from 'zustand';

import { EMPTY_NET, type Net } from './scan/net';
import type { Cube } from './cube/cube';

type SessionState = {
  net: Net;
  /** True when more than one real cube fits the Scan, so the Net needs a closer look. */
  ambiguous: boolean;
  /** The confirmed cube that the Walkthrough solves. */
  cube: Cube | null;
  setNet: (net: Net, ambiguous?: boolean) => void;
  clearNet: () => void;
  confirmCube: (cube: Cube) => void;
};

export const useSession = create<SessionState>((set) => ({
  net: EMPTY_NET,
  ambiguous: false,
  cube: null,
  setNet: (net, ambiguous = false) => set({ net, ambiguous }),
  clearNet: () => set({ net: EMPTY_NET, ambiguous: false }),
  confirmCube: (cube) => set({ cube }),
}));
