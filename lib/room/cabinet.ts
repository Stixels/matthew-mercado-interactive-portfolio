import * as THREE from "three";
import {
  add,
  belongsTo,
  box,
  canvasTexture,
  lamp,
  plane,
  roundedBox,
  screen,
  surface,
} from "./kit";
import type { RoomFonts } from "./types";

/** The closed-network cabinet. It has a keypad, and it never opens. */
export function buildCabinet(scene: THREE.Scene, fonts: RoomFonts) {
  const cabinet = new THREE.Group();
  cabinet.position.set(2.42, 0, -2.52);
  cabinet.rotation.y = -0.42;
  scene.add(cabinet);

  const dark = surface("#2c3438", 0.5, 0.5);
  roundedBox(
    cabinet,
    [0.76, 1.62, 0.6],
    0.015,
    surface("#59646b", 0.42, 0.55),
    [0, 0.83, 0],
  );
  roundedBox(
    cabinet,
    [0.7, 1.54, 0.02],
    0.008,
    surface("#66727a", 0.38, 0.6),
    [0, 0.83, 0.305],
  );
  for (let vent = 0; vent < 6; vent += 1) {
    box(cabinet, [0.4, 0.012, 0.01], dark, [0, 1.46 - vent * 0.032, 0.318]);
  }
  box(
    cabinet,
    [0.05, 0.24, 0.05],
    surface("#c7ced2", 0.25, 0.9),
    [0.24, 0.86, 0.335],
  );
  roundedBox(cabinet, [0.15, 0.2, 0.03], 0.008, dark, [0.23, 1.1, 0.325]);
  plane(
    cabinet,
    [0.13, 0.18],
    screen(
      canvasTexture(150, 200, (ctx, width, height) => {
        ctx.fillStyle = "#14191c";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#ff3b30";
        ctx.fillRect(16, 14, 118, 28);
        ctx.fillStyle = "#aebac0";
        for (let key = 0; key < 9; key += 1) {
          ctx.fillRect(
            18 + (key % 3) * 42,
            58 + Math.floor(key / 3) * 44,
            30,
            30,
          );
        }
      }),
      0.75,
    ),
    [0.23, 1.1, 0.342],
  );

  // Three of the four production MCP servers are mine, and three are lit.
  for (let server = 0; server < 4; server += 1) {
    add(
      cabinet,
      new THREE.SphereGeometry(0.016, 14, 10),
      lamp(server < 3 ? "#4dff88" : "#3a1512"),
      [-0.24 + server * 0.07, 1.2, 0.32],
    );
  }

  plane(
    cabinet,
    [0.44, 0.16],
    surface("#ffffff", 0.7, 0, {
      transparent: true,
      map: canvasTexture(660, 240, (ctx) => {
        ctx.fillStyle = "#e8ecee";
        ctx.font = `800 84px ${fonts.display}`;
        ctx.fillText("Closed", 14, 92);
        ctx.fillText("network", 14, 184);
      }),
    }),
    [-0.1, 0.6, 0.318],
  );
  belongsTo("cabinet", cabinet);

  const light = new THREE.PointLight("#7dffb0", 0.18, 1, 2);
  light.position.set(2.1, 1.25, -2.05);
  scene.add(light);
}
