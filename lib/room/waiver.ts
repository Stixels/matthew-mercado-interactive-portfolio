import * as THREE from "three";
import {
  add,
  belongsTo,
  box,
  canvasTexture,
  plane,
  roundedBox,
  surface,
  type Draw,
} from "./kit";
import type { Point, RoomFonts, Stroke } from "./types";

const PAPER = { width: 510, height: 660 };
const TERMS = [
  "I agree to be locked in a room",
  "with these projects. If HustleBot",
  "wins, I will not take it",
  "personally.",
];
/** Pixels of ink before a scribble counts as a signature. */
const ENOUGH_INK = 70;

/** The desk, and Waiver Director's clipboard on top of it. */
export function buildWaiver(scene: THREE.Scene, fonts: RoomFonts) {
  let strokes: Stroke[] = [];
  let ink = 0;
  let signed = false;

  const draw: Draw = (ctx, width, height) => {
    ctx.fillStyle = "#fbfaf6";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#4334c9";
    ctx.fillRect(44, 40, 40, 40);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(54, 50, 20, 8);
    ctx.fillRect(54, 64, 12, 8);

    ctx.textAlign = "left";
    ctx.fillStyle = "#15131f";
    ctx.font = `800 38px ${fonts.display}`;
    ctx.fillText("Waiver Director", 100, 74);
    ctx.font = `600 27px ${fonts.display}`;
    TERMS.forEach((line, index) => ctx.fillText(line, 44, 136 + index * 36));
    ctx.fillStyle = "#c9c7d4";
    for (let row = 0; row < 4; row += 1) {
      ctx.fillRect(44, 292 + row * 26, row === 3 ? 230 : 420, 8);
    }
    ctx.fillStyle = "#15131f";
    ctx.font = `500 24px ${fonts.display}`;
    ctx.fillText(signed ? "Version 3, locked" : "Version 3", 44, 436);

    ctx.strokeStyle = "#4334c9";
    ctx.lineWidth = 3;
    ctx.setLineDash(signed ? [] : [10, 8]);
    ctx.strokeRect(44, 462, 422, 150);
    ctx.setLineDash([]);
    if (strokes.length === 0) {
      ctx.fillStyle = "#8d87b8";
      ctx.font = `700 46px ${fonts.hand}`;
      ctx.fillText("Sign here", 176, 552);
    }
    drawStrokes(ctx, strokes, 7);

    if (!signed) return;
    ctx.save();
    ctx.translate(352, 408);
    ctx.rotate(-0.12);
    ctx.strokeStyle = ctx.fillStyle = "#1d9a4c";
    ctx.lineWidth = 5;
    ctx.strokeRect(-92, -34, 184, 62);
    ctx.font = `800 40px ${fonts.display}`;
    ctx.textAlign = "center";
    ctx.fillText("Signed", 0, 12);
    ctx.restore();
  };

  const desk = new THREE.Group();
  scene.add(desk);
  roundedBox(
    desk,
    [1.7, 0.05, 0.68],
    0.012,
    surface("#4c3326", 0.55),
    [1.14, 0.78, -2.62],
  );
  const leg = surface("#191c1e", 0.4, 0.6);
  for (const x of [0.34, 1.92]) {
    for (const z of [-2.35, -2.9]) {
      box(desk, [0.05, 0.76, 0.05], leg, [x, 0.38, z]);
    }
  }
  roundedBox(
    desk,
    [0.44, 0.16, 0.5],
    0.01,
    surface("#3a271d", 0.6),
    [1.62, 0.66, -2.62],
  );
  add(
    desk,
    new THREE.SphereGeometry(0.018, 12, 10),
    surface("#c9a35a", 0.3, 0.9),
    [1.62, 0.66, -2.36],
  );
  const mug = surface("#ff5c35", 0.4);
  add(
    desk,
    new THREE.CylinderGeometry(0.045, 0.04, 0.1, 24),
    mug,
    [1.75, 0.855, -2.5],
  );
  add(
    desk,
    new THREE.TorusGeometry(0.028, 0.008, 8, 20),
    mug,
    [1.802, 0.855, -2.5],
  );
  const books: [string, number][] = [
    ["#22395a", 0.24],
    ["#8b2f20", 0.2],
    ["#2d5a48", 0.26],
  ];
  books.forEach(([color, width], index) => {
    const book = box(desk, [width, 0.035, 0.17], surface(color, 0.8), [
      1.42 + index * 0.01,
      0.823 + index * 0.036,
      -2.78,
    ]);
    book.rotation.y = 0.1 * index - 0.1;
  });

  const clipboard = new THREE.Group();
  clipboard.position.set(0.72, 0.812, -2.5);
  clipboard.rotation.set(-0.42, 0.2, 0);
  scene.add(clipboard);
  roundedBox(
    clipboard,
    [0.42, 0.56, 0.014],
    0.012,
    surface("#5a3d2b", 0.6),
    [0, 0.28, 0],
  );
  const texture = canvasTexture(PAPER.width, PAPER.height, draw);
  const paper = plane(
    clipboard,
    [0.37, 0.48],
    surface("#b9b6b0", 0.95, 0, { map: texture }),
    [0, 0.255, 0.009],
  );
  roundedBox(
    clipboard,
    [0.15, 0.045, 0.03],
    0.008,
    surface("#4334c9", 0.3, 0.5),
    [0, 0.535, 0.014],
  );
  belongsTo("waiver", clipboard);

  const toPaper = (uv: THREE.Vector2): Point => [
    uv.x * PAPER.width,
    (1 - uv.y) * PAPER.height,
  ];

  return {
    paper,
    get strokes() {
      return strokes;
    },
    get signed() {
      return signed;
    },
    get readyToSeal() {
      return !signed && ink >= ENOUGH_INK;
    },
    penDown(uv: THREE.Vector2) {
      if (!signed) strokes.push([toPaper(uv)]);
    },
    penMove(uv: THREE.Vector2) {
      const stroke = strokes.at(-1);
      const from = stroke?.at(-1);
      if (signed || !stroke || !from) return;
      const to = toPaper(uv);
      const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (distance < 2) return;
      stroke.push(to);
      ink += distance;
      texture.redraw();
    },
    /** Locks the page, with whatever signature is given or already drawn. */
    seal(signature: Stroke[] = strokes) {
      strokes = signature;
      signed = true;
      texture.redraw();
    },
  };
}

export function drawStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  width: number,
) {
  ctx.strokeStyle = "#4334c9";
  ctx.lineWidth = width;
  ctx.lineJoin = ctx.lineCap = "round";
  strokes.forEach((stroke) => {
    ctx.beginPath();
    stroke.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });
}
