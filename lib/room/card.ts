import { LOCK_COLORS, LOCKS, type RoomFonts, type Stroke } from "./types";
import { drawStrokes } from "./waiver";

/** The shareable card: your time, the four locks and your own signature. */
export function drawEscapeCard(
  time: string,
  signature: Stroke[],
  fonts: RoomFonts,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#ff5c35";
  ctx.fillRect(0, 0, 1200, 675);
  ctx.fillStyle = "#f04f29";
  ctx.font = `800 520px ${fonts.display}`;
  ctx.textAlign = "right";
  ctx.fillText("OUT", 1230, 470);

  ctx.textAlign = "left";
  ctx.fillStyle = "#171a1c";
  ctx.font = `800 84px ${fonts.display}`;
  ctx.fillText("I escaped", 70, 140);
  ctx.fillText("Matthew’s portfolio.", 70, 232);
  ctx.font = `800 150px ${fonts.display}`;
  ctx.fillText(time, 64, 430);
  ctx.font = `600 30px ${fonts.display}`;
  ctx.fillText("matthewmercado.dev", 70, 610);
  LOCKS.forEach((lock, index) => {
    ctx.fillStyle = "#171a1c";
    ctx.fillRect(70 + index * 62, 472, 48, 48);
    ctx.fillStyle = LOCK_COLORS[lock];
    ctx.fillRect(78 + index * 62, 480, 32, 32);
  });

  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(700, 410, 430, 200);
  ctx.strokeStyle = "#171a1c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(730, 570);
  ctx.lineTo(1100, 570);
  ctx.stroke();

  const points = signature.flat();
  if (points.length > 0) {
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const scale = Math.min(
      340 / Math.max(1, Math.max(...xs) - left),
      125 / Math.max(1, Math.max(...ys) - top),
      1.6,
    );
    drawStrokes(
      ctx,
      signature.map((stroke) =>
        stroke.map(([x, y]) => [
          745 + (x - left) * scale,
          435 + (y - top) * scale,
        ]),
      ),
      6,
    );
  }
  return canvas.toDataURL("image/png");
}
