# sub-20

Offline Expo app for iOS and Android that scans a physical 3×3 cube and trains you in CFOP, Roux and ZZ. See `CONTEXT.md` for the design.

Requires [Bun](https://bun.sh), plus Xcode for iOS and Android Studio for Android. The app uses native camera and 3D libraries, so it needs a development build and does not run in Expo Go.

```sh
bun install
bun run ios        # build and launch on a simulator (add --device for a phone)
bun run android    # build and launch on an emulator or phone
bun start          # start the dev server for an already installed build
```

Checks: `bun run typecheck` and `bun run lint`.
