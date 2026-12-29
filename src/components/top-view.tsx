import { useTheme } from 'expo-router';
import { View } from 'react-native';

import { COLOURS, SCHEME } from '@/cube/colours';
import { toStickers, type Cube } from '@/cube/cube';
import { TOP_VIEW } from '@/walkthrough/top-view';

type TopViewProps = {
  cube: Cube;
  /** The stickers to colour in. The others are grey. */
  highlighted: ReadonlySet<number>;
  size: number;
};

/** A flat picture of the top layer, as algorithm sheets draw it. The front is at the bottom. */
export function TopView({ cube, highlighted, size }: TopViewProps) {
  const { colors } = useTheme();
  const colours = toStickers(cube);
  const gap = 2;
  const edge = size * 0.1;
  const cell = (size - 2 * edge) / 3;
  const start = (place: number) => (place === 0 ? 0 : edge + (place - 1) * cell);
  const length = (place: number) => (place === 0 || place === 4 ? edge : cell) - gap;

  return (
    <View
      accessible
      accessibilityLabel="The top of the cube seen from above, front at the bottom"
      style={{ width: size, height: size }}
    >
      {TOP_VIEW.map(({ sticker, column, row }) => (
        <View
          key={sticker}
          style={{
            position: 'absolute',
            left: start(column),
            top: start(row),
            width: length(column),
            height: length(row),
            borderRadius: 3,
            backgroundColor: highlighted.has(sticker)
              ? COLOURS[SCHEME[colours[sticker]]]
              : colors.border,
          }}
        />
      ))}
    </View>
  );
}
