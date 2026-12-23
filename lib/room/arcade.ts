import * as THREE from "three";
import { HustleBot, MOVES } from "./hustlebot";
import {
  add,
  belongsTo,
  box,
  canvasTexture,
  ease,
  imageTexture,
  plane,
  roundedBox,
  screen,
  surface,
  type Draw,
  type Frame,
} from "./kit";
import type { RoomFonts } from "./types";

/** The cabinet's side profile, as [depth, height] from the bottom back. */
const PROFILE: [number, number][] = [
  [0, 0],
  [0, 1.88],
  [0.44, 1.88],
  [0.52, 1.63],
  [0.31, 1.56],
  [0.23, 1.08],
  [0.64, 0.98],
  [0.64, 0.86],
  [0.52, 0.8],
  [0.52, 0],
];

const SOCKET = new THREE.Vector3(0.09, 0.545, -2.95);
const ON_THE_FLOOR = new THREE.Vector3(0.19, 0.05, -2.62);

const YOU = "#ff6b82";
const BOT = "#58d5ff";

function profilePanel(width: number, bevel: number) {
  const shape = new THREE.Shape();
  PROFILE.forEach(([depth, height], index) => {
    if (index === 0) shape.moveTo(-depth, height);
    else shape.lineTo(-depth, height);
  });
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: 0.004,
    bevelSegments: 2,
  });
  geometry.rotateY(Math.PI / 2);
  return geometry;
}

/** A blocky fighter, posed for the move it just made. */
function drawFighter(
  ctx: CanvasRenderingContext2D,
  x: number,
  floor: number,
  color: string,
  move: number,
  facing: 1 | -1,
) {
  const unit = 15;
  const part = (px: number, py: number, width: number, height: number) =>
    ctx.fillRect(
      x + (facing > 0 ? px : -px - width) * unit,
      floor + py * unit,
      width * unit,
      height * unit,
    );
  ctx.fillStyle = color;
  part(-2, -14, 4, 4);
  part(-2, -10, 4, 5);
  part(1, -5, 2, 5);
  if (move === 0) {
    part(2, -9, 6, 2);
    part(-4, -9, 2, 3);
    part(-3, -5, 2, 5);
  } else if (move === 1) {
    part(2, -12, 2, 6);
    part(-3, -9, 1, 4);
    part(-3, -5, 2, 5);
  } else if (move === 2) {
    part(2, -10, 5, 1);
    part(2, -7, 5, 1);
    part(-4, -5, 3, 2);
    part(-5, -3, 2, 3);
  } else {
    part(2, -9, 1, 4);
    part(-3, -9, 1, 4);
    part(-3, -5, 2, 5);
  }
}

