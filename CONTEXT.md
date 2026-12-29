# sub-20: project context

sub-20 is an offline Expo / React Native app that scans a physical 3×3 cube and trains the user to recognise Cases and apply CFOP, Roux or ZZ Algorithms on that same cube. The user can already solve a cube and may want to compete. The owner is the first user; a public, subscription-funded release is intended later.

**The deciding principle: recognition over brevity.** A longer solution made of Steps a person can recognise beats a shorter one they can't learn from. Minimise moves only within a Step.

Read alongside this file:
- `GLOSSARY.md`: canonical terms. Use them in code, UI copy and docs. Capitalised words here are defined there.
- `docs/adr/`: why hard-to-reverse choices were made. Read before changing the solver or replacing a core library.

## Status

As of 2026-12-29: build step 1 is done, apart from timing the solver on a phone and the owner's review of the Case lists. Step 2, the complete CFOP flow, is built: Scan, Net, Choose, Walkthrough, settings and saved progress all work in the app.
- `src/cube`: cube model, Moves, notation, Solvable check, colours and Hold.
- `src/solver`: `solveCFOP` in `cfop.ts`, with Two-look as an option. The Cases for F2L (41), OLL (57) and PLL (21) are in `*-cases.ts` and await the owner's review.
- `src/scan`: camera sampling, automatic capture, reading a Scan, and the Net's messages.
- `src/walkthrough`: Steps, Move cues and `Playback`, which holds all playing, Train and Reveal logic without React or 3D.
- `src/settings.ts` and `src/progress.ts`: settings, the Walkthrough to resume, and marks per Case. `src/storage.ts` keeps each as a small file on the device.
- `src/app` and `src/components`: the screens. The prototypes are kept on the `prototype/3d-cube` branch.

Step 3, the Case Library, is built and the owner is happy that its Cases work: `src/library` prepares each Case, with a picture, 3D demo, Setup and mark.

Unconfirmed assumptions, to check with the owner when they become relevant:
- Restart returns to the first Move of the same Walkthrough.
- The app is English only.
- F2L Algorithms are always done in the front-right Slot, so the solver rotates the cube (`y`) for the other Slots. Rotations count as Moves when choosing the pair order.
- An F2L Algorithm is shown exactly as listed, even when a setup U turn runs into its own first U turn.
- Two-look is one setting covering both OLL and PLL. Its PLL uses T and Y for the corners, then Ua, Ub, H and Z for the edges.
- ZZ F2L is its own Step type, because it avoids F and B turns, and does not reuse the CFOP F2L table directly.

## User flow

Four tabs at the bottom: **Home** (resume, scan, Cases being learned), **Cube** (steps 1 to 4 below, opening on the scanner), **Library** (the Case Library) and **Profile** (Cases learned, settings). The Walkthrough and Case demos cover the tab bar, because the 3D cube and its controls need the room.

1. **Scan**
   - Live video, one face at a time, in any order and any way up. The centre says which face it is; of the 4,096 ways the six could be turned, the app keeps the one that makes a real cube. Nearly solved cubes can fit more than one, so the Net then asks for a closer check. This replaced a fixed guided order, which was easy to get wrong.
   - Capture fires automatically once the reading is stable, with a manual shutter as fallback.
   - Six colour marks show which faces are done, with a tick on each. Showing a finished face again says so.
   - Stickers are matched to the six scanned centres, nine to each. The centres are then named together as the six standard colours, whose layout is fixed: white opposite yellow, green opposite blue, red opposite orange.
   - Read each centre round its rim, because the white one often has a logo. Lock exposure and white balance after the first face.
   - The camera can be skipped in favour of entering colours in the Net. Simulators rely on this path.
2. **Net**: always shown after a Scan, in the standard colours and never the measured ones, for tap-to-fix and confirmation. A misread can still produce a different Solvable cube, so passing validation does not replace confirmation.
3. **Validate**: must pass before any solver runs (see below).
4. **Choose**: CFOP, Roux, ZZ or Quick Solve.
5. **Walkthrough**: opens with the Hold, then runs through Phases and Steps.

Also in v1: the Case Library, with a 3D demo and Setup for each Case.

## Validation

A pure TypeScript function takes the 54 stickers and returns either Solvable or the specific problem. In order:
1. Nine stickers of each colour.
2. All 12 edges and 8 corners are real pieces, each appearing once.
3. Corner twist sums to 0 mod 3.
4. Edge flip sums to 0 mod 2.
5. Corner and edge permutation parity match.

On failure, return to the Net with a plain explanation, highlighting suspect stickers where they can be identified. Checks 3–5 reveal the type of fault but usually not the piece, so the message also covers fixing a physically twisted or flipped piece.

## Solving

