import { SPEEDS } from '@/walkthrough/playback';

import { Button } from './button';

type SpeedButtonProps = { speed: number; onChange: (speed: number) => void };

/** Shows the speed. Each press goes to the next one, then round to the slowest. */
export function SpeedButton({ speed, onChange }: SpeedButtonProps) {
  const next = SPEEDS.find((candidate) => candidate > speed) ?? SPEEDS[0];
  return <Button style={{ flex: 1 }} label={`Speed ${speed}×`} onPress={() => onChange(next)} />;
}