/** HustleBot's cabinet, the match you can play on it, and its power cord. */
export function buildArcade(
  scene: THREE.Scene,
  fonts: RoomFonts,
  still: boolean,
) {
  const bot = new HustleBot();
  let last: ReturnType<HustleBot["play"]> | null = null;
  let matchesLost = 0;
  let unplugged = false;
  let fade = 0;

  const drawMatch: Draw = (ctx, width, height) => {
    ctx.fillStyle = "#070b12";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(60, 430, width - 120, 7);
    for (let tick = 0; tick < 8; tick += 1) {
      ctx.fillRect(100 + tick * 118, 430, 6, 26);
    }
    drawFighter(ctx, 370, 428, YOU, last?.you ?? -1, 1);
    drawFighter(ctx, 654, 428, "#f2f8ff", last?.bot ?? -1, -1);

    ctx.font = `600 40px ${fonts.mono}`;
    ctx.textAlign = "left";
    ctx.fillStyle = YOU;
    ctx.fillText(`YOU ${bot.score.you}`, 60, 80);
    ctx.textAlign = "right";
    ctx.fillStyle = BOT;
    ctx.fillText(`HUSTLEBOT ${bot.score.bot}`, width - 60, 80);

    ctx.textAlign = "center";
    ctx.font = `600 34px ${fonts.mono}`;
    if (last) {
      const you = MOVES[last.you];
      const them = MOVES[last.bot];
      const line = {
        tie: `${you} meets ${them}`,
        win: `${you} beats ${them}`,
        loss: `${them} beats ${you}`,
      }[last.outcome];
      ctx.fillStyle = "#ffffff";
      ctx.fillText(line.toUpperCase(), width / 2, 150);
    }
    ctx.fillStyle = last?.match === "you" ? YOU : BOT;
    ctx.fillText(
      last?.match === "you"
        ? "YOU WIN THE MATCH"
        : last?.match === "bot"
          ? "HUSTLEBOT WINS THE MATCH"
          : "HUSTLEBOT HAS LOCKED IN",
      width / 2,
      522,
    );
  };

  const cabinet = new THREE.Group();
  cabinet.position.set(-0.62, 0, -2.95);
  scene.add(cabinet);

  add(
    cabinet,
    profilePanel(0.86, 0),
    surface("#0c1016", 0.5, 0.1),
    [-0.43, 0, 0],
  );
  const side = surface("#1267c8", 0.38, 0.1);
  for (const x of [-0.465, 0.43]) {
    add(cabinet, profilePanel(0.035, 0.014), side, [x, 0, 0]);
  }

  /** A panel lying on one of the profile's sloped edges. */
  const sloped = <M extends THREE.Material>(
    width: number,
    top: [number, number],
    bottom: [number, number],
    material: M,
    lift = 0.004,
  ) => {
    const tilt = Math.atan2(top[0] - bottom[0], top[1] - bottom[1]);
    const panel = plane(
      cabinet,
      [width, Math.hypot(top[0] - bottom[0], top[1] - bottom[1])],
      material,
      [
        0,
        (top[1] + bottom[1]) / 2 - Math.sin(tilt) * lift,
        (top[0] + bottom[0]) / 2 + Math.cos(tilt) * lift,
      ],
    );
    panel.rotation.x = tilt;
    return panel;
  };

  // Real gameplay runs on the screen until someone plays.
  const video = document.createElement("video");
  video.src = "/room/hustlebot-loop.mp4";
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  if (still) video.currentTime = 2;
  else video.play().catch(() => undefined);
  const footage = new THREE.VideoTexture(video);
  footage.colorSpace = THREE.SRGBColorSpace;
  const match = canvasTexture(1024, 576, drawMatch);

  sloped(0.86, [0.31, 1.56], [0.23, 1.08], surface("#020304", 0.3), 0.002);
  const display = sloped(
    0.82,
    [0.304, 1.535],
    [0.226, 1.075],
    screen(footage, 1.25),
    0.008,
  );
  const marquee = sloped(
    0.86,
    [0.44, 1.88],
    [0.52, 1.63],
    screen(
      canvasTexture(1024, 300, (ctx, width, height) => {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, "#0b2f6d");
        sky.addColorStop(1, "#04102c");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
        ctx.transform(1, 0, -0.16, 1, 40, 0);
        ctx.font = `800 168px ${fonts.display}`;
        ctx.textAlign = "center";
        ctx.lineWidth = 14;
        ctx.strokeStyle = "#02060f";
        ctx.strokeText("HustleBot", width / 2, height * 0.7);
        ctx.fillStyle = BOT;
        ctx.fillText("HustleBot", width / 2, height * 0.7);
      }),
      1.2,
    ),
  );

  const art = imageTexture("/room/hustlebot-art.webp");
  art.repeat.set(0.5, 0.93);
  art.offset.set(0.47, 0.03);
  plane(
    cabinet,
    [0.84, 0.66],
    surface("#ffffff", 0.55, 0, { map: art }),
    [0, 0.44, 0.523],
  );

  const deck = new THREE.Group();
  deck.position.set(0, 1.02, 0.45);
  deck.rotation.x = 0.24;
  cabinet.add(deck);
  add(
    deck,
    new THREE.CylinderGeometry(0.012, 0.012, 0.1, 10),
    surface("#cccccc", 0.3, 0.8),
    [-0.24, 0.07, 0],
  );
  add(
    deck,
    new THREE.SphereGeometry(0.034, 20, 16),
    surface("#ff3b30", 0.25),
    [-0.24, 0.13, 0],
  );
  const buttons = [
    "#ffd23f",
    "#58d5ff",
    "#ff5c35",
    "#f4f4f4",
    "#38c55b",
    "#b36bff",
  ].map((color, index) => {
    const material = surface(color, 0.3, 0, {
      emissive: color,
      emissiveIntensity: 0.25,
    });
    add(deck, new THREE.CylinderGeometry(0.03, 0.03, 0.022, 20), material, [
      0.02 + (index % 3) * 0.095,
      0.028,
      index < 3 ? -0.04 : 0.05,
    ]);
    return material;
  });
  const slotMetal = surface("#23282b", 0.4, 0.6);
  for (const x of [-0.13, 0.13]) {
    box(cabinet, [0.1, 0.14, 0.01], slotMetal, [x, 0.12, 0.528]);
  }

  // The outlet, the plug and the cord between it and the cabinet.
  const outlet = new THREE.Group();
  scene.add(outlet);
  roundedBox(
    outlet,
    [0.15, 0.2, 0.02],
    0.01,
    surface("#e9ecea", 0.5),
    [0.09, 0.5, -2.968],
  );
  const hole = surface("#1a1d1f", 0.6);
  for (const y of [-0.045, 0.045]) {
    for (const x of [-0.018, 0.018]) {
      box(outlet, [0.008, 0.028, 0.006], hole, [0.09 + x, 0.5 + y, -2.956]);
    }
  }

  const plug = new THREE.Group();
  plug.position.copy(SOCKET);
  scene.add(plug);
  const plugMaterial = surface("#ff5c35", 0.45, 0, {
    emissive: "#ff5c35",
    emissiveIntensity: 0.35,
  });
  roundedBox(plug, [0.075, 0.07, 0.085], 0.014, plugMaterial, [0, 0, 0.045]);
  add(
    plug,
    new THREE.TorusGeometry(0.026, 0.009, 10, 20),
    plugMaterial,
    [0, 0, 0.1],
  );

  const cordShape = () => {
    const { x, y, z } = plug.position;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, 0.12, -2.72),
      new THREE.Vector3(-0.1, 0.015, -2.6),
      new THREE.Vector3(0.06, 0.014, -2.5),
      new THREE.Vector3(0.16, 0.016, -2.58),
      new THREE.Vector3(x + 0.03, Math.max(0.02, y * 0.45), z + 0.24),
      new THREE.Vector3(x, y, z + 0.1),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.0095, 8);
  };
  const cord = add(scene, cordShape(), surface("#ff5c35", 0.5));

  belongsTo("arcade", cabinet, outlet, plug, cord);
  [plug, cord].forEach((object) =>
    object.traverse((child) => {
      child.userData.plug = true;
    }),
  );

  const light = new THREE.PointLight("#4db4ff", 1.6, 2.6, 2);
  light.position.set(-0.62, 1.4, -2.05);
  scene.add(light);

  const rest = new THREE.Vector3();

  return {
    get unplugged() {
      return unplugged;
    },
    get matchesLost() {
      return matchesLost;
    },
    play(move: number) {
      last = bot.play(move);
      if (last.match === "bot") matchesLost += 1;
      display.material.map = match;
      match.redraw();
      return { ...last, score: { ...bot.score } };
    },
    setPower(on: boolean) {
      unplugged = !on;
      buttons.forEach((button) => {
        button.emissiveIntensity = on ? 0.25 : 0;
      });
      if (!on) return;
      last = null;
      bot.resetMatch();
      display.material.map = footage;
    },
    tick({ time, delta, view }: Frame) {
      fade = ease(fade, unplugged ? 1 : 0, delta * (unplugged ? 9 : 4));
      // Switching off squeezes the picture to a line, like an old tube.
      display.scale.y = Math.max(0.004, 1 - fade);
      display.material.color.setScalar(
        fade > 0.985 ? 0 : 1.25 * (1 + fade * 2),
      );
      marquee.material.color.setScalar(1.2 - 1.14 * fade);
      light.intensity = 1.6 * (1 - fade);

      rest.copy(unplugged ? ON_THE_FLOOR : SOCKET);
      if (plug.position.distanceToSquared(rest) > 1e-5) {
        plug.position.lerp(rest, Math.min(1, delta * 8));
        cord.geometry.dispose();
        cord.geometry = cordShape();
      }
      const hint = view === "arcade" && matchesLost > 0 && !unplugged;
      plugMaterial.emissiveIntensity = hint
        ? 0.6 + Math.sin(time / 160) * 0.5
        : 0.35;
    },
    dispose() {
      video.pause();
      video.removeAttribute("src");
      video.load();
    },
  };
}
