import { useTheme } from 'expo-router';
import { View } from 'react-native';

import { COLOURS, SCHEME } from '@/cube/colours';
import { toStickers, type Cube } from '@/cube/cube';

type CornerViewProps = {
  cube: Cube;
  /** The stickers to colour in. The others are grey. */
  highlighted: ReadonlySet<number>;
  size: number;
};

/**
 * Where each visible face is drawn, in half-widths of the picture: its top-left corner,
 * then the directions its rows and its columns run in. Listed in the order U R F.
 */
const SIDE = 1.05;
const FACES_IN_VIEW = [
  { origin: [1, 0], across: [1, 0.5], down: [-1, 0.5] },
  { origin: [1, 1], across: [1, -0.5], down: [0, SIDE] },
  { origin: [0, 0.5], across: [1, 0.5], down: [0, SIDE] },
] as const;

/** A flat picture of the top, front and right of the cube, for F2L Cases. */
export function CornerView({ cube, highlighted, size }: CornerViewProps) {
  const { colors } = useTheme();
  const colours = toStickers(cube);
  const half = size / 2;
  return (
    <View
      accessible
      accessibilityLabel="The top, front and right of the cube"
      style={{ width: size, height: half * (1 + SIDE) }}
    >
      {FACES_IN_VIEW.map(({ origin, across, down }, face) => (
        <View
          key={face}
          style={{
            position: 'absolute',
            width: half,
            height: half,
            flexDirection: 'row',
            flexWrap: 'wrap',
            transformOrigin: [0, 0, 0],
            transform: [
              {
                matrix: [
                  ...[across[0], across[1], 0, 0],
                  ...[down[0], down[1], 0, 0],
                  ...[0, 0, 1, 0],
                  ...[origin[0] * half, origin[1] * half, 0, 1],
                ],
              },
            ],
          }}
        >
          {colours.slice(face * 9, face * 9 + 9).map((colour, i) => (
            <View key={i} style={{ width: half / 3, height: half / 3, padding: 1 }}>
              <View
                style={{
                  flex: 1,
                  borderRadius: 2,
                  backgroundColor: highlighted.has(face * 9 + i)
                    ? COLOURS[SCHEME[colour]]
                    : colors.border,
                }}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
