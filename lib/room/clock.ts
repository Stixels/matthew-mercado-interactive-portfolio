import * as THREE from "three";
import {
  belongsTo,
  canvasTexture,
  plane,
  roundedBox,
  screen,
  surface,
  type Draw,
  type Frame,
} from "./kit";
import { LOCK_COLORS, LOCKS, type LockId, type RoomFonts } from "./types";

const HOUR = 60 * 60;
/** The grandfather clock starts at 11:35, in minutes past noon. */
const START = 11 * 60 + 35;
const MIDNIGHT = 12 * 60;
const NUMERALS = "XII I II III IIII V VI VII VIII IX X XI".split(" ");

const SCREENS = ["vault", "oxygen", "grandfather"] as const;

/** Escape Director's screen on the back wall, which runs the room's clock. */
export function buildClock(
  scene: THREE.Scene,
  fonts: RoomFonts,
  isOpen: (lock: LockId) => boolean,
) {
  let screenIndex = 0;
  let minutes = START;
  let oxygen = 43;
  let secondsLeft = HOUR;
  let message = "Four locks on the door.";
  let finished = false;
  let drawnAt = -1;

  const drawVault: Draw = (ctx, width, height) => {
    ctx.fillStyle = "#130b04";
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(
      width / 2,
      height / 2,
      10,
      width / 2,
      height / 2,
      width * 0.55,
    );
    glow.addColorStop(0, finished ? "#9c6418" : "#5a3610");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.fillStyle = "rgba(255,196,96,.05)";
    for (let ray = 0; ray < 36; ray += 1) {
      ctx.rotate(Math.PI / 18);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, -28);
      ctx.lineTo(width, 28);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = "#8a6330";
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, width - 60, height - 60);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f3d59a";
    ctx.font = `500 26px ${fonts.display}`;
    ctx.fillText("Room: Portfolio", width / 2, 94);

    const pad = (value: number) => String(Math.floor(value)).padStart(2, "0");
    ctx.fillStyle = finished ? "#ffffff" : "#ffdf9e";
    ctx.font = `800 178px ${fonts.display}`;
    ctx.fillText(
      `${pad(secondsLeft / 60)}:${pad(secondsLeft % 60)}`,
      width / 2,
      292,
    );
    ctx.fillStyle = "#ffffff";
    ctx.font = `600 38px ${fonts.display}`;
    ctx.fillText(message, width / 2, 372);
    LOCKS.forEach((lock, index) => {
      ctx.fillStyle = isOpen(lock) ? LOCK_COLORS[lock] : "#4a2a16";
      ctx.fillRect(width / 2 - 88 + index * 46, 416, 34, 34);
    });
  };

  const drawOxygen: Draw = (ctx, width, height) => {
    const space = ctx.createLinearGradient(0, 0, 0, height);
    space.addColorStop(0, "#03101f");
    space.addColorStop(1, "#0b2c4a");
    ctx.fillStyle = space;
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = "left";
    ctx.fillStyle = ctx.strokeStyle = "#8adfff";
    ctx.font = `500 44px ${fonts.display}`;
    ctx.fillText("O2 supply", 90, 150);
    ctx.font = `800 230px ${fonts.display}`;
    ctx.fillText(`${Math.round(oxygen)}%`, 80, 370);
    ctx.lineWidth = 6;
    ctx.strokeRect(800, 80, 110, 410);
    for (let bar = 0; bar < 20; bar += 1) {
      ctx.fillStyle = bar < oxygen / 5 ? "#8adfff" : "rgba(138,223,255,.1)";
      ctx.fillRect(814, 472 - bar * 19.6, 82, 14);
    }
  };

  const drawGrandfather: Draw = (ctx, width, height) => {
    const x = width / 2;
    const y = height / 2;
    const radius = 246;
    const disc = (size: number, fill: string | CanvasGradient) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    };
    const hand = (turn: number, length: number, thickness: number) => {
      const angle = turn * Math.PI * 2;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(x - Math.sin(angle) * 24, y + Math.cos(angle) * 24);
      ctx.lineTo(x + Math.sin(angle) * length, y - Math.cos(angle) * length);
      ctx.stroke();
    };

    ctx.fillStyle = "#0a0704";
    ctx.fillRect(0, 0, width, height);
    const brass = ctx.createLinearGradient(
      x - radius,
      y - radius,
      x + radius,
      y + radius,
    );
    brass.addColorStop(0, "#ffe9ad");
    brass.addColorStop(0.5, "#b07b2c");
    brass.addColorStop(1, "#f4cf7c");
    disc(radius + 22, brass);
    const face = ctx.createRadialGradient(x, y, 20, x, y, radius);
    face.addColorStop(0, "#fffbe9");
    face.addColorStop(1, "#ecd8a6");
    disc(radius, face);

    ctx.fillStyle = ctx.strokeStyle = "#1c130a";
    ctx.textAlign = "center";
    ctx.lineCap = "round";
    ctx.font = "600 46px Georgia, serif";
    NUMERALS.forEach((numeral, index) => {
      const angle = (index * Math.PI) / 6;
      ctx.fillText(
        numeral,
        x + Math.sin(angle) * 194,
        y - Math.cos(angle) * 194 + 16,
      );
    });
    hand(minutes / MIDNIGHT, 112, 15);
    hand((minutes % 60) / 60, 176, 9);
    disc(13, "#b07b2c");

    if (minutes >= MIDNIGHT) {
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffdf9e";
      ctx.font = `700 46px ${fonts.display}`;
      ctx.fillText("Midnight", 44, 80);
    }
  };

  const drawings = [drawVault, drawOxygen, drawGrandfather];
  const texture = canvasTexture(1024, 576, (...args) =>
    drawings[screenIndex](...args),
  );

  const group = new THREE.Group();
  scene.add(group);
  roundedBox(
    group,
    [1.62, 0.96, 0.07],
    0.02,
    surface("#101214", 0.35, 0.4),
    [1.12, 2.03, -2.95],
  );
  const face = plane(
    group,
    [1.52, 0.855],
    screen(texture, 1.05),
    [1.12, 2.03, -2.912],
  );
  belongsTo("clock", group);

  const light = new THREE.PointLight("#ffb65a", 1.5, 3.2, 2);
  light.position.set(1.12, 1.93, -2.45);
  scene.add(light);

  const describe = () =>
    [
      "The vault countdown. Add five minutes if you need them.",
      "An oxygen tank that runs down. Venues use any video as a clock.",
      minutes >= MIDNIGHT
        ? "It’s midnight."
        : "A grandfather clock. Drag its hands, or add time.",
    ][screenIndex];

  /** Moves the grandfather clock. Returns true when it strikes midnight. */
  const wind = (by: number) => {
    if (minutes >= MIDNIGHT) return false;
    minutes = Math.min(MIDNIGHT, Math.max(MIDNIGHT - 30, minutes + by));
    const struck = minutes >= MIDNIGHT - 0.6;
    if (struck) minutes = MIDNIGHT;
    texture.redraw();
    return struck;
  };

  return {
    face,
    describe,
    wind,
    get canWind() {
      return SCREENS[screenIndex] === "grandfather" && minutes < MIDNIGHT;
    },
    nextScreen() {
      screenIndex = (screenIndex + 1) % SCREENS.length;
      texture.redraw();
    },
    /** The +5 minutes button. Returns true when it strikes midnight. */
    addTime() {
      if (SCREENS[screenIndex] === "grandfather") return wind(5);
      if (SCREENS[screenIndex] === "oxygen")
        oxygen = Math.min(100, oxygen + 10);
      else secondsLeft += 5 * 60;
      texture.redraw();
      return false;
    },
    say(text: string) {
      message = text;
      texture.redraw();
    },
    setMidnight() {
      minutes = MIDNIGHT;
    },
    finish() {
      finished = true;
      screenIndex = 0;
      message = "You made it out.";
      texture.redraw();
    },
    tick({ delta, time }: Frame) {
      if (finished) return;
      secondsLeft = Math.max(0, secondsLeft - delta);
      if (SCREENS[screenIndex] === "oxygen") {
        oxygen = Math.max(3, oxygen - delta * 0.5);
      }
      // Twice a second is plenty for a clock face.
      const beat = Math.floor(time / 500);
      if (beat === drawnAt || SCREENS[screenIndex] === "grandfather") return;
      drawnAt = beat;
      texture.redraw();
    },
  };
}
