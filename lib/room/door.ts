import * as THREE from "three";
import {
  add,
  belongsTo,
  box,
  canvasTexture,
  ease,
  lamp,
  plane,
  roundedBox,
  screen,
  surface,
  type Frame,
} from "./kit";
import { DOOR_Z } from "./shell";
import { LOCK_COLORS, LOCKS, type LockId, type RoomFonts } from "./types";

/** Height of each deadbolt, in the order of LOCKS. */
const BOLT_HEIGHTS = [1.66, 1.32, 0.74, 0.4];

/** The exit, its four deadbolts, and whatever is on the other side. */
export function buildDoor(
  scene: THREE.Scene,
  rightWall: THREE.Group,
  fonts: RoomFonts,
) {
  let opened = false;
  let swing = 0;

  const door = new THREE.Group();
  door.position.set(DOOR_Z, 0, 0);
  rightWall.add(door);

  const frameMaterial = surface("#14181a", 0.5, 0.2);
  for (const x of [-0.49, 0.49]) {
    box(door, [0.08, 2.14, 0.14], frameMaterial, [x, 1.07, 0.02]);
  }
  box(door, [1.06, 0.08, 0.14], frameMaterial, [0, 2.1, 0.02]);

  const outside = plane(door, [3, 3], lamp("#ffb48f"), [0, 1.2, -1.1]);
  outside.visible = false;

  // Hinged on the right, so the deadbolts face the room.
  const leaf = new THREE.Group();
  leaf.position.set(0.45, 0, -0.02);
  door.add(leaf);
  const inset = surface("#c9431d", 0.5);
  roundedBox(
    leaf,
    [0.9, 2.05, 0.05],
    0.008,
    surface("#f0582c", 0.45, 0.05),
    [-0.45, 1.03, 0],
  );
  box(leaf, [0.62, 0.7, 0.012], inset, [-0.45, 1.5, 0.028]);
  box(leaf, [0.62, 0.62, 0.012], inset, [-0.45, 0.55, 0.028]);
  box(
    leaf,
    [0.66, 0.045, 0.045],
    surface("#dfe4e6", 0.25, 0.9),
    [-0.45, 1.03, 0.07],
  );

  const housing = surface("#20262a", 0.4, 0.6);
  const steel = surface("#dfe5e8", 0.22, 0.95);
  const bolts = BOLT_HEIGHTS.map((height) => {
    const lock = new THREE.Group();
    lock.position.set(-0.78, height, 0.04);
    leaf.add(lock);
    roundedBox(lock, [0.19, 0.085, 0.05], 0.008, housing, [0, 0, 0]);
    const bar = roundedBox(
      lock,
      [0.2, 0.038, 0.034],
      0.008,
      steel,
      [-0.15, 0, 0.012],
    );
    const light = add(
      lock,
      new THREE.SphereGeometry(0.02, 14, 10),
      lamp("#5a1a10"),
      [0.045, 0, 0.03],
      false,
    );
    return { bar, light: light.material, slide: 0, open: false };
  });

  roundedBox(
    door,
    [0.62, 0.24, 0.07],
    0.012,
    surface("#1a0d08", 0.5),
    [0, 2.4, 0.06],
  );
  plane(
    door,
    [0.58, 0.2],
    screen(
      canvasTexture(580, 200, (ctx, width, height) => {
        ctx.fillStyle = "#2b0d05";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#ff5c35";
        ctx.font = `800 172px ${fonts.display}`;
        ctx.textAlign = "center";
        ctx.fillText("EXIT", width / 2, 160);
      }),
      1.5,
    ),
    [0, 2.4, 0.098],
  );

  roundedBox(
    door,
    [0.13, 0.2, 0.03],
    0.008,
    surface("#22282b", 0.4, 0.5),
    [0.66, 1.2, 0.02],
  );
  const reader = lamp("#ff3b30");
  add(door, new THREE.SphereGeometry(0.012, 10, 8), reader, [0.66, 1.27, 0.04]);
  const key = surface("#c8d0d4", 0.4);
  for (let index = 0; index < 9; index += 1) {
    box(door, [0.024, 0.022, 0.01], key, [
      0.628 + (index % 3) * 0.032,
      1.225 - Math.floor(index / 3) * 0.032,
      0.038,
    ]);
  }
  belongsTo("door", door);

  const signLight = new THREE.PointLight("#ff8a5c", 1.1, 2.6, 2);
  signLight.position.set(2.6, 2.3, DOOR_Z);
  scene.add(signLight);
  const daylight = new THREE.PointLight("#ffb08a", 0, 9, 1.4);
  daylight.position.set(3.4, 1.4, DOOR_Z);
  scene.add(daylight);

  /** A second camera that watches one deadbolt, for the inset feed. */
  const boltCamera = new THREE.PerspectiveCamera(34, 1.6, 0.05, 20);

  return {
    boltCamera,
    watch(lock: LockId) {
      const height = BOLT_HEIGHTS[LOCKS.indexOf(lock)];
      boltCamera.position.set(2.02, height + 0.16, DOOR_Z - 0.62);
      boltCamera.lookAt(2.99, height, DOOR_Z - 0.36);
    },
    unlock(lock: LockId, instantly = false) {
      const bolt = bolts[LOCKS.indexOf(lock)];
      bolt.open = true;
      bolt.light.color.set(LOCK_COLORS[lock]);
      if (instantly) bolt.slide = 1;
    },
    open() {
      opened = true;
      outside.visible = true;
      reader.color.set("#4dff88");
    },
    tick({ time, delta }: Frame) {
      bolts.forEach((bolt) => {
        bolt.slide = ease(bolt.slide, bolt.open ? 1 : 0, delta * 7);
        bolt.bar.position.x = -0.15 + bolt.slide * 0.15;
      });
      if (!opened) {
        // A tired fluorescent flicker.
        signLight.intensity = Math.sin(time / 90) > 0.97 ? 0.4 : 1;
        return;
      }
      swing = Math.min(1, swing + delta / 1.6);
      const eased = 1 - (1 - swing) ** 3;
      leaf.rotation.y = -1.32 * eased;
      daylight.intensity = 26 * eased;
      signLight.intensity = 1.1 + eased * 2;
    },
  };
}
