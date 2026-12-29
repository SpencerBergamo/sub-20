import { useTheme } from 'expo-router';
import { Text, View } from 'react-native';

import type { Move } from '@/cube/moves';
import type { WalkthroughStep } from '@/walkthrough/walkthrough';

type MoveListProps = {
  moves: readonly Move[];
  step: Pick<WalkthroughStep, 'start' | 'end' | 'case'>;
  /** The next Move, counted through the whole Walkthrough. */
  index: number;
  /** Shows a question mark in place of the Algorithm. */
  hideAlgorithm: boolean;
};

/** The Moves of one Step, setup first, with the next one marked. */
export function MoveList({ moves, step, index, hideAlgorithm }: MoveListProps) {
  const { colors } = useTheme();
  const algorithmStart = step.case?.algorithmStart ?? step.end;
  const end = hideAlgorithm ? algorithmStart : step.end;
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        rowGap: 4,
        columnGap: 2,
      }}
    >
      {moves.slice(step.start, end).map((move, i) => {
        const at = step.start + i;
        const isNext = at === index;
        return (
          <View
            key={at}
            style={{
              marginLeft: at === algorithmStart && i > 0 ? 14 : 0,
              paddingHorizontal: 7,
              paddingVertical: 3,
              borderRadius: 8,
              backgroundColor: isNext ? colors.primary : 'transparent',
            }}
          >
            <Text
              style={{
                color: isNext ? '#fff' : colors.text,
                opacity: at < index ? 0.35 : 1,
                fontSize: 22,
                fontWeight: '600',
                fontVariant: ['tabular-nums'],
              }}
            >
              {move}
            </Text>
          </View>
        );
      })}
      {hideAlgorithm && (
        <Text
          style={{
            color: colors.text,
            fontSize: 22,
            fontWeight: '700',
            paddingHorizontal: 10,
            paddingVertical: 3,
          }}
        >
          ?
        </Text>
      )}
    </View>
  );
}
