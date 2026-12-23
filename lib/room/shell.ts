import * as THREE from "three";
import {
  add,
  box,
  canvasTexture,
  plane,
  speckle,
  surface,
  type Draw,
} from "./kit";

/** Where the kiosk and the door sit along the right wall. */
export const KIOSK_Z = -0.95;
export const DOOR_Z = 0.62;

const drawPlaster: Draw = (ctx, width, height) => {
  ctx.fillStyle = "#8d8f8c";
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 90; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const stain = ctx.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      60 + Math.random() * 200,
    );
    stain.addColorStop(
      0,
      Math.random() < 0.5 ? "rgba(40,40,42,.1)" : "rgba(230,225,215,.07)",
    );
    stain.addColorStop(1, "transparent");
    ctx.fillStyle = stain;
    ctx.fillRect(0, 0, width, height);
  }
  speckle(ctx, width, height, 16000, 0.06);
};

const drawFloorboards: Draw = (ctx, width, height) => {
  const board = height / 8;
  for (let row = 0; row < 8; row += 1) {
    let x = -Math.random() * 300;
    while (x < width) {
      const length = 300 + Math.random() * 340;
      const tone = 54 + Math.random() * 26;
      ctx.fillStyle = `rgb(${tone + 18},${tone + 4},${tone - 9})`;
      ctx.fillRect(x, row * board, length, board);
      ctx.strokeStyle = "rgba(0,0,0,.65)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, row * board, length, board);
      for (let grain = 0; grain < 16; grain += 1) {
        const y = (row + Math.random()) * board;
        ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.2})`;
        ctx.lineWidth = 1 + Math.random();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(
          x + length * 0.3,
          y + 8,
          x + length * 0.6,
          y - 8,
          x + length,
          y + 3,
        );
        ctx.stroke();
      }
      x += length;
    }
  }
  speckle(ctx, width, height, 8000, 0.08);
};

const drawRug: Draw = (ctx, width, height) => {
  ctx.fillStyle = "#4a1d12";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#c4502f";
  ctx.lineWidth = 16;
  ctx.strokeRect(34, 34, width - 68, height - 68);
  ctx.lineWidth = 5;
  ctx.strokeRect(66, 66, width - 132, height - 132);
  ctx.lineWidth = 7;
  for (let column = 0; column < 9; column += 1) {
    for (let row = 0; row < 5; row += 1) {
      ctx.save();
      ctx.translate(140 + column * 90, 125 + row * 107);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = (column + row) % 2 ? "#a33f25" : "#6c2c1a";
      ctx.strokeRect(-24, -24, 48, 48);
      ctx.restore();
    }
  }
  speckle(ctx, width, height, 20000, 0.12);
};

function rectangle(left: number, right: number, bottom: number, top: number) {
  const path = new THREE.Path();
  path.moveTo(left, bottom);
  path.lineTo(right, bottom);
  path.lineTo(right, top);
  path.lineTo(left, top);
  path.closePath();
  return path;
}

/** Walls, floor, ceiling, rug and pipes. */
export function buildShell(scene: THREE.Scene) {
  const plaster = surface("#8b9093", 0.92, 0, {
    map: canvasTexture(1024, 1024, drawPlaster, [0.34, 0.34]),
  });
  const panel = surface("#1f2629", 0.7);
  const rail = surface("#ff5c35", 0.55);
  const skirting = surface("#14181a", 0.6);

  const floor = plane(
    scene,
    [7, 7],
    surface("#b9aca0", 0.62, 0.05, {
      map: canvasTexture(1024, 1024, drawFloorboards, [2.6, 2.6]),
    }),
    [0, 0, 0],
  );
  floor.rotation.x = -Math.PI / 2;

  const ceiling = plane(scene, [7, 7], surface("#2a2d2f", 0.95), [0, 3, 0]);
  ceiling.rotation.x = Math.PI / 2;

  // UVs in metres, so every wall shares one plaster scale.
  const wall = new THREE.PlaneGeometry(7, 3);
  const uv = wall.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) {
    uv.setXY(i, uv.getX(i) * 7, uv.getY(i) * 3);
  }
  add(scene, wall, plaster, [-0.1, 1.5, -3], false);
  const left = add(scene, wall, plaster, [-3.4, 1.5, 0], false);
  left.rotation.y = Math.PI / 2;

  box(scene, [6.8, 0.95, 0.02], panel, [-0.1, 0.475, -2.99]);
  box(scene, [6.8, 0.035, 0.04], rail, [-0.1, 0.965, -2.98]);
  box(scene, [6.8, 0.12, 0.04], skirting, [-0.1, 0.06, -2.975]);
  box(scene, [0.02, 0.95, 7], panel, [-3.39, 0.475, 0]);
  box(scene, [0.04, 0.035, 7], rail, [-3.38, 0.965, 0]);

  // The right wall is turned so its local x runs along the room's z, and has
  // real holes for the kiosk window and the doorway.
  const rightWall = new THREE.Group();
  rightWall.position.x = 3;
  rightWall.rotation.y = -Math.PI / 2;
  scene.add(rightWall);

  const outline = new THREE.Shape(
    rectangle(-3.5, 3.5, 0, 3).getPoints() as THREE.Vector2[],
  );
  outline.holes.push(
    rectangle(KIOSK_Z - 0.48, KIOSK_Z + 0.48, 0.9, 1.72),
    rectangle(DOOR_Z - 0.45, DOOR_Z + 0.45, 0.001, 2.06),
  );
  add(rightWall, new THREE.ShapeGeometry(outline), plaster, [0, 0, 0], false);
  box(rightWall, [1, 0.95, 0.02], panel, [-2.55, 0.475, 0.01]);
  box(rightWall, [0.28, 0.95, 0.02], panel, [0, 0.475, 0.01]);
  box(rightWall, [1, 0.035, 0.04], rail, [-2.55, 0.965, 0.02]);
  box(rightWall, [2.3, 0.95, 0.02], panel, [2.3, 0.475, 0.01]);
  box(rightWall, [2.3, 0.035, 0.04], rail, [2.3, 0.965, 0.02]);

  const rug = plane(
    scene,
    [2.5, 1.7],
    surface("#ffffff", 0.95, 0, { map: canvasTexture(1000, 680, drawRug) }),
    [0.75, 0.006, -1.15],
  );
  rug.rotation.x = -Math.PI / 2;

  const pipe = surface("#5b4a3e", 0.4, 0.7);
  const back = add(
    scene,
    new THREE.CylinderGeometry(0.045, 0.045, 6.4, 16),
    pipe,
    [-0.2, 2.78, -2.85],
  );
  back.rotation.z = Math.PI / 2;
  const side = add(
    scene,
    new THREE.CylinderGeometry(0.045, 0.045, 6, 16),
    pipe,
    [2.86, 2.78, 0],
  );
  side.rotation.x = Math.PI / 2;
  for (const x of [-2, -0.1, 2]) {
    const joint = add(
      scene,
      new THREE.CylinderGeometry(0.062, 0.062, 0.05, 16),
      pipe,
      [x, 2.78, -2.85],
    );
    joint.rotation.z = Math.PI / 2;
  }

  return { rightWall, ceiling: ceiling.material };
}
