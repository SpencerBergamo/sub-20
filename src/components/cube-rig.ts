import * as THREE from 'three';

import { COLOURS, SCHEME } from '@/cube/colours';
import { toStickers, type Cube } from '@/cube/cube';
import { TURNS, type Move, type MoveFamily } from '@/cube/moves';
import { STICKER_PLACES, type Face } from '@/cube/stickers';

/** How the cube sits when it is shown in the Hold: front, top and right all in view. */
const VIEW_OF_HOLD = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, -0.6, 0));
const RADIANS_PER_POINT = 0.01;

type StickerMaterials = Record<Face, THREE.Material>;

/**
 * The 3D cube as three.js objects. The cube state is always the truth: `paint` puts every
 * small cube home and recolours it, and `turn` only bends that picture during a Move.
 */
export class CubeRig {
  readonly root = new THREE.Group();
  private readonly cubies: { group: THREE.Group; home: THREE.Vector3 }[] = [];
  private readonly stickers: THREE.Mesh[];
  private readonly bright = stickerMaterials(1);
  private readonly dim = stickerMaterials(0.06);
  private refocusing = false;
  private shown: { cube: Cube; highlighted: ReadonlySet<number> | null; move?: Move } | null = null;

  constructor() {
    const plastic = new THREE.MeshLambertMaterial({ color: '#141414' });
    const box = new THREE.BoxGeometry(0.97, 0.97, 0.97);
    const tile = tileGeometry();
    const byPlace = new Map<string, THREE.Group>();

    this.root.quaternion.copy(VIEW_OF_HOLD);
    this.stickers = STICKER_PLACES.map(({ position, normal }) => {
      const key = position.join();
      let group = byPlace.get(key);
      if (!group) {
        group = new THREE.Group();
        group.add(new THREE.Mesh(box, plastic));
        this.root.add(group);
        this.cubies.push({ group, home: new THREE.Vector3(...position) });
        byPlace.set(key, group);
      }
      const outward = new THREE.Vector3(...normal);
      const sticker = new THREE.Mesh(tile, plastic);
      sticker.position.copy(outward).multiplyScalar(0.49);
      sticker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
      group.add(sticker);
      return sticker;
    });
  }

  /**
   * Shows a cube state, and the Move under way if there is one. When `highlighted` is
   * given, every other sticker is dimmed. Call it every frame: it repaints only on change.
   */
  show(
    cube: Cube,
    highlighted: ReadonlySet<number> | null,
    turning: { move: Move; progress: number } | null,
  ) {
    const move = turning?.move;
    // A Move can also end without changing the cube, when it is abandoned by Restart.
    if (
      this.shown?.cube !== cube ||
      this.shown.highlighted !== highlighted ||
      this.shown.move !== move
    ) {
      this.paint(cube, highlighted);
      this.shown = { cube, highlighted, move };
    }
    if (turning) this.turn(turning.move, turning.progress);
  }

  private paint(cube: Cube, highlighted: ReadonlySet<number> | null) {
    for (const { group, home } of this.cubies) {
      group.position.copy(home);
      group.quaternion.identity();
    }
    toStickers(cube).forEach((face, i) => {
      const materials = !highlighted || highlighted.has(i) ? this.bright : this.dim;
      this.stickers[i].material = materials[face];
    });
  }

  /** Shows a Move part way through, from 0 to 1. */
  private turn(move: Move, progress: number) {
    const { axis, layers, quarters } = TURNS[move[0] as MoveFamily];
    const amount = move.endsWith('2') ? 2 : move.endsWith("'") ? -1 : 1;
    const eased = progress * progress * (3 - 2 * progress);
    const direction = new THREE.Vector3();
    direction[axis] = 1;
    const rotation = new THREE.Quaternion().setFromAxisAngle(
      direction,
      (-quarters * amount * eased * Math.PI) / 2,
    );
    for (const { group, home } of this.cubies) {
      if (!(layers as readonly number[]).includes(home[axis])) continue;
      group.position.copy(home).applyQuaternion(rotation);
      group.quaternion.copy(rotation);
    }
  }

  /** Spins the whole view by a drag, in points. */
  spin(dx: number, dy: number) {
    this.refocusing = false;
    this.root.quaternion.premultiply(
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(dy * RADIANS_PER_POINT, dx * RADIANS_PER_POINT, 0),
      ),
    );
  }

  /** Starts returning to the view of the Hold. */
  refocus() {
    this.refocusing = true;
  }

  tick(seconds: number) {
    if (!this.refocusing) return;
    this.root.quaternion.slerp(VIEW_OF_HOLD, 1 - Math.exp(-10 * seconds));
    if (this.root.quaternion.angleTo(VIEW_OF_HOLD) < 0.002) this.refocusing = false;
  }
}

function stickerMaterials(brightness: number): StickerMaterials {
  const material = (face: Face) =>
    new THREE.MeshLambertMaterial({
      color: new THREE.Color(COLOURS[SCHEME[face]]).multiplyScalar(brightness),
    });
  return {
    U: material('U'),
    R: material('R'),
    F: material('F'),
    D: material('D'),
    L: material('L'),
    B: material('B'),
  };
}

/** A square with rounded corners. */
function tileGeometry(): THREE.ShapeGeometry {
  const half = 0.42;
  const inner = half - 0.12;
  const shape = new THREE.Shape()
    .moveTo(-inner, -half)
    .lineTo(inner, -half)
    .quadraticCurveTo(half, -half, half, -inner)
    .lineTo(half, inner)
    .quadraticCurveTo(half, half, inner, half)
    .lineTo(-inner, half)
    .quadraticCurveTo(-half, half, -half, inner)
    .lineTo(-half, -inner)
    .quadraticCurveTo(-half, -half, -inner, -half);
  return new THREE.ShapeGeometry(shape, 4);
}
