import { Text, View } from 'react-native';

import { COLOURS, type ColourName } from '@/cube/colours';

/** The six side colours, ticked once their side is scanned. */
export function ColourMarks({ done }: { done: readonly ColourName[] }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
      {(Object.keys(COLOURS) as ColourName[]).map((name) => {
        const isDone = done.includes(name);
        return (
          <View
            key={name}
            accessible
            accessibilityLabel={`${name} side, ${isDone ? 'scanned' : 'not scanned'}`}
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: '#0003',
              backgroundColor: COLOURS[name],
              opacity: isDone ? 0.5 : 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isDone && <Text style={{ color: '#000', fontSize: 24, fontWeight: '900' }}>✓</Text>}
          </View>
        );
      })}
    </View>
  );
}
