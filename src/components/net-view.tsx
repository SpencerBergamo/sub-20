import { useTheme } from 'expo-router';
import { Pressable, View } from 'react-native';

import { COLOURS } from '@/cube/colours';
import { stickerOrigins, type Cube } from '@/cube/cube';
import { CENTRE_STICKERS } from '@/cube/stickers';
import type { Net } from '@/scan/net';

/** Where each face sits on the Net, in faces from the left and top, in the order U R F D L B. */
const FACE_PLACES = [
  [1, 0],
  [2, 1],
  [1, 1],
  [1, 2],
  [0, 1],
  [3, 1],
] as const;

type NetViewProps = {
  net: Net;
  /** How to show the cube, as a solved cube in that Hold. */
  hold: Cube;
  width: number;
  /** Stickers to outline as probably wrong. */
  suspects: readonly number[];
  onPressSticker: (sticker: number) => void;
};

export function NetView({ net, hold, width, suspects, onPressSticker }: NetViewProps) {
  const { colors } = useTheme();
  const faceGap = 6;
  const cell = (width - faceGap * 3) / 12;
  return (
    <View style={{ width, height: cell * 9 + faceGap * 2 }}>
      {stickerOrigins(hold).map((sticker, place) => {
        const colour = net[sticker];
        const [column, row] = FACE_PLACES[Math.floor(place / 9)];
        const isCentre = CENTRE_STICKERS.includes(sticker);
        const isSuspect = suspects.includes(sticker);
        return (
          <Pressable
            key={sticker}
            accessibilityRole="button"
            accessibilityLabel={`${colour ?? 'empty'} sticker${isCentre ? ', centre' : ''}${isSuspect ? ', check this' : ''}`}
            disabled={isCentre}
            onPress={() => onPressSticker(sticker)}
            style={{
              position: 'absolute',
              left: (column * 3 + (place % 3)) * cell + column * faceGap,
              top: (row * 3 + Math.floor((place % 9) / 3)) * cell + row * faceGap,
              width: cell - 2,
              height: cell - 2,
              borderRadius: 5,
              borderCurve: 'continuous',
              backgroundColor: colour ? COLOURS[colour] : colors.card,
              borderWidth: isSuspect ? 4 : 1,
              borderColor: isSuspect ? '#ff2bd1' : '#0004',
              borderStyle: colour ? 'solid' : 'dashed',
            }}
          />
        );
      })}
    </View>
  );
}
