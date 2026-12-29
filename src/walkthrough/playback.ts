import type { Cube } from '../cube/cube';
import { applyMove, type Move } from '../cube/moves';
import { invertMoves } from '../cube/notation';

/** Pace at 1×, set with the owner: slow enough to follow on a physical cube. */
const QUARTER_TURN_SECONDS = 0.6;
const HALF_TURN_SECONDS = 0.9;
const PAUSE_SECONDS = 0.4;

export const SPEEDS = [0.5, 1, 1.5, 2] as const;

export type PlaybackState = {
  /** How many Moves are done, which is also the number of the next one. */
  index: number;
  playing: boolean;
  speed: number;
  training: boolean;
  /** In Train mode, true while the user should recognise the Case before it is revealed. */
  recalling: boolean;
};

/** Enough to carry on later from the same place, in the same way. */
export type PlaybackPosition = Pick<PlaybackState, 'index' | 'speed' | 'training'>;

/**
 * Plays a list of Moves on a cube. It knows nothing of React or 3D: a view calls `tick`
 * every frame and draws `cube` and `turning`; controls read `getState` and subscribe.
 */
export class Playback {
  readonly moves: readonly Move[];
  /** The cube after each number of Moves, so that going back and jumping are exact. */
  private readonly cubes: Cube[];
  private readonly recallPoints: ReadonlySet<number>;
  private revealed = new Set<number>();
  private turn: { move: Move; step: 1 | -1; progress: number } | null = null;
  private rest = 0;
  private listeners = new Set<() => void>();
  private state: PlaybackState;

  /** `recallPoints` are the Moves that begin an Algorithm. */
  constructor(
    start: Cube,
    moves: readonly Move[],
    recallPoints: readonly number[] = [],
    position: PlaybackPosition = { index: 0, speed: 1, training: true },
  ) {
    this.moves = moves;
    this.cubes = [start];
    for (const move of moves) this.cubes.push(applyMove(this.cubes[this.cubes.length - 1], move));
    this.recallPoints = new Set(recallPoints);
    this.state = { ...position, playing: false, recalling: false };
    this.update({});
  }

  getState = (): PlaybackState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  get cube(): Cube {
    return this.cubes[this.state.index];
  }

  /** The Move under way and how far through it is, from 0 to 1. Going back plays its inverse. */
  get turning(): { move: Move; progress: number } | null {
    return this.turn;
  }

  play() {
    if (this.state.index === this.moves.length) return;
    this.rest = 0;
    this.update({ playing: true });
  }

  pause() {
    this.update({ playing: false });
  }

  /** Does the next Move. While recalling, waits for `reveal` instead. */
  next() {
    this.settle();
    this.update({ playing: false });
    this.begin(1);
  }

  back() {
    this.settle();
    this.update({ playing: false });
    this.begin(-1);
  }

  reveal() {
    this.revealed.add(this.state.index);
    this.update({});
  }

  /** Goes straight to a Move without playing the ones between. */
  jumpTo(index: number) {
    this.turn = null;
    this.update({ index: Math.max(0, Math.min(index, this.moves.length)), playing: false });
  }

  /** Back to the first Move, with every Case hidden again. */
  restart() {
    this.revealed.clear();
    this.jumpTo(0);
  }

  setSpeed(speed: number) {
    this.update({ speed });
  }

  setTraining(training: boolean) {
    this.update({ training });
  }

  /** Moves time on by `seconds`. */
  tick(seconds: number) {
    const elapsed = seconds * this.state.speed;
    if (!this.turn) {
      if (!this.state.playing || this.state.recalling) return;
      this.rest -= elapsed;
      if (this.rest <= 0) this.begin(1);
      return;
    }
    const half = this.turn.move.endsWith('2');
    this.turn.progress += elapsed / (half ? HALF_TURN_SECONDS : QUARTER_TURN_SECONDS);
    if (this.turn.progress >= 1) {
      this.settle();
      this.rest = PAUSE_SECONDS;
    }
  }

  private begin(step: 1 | -1) {
    const { index, recalling } = this.state;
    const move = this.moves[step === 1 ? index : index - 1];
    if (!move || (step === 1 && recalling)) return;
    this.turn = { move: step === 1 ? move : invertMoves([move])[0], step, progress: 0 };
  }

  /** Completes the Move under way at once. */
  private settle() {
    if (!this.turn) return;
    const index = this.state.index + this.turn.step;
    this.turn = null;
    this.update({ index, playing: this.state.playing && index < this.moves.length });
  }

  private update(change: Partial<PlaybackState>) {
    const next = { ...this.state, ...change };
    next.recalling =
      next.training && this.recallPoints.has(next.index) && !this.revealed.has(next.index);
    this.state = next;
    this.listeners.forEach((listener) => listener());
  }
}