| Method | Phases |
|---|---|
| CFOP | Cross → F2L (41 Cases) → OLL (57) → PLL (21) |
| Roux | First Block → Second Block → CMLL (42) → LSE |
| ZZ | EOLine → F2L → OCLL (7, a subset of OLL) → PLL (21) |

- **Lookup** for memorised Cases: CFOP F2L, OLL, PLL, CMLL. **Search** for intuitive Steps: Cross, EOLine, Roux blocks, LSE.
- Each CFOP F2L pair is one Step: any setup moves, then the recognised Case. Choose the pair order with the fewest total moves.
- Last layer defaults to full OLL/PLL; Two-look is a setting.
- The starting colour is fixed: white on the bottom, yellow on top by default, changeable in settings. Green faces the user, or white when green is on the top or bottom. The Net is shown in the same Hold as the Walkthrough, so the cube is not flipped between them.
- The 3D cube always matches the physical cube, so whole-cube rotations are explicit Moves.
- Quick Solve is one flat move list with no Phases. Describe it as short, never "optimal".

Algorithm tables hold one widely used Algorithm per Case. Tests must prove that every Algorithm solves its Case, and the owner reviews the list. Data and libraries need licences that permit commercial use.

## Walkthrough

- **Train mode** pauses on each Case with its key stickers highlighted; the user recalls it, then taps to reveal the name and Algorithm. OLL and PLL Cases also show a flat picture of the top layer, because the 3D view hides the back and left stickers. **Watch mode** plays through.
- Each Step shows what to look for, the goal, and the Moves in notation with a plain-English cue ("R: right side up").
- Controls: Back, Play/Pause, Next, phase tabs, 0.5×–2× speed. At 1× a quarter turn takes about 0.6 s with a 0.4 s pause between Moves; the owner found 0.35 s with no pause too fast to follow. Back and Next go one Move at a time. Jumping by phase tab warns that the physical cube won't match unless the skipped Moves are done.
- The 3D cube spins freely and stays where it is left; a Refocus button returns it to the Hold.
- A lost user restarts or starts a new Scan. The owner rejected a mid-Walkthrough "I'm lost" rescan.

## Tech

Expo development build (not Expo Go), TypeScript (`.tsx` for components, never `.jsx`), `zustand`. Bun is the package manager; add packages with `bunx expo install`. `ios/` and `android/` are generated and git-ignored: configure native behaviour in `app.json`. iOS ships first and is tested on the owner's iPhone; keep the code cross-platform for Android. All sampling and solving runs on the device.

- **Camera**: `react-native-vision-camera` v5. Frame processors are now `useFrameOutput`, which needs `react-native-worklets`. Tutorials for v4 and earlier use the old API. Release every frame with `frame.dispose()` or the pipeline stalls.
- **Colour**: our own TypeScript RGB → HSV / CIELAB helper. Red versus orange in warm light is the main risk.
- **3D**: `expo-gl`, `three`, `@react-three/fiber`. The prototype ran smoothly in a Release build on the owner's iPhone. `expo-gl` queues frames without limit, so wait for each one (`gl.getError()`) or a slow phone falls behind unseen. The iOS simulator draws on the CPU at about 3 fps, so never judge speed there.
- **Solver**: our own (ADR 0001). `cube-solver` is for tests only; it accepts a scramble, not a cube state, and its Cross is sometimes one Move longer than the shortest.
- **Quick Solve**: `cubejs` is the first candidate, not yet evaluated.
- **Notation**: `cubing/alg` for parsing and inverting. Its solver and 3D viewer are not used.
- **Performance**: Hermes has no JIT, so measure solver speed on a phone; Node timings are misleading.
- **Day-to-day testing**: a debug build on the owner's iPhone with the dev server (`bun start`), so edits appear without a rebuild. The owner does not want Release builds in the normal loop. For closer-to-real speed use `bunx expo start --dev-client --no-dev --minify`.

Stored on the device: settings, the current Walkthrough (to resume), and a learning / learned mark per Case. The Walkthrough is saved after every Move, cleared when solved, and replaced when another one starts. Marks are set in the Walkthrough once a Case is revealed.

## Build order

1. Two throwaway iPhone prototypes, scanning and 3D. Alongside: cube model, validator, CFOP solver.
2. The complete CFOP flow
3. Case Library
4. Roux
5. ZZ and Quick Solve
6. iOS release, then Android tuning and release

## Out of scope for v1

Cubes with non-standard colours, accounts, subscriptions, timer, solve history, drills and spaced repetition, finger tricks, alternative Algorithms, ZBLL, colour neutrality, picture cubes, and free-form scanning (reading the cube while it moves, with no need to hold each face still). Free-form scanning is the owner's preferred long-term experience.
