import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { onDevice } from './storage';
import type { PlaybackPosition } from './walkthrough/playback';
import type { Walkthrough } from './walkthrough/walkthrough';

/**
 * A Walkthrough to resume. All of it is kept, not only the cube, so that a later change
 * to the Algorithms cannot alter a solve that is half done on the user's cube.
 */
export type SavedWalkthrough = { walkthrough: Walkthrough; position: PlaybackPosition };

type SavedWalkthroughState = {
  saved: SavedWalkthrough | null;
  save: (saved: SavedWalkthrough) => void;
  clear: () => void;
};

export const useSavedWalkthrough = create<SavedWalkthroughState>()(
  persist(
    (set) => ({
      saved: null,
      save: (saved) => set({ saved }),
      clear: () => set({ saved: null }),
    }),
    // Raise the version when the shape of a Walkthrough changes: older ones are dropped.
    { name: 'walkthrough', version: 1, storage: onDevice() },
  ),
);

export type Mark = 'learning' | 'learned';

type MarksState = {
  /** Marks by the name of the Case, such as "OLL 15". */
  marks: Partial<Record<string, Mark>>;
  setMark: (caseName: string, mark: Mark | undefined) => void;
};

export const useMarks = create<MarksState>()(
  persist(
    (set) => ({
      marks: {},
      setMark: (caseName, mark) => set(({ marks }) => ({ marks: { ...marks, [caseName]: mark } })),
    }),
    { name: 'marks', storage: onDevice() },
  ),
);
