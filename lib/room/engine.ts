import * as THREE from "three";
import { buildArcade } from "./arcade";
import { buildCabinet } from "./cabinet";
import { drawEscapeCard } from "./card";
import { buildClock } from "./clock";
import { buildDoor } from "./door";
import { MOVES } from "./hustlebot";
import { buildInk } from "./ink";
import { buildKiosk } from "./kiosk";
import { canvasTexture, ease, wrapAngle, type Frame } from "./kit";
import { buildShell, DOOR_Z } from "./shell";
import {
  cameraLabel,
  INITIAL_UI,
  LOCKS,
  VIEW_NAMES,
  VIEWS,
  type LockId,
  type RoomFonts,
  type RoomHandle,
  type RoomUi,
  type Stroke,
  type ViewId,
} from "./types";
import { buildWaiver } from "./waiver";

export type RoomOptions = {
  /** The canvas is added here and fills it. */
  container: HTMLElement;
  /** Follows the pointer and names what it's over. */
  tag: HTMLElement;
  /** The box the deadbolt camera is drawn into. */
  inset: HTMLElement;
  fonts: RoomFonts;
  /** The visitor asked for reduced motion. */
  still: boolean;
  day: boolean;
  view: ViewId;
  onChange: (ui: RoomUi) => void;
};

type CameraSpot = {
  from: THREE.Vector3;
  at: THREE.Vector3;
  fov: number;
  /** How far the subject shifts right, to clear the text on wide screens. */
  shift: number;
};

type Progress = {
  locks: LockId[];
  signature: Stroke[];
  elapsed: number;
  beatHustleBot: boolean;
};

const STORAGE_KEY = "escape-room";
const IDLE_AFTER = 4500;
const PHONE = 900;

const UNLOCKED: Record<LockId, [event: string, lock: string]> = {
  clock: ["Midnight.", "The gold lock is open."],
  arcade: ["It lost.", "The blue lock is open."],
  kiosk: ["Fixed.", "The red lock is open."],
  waiver: ["Signed.", "The purple lock is open."],
};

const DENIED = [
  "Access denied.",
  "Still denied.",
  "It’s a closed network. That’s the whole idea.",
  "You don’t give up easily. I like that in a teammate.",
];

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function cameraSpots(): Record<ViewId, CameraSpot> {
  const spot = (
    from: THREE.Vector3,
    at: THREE.Vector3,
    fov: number,
    shift: number,
  ) => ({ from, at, fov, shift });
  return {
    room: spot(vec(-2.75, 2.62, 2.75), vec(0.98, 1.12, -2.3), 58, 0.065),
    clock: spot(vec(0.75, 1.72, -0.75), vec(1.12, 1.86, -3), 46, 0.18),
    arcade: spot(vec(0.42, 1.62, -0.42), vec(-0.36, 1.06, -2.6), 50, 0.17),
    kiosk: spot(vec(-0.2, 1.62, 1), vec(2.45, 1.13, -1), 47, 0.2),
    waiver: spot(vec(0.56, 1.5, -1.55), vec(0.74, 1.06, -2.5), 40, 0.17),
    cabinet: spot(vec(1.05, 1.5, -0.75), vec(2.42, 0.98, -2.5), 50, 0.18),
    door: spot(vec(-0.35, 1.5, 0.95), vec(3, 1.38, DOOR_Z - 0.05), 50, 0.18),
  };
}

function readProgress(): Progress | null {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
  } catch {
    return null;
  }
}

function writeProgress(progress: Progress | null) {
  try {
    if (progress) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode); progress lasts this page.
  }
}

async function loadFonts(fonts: RoomFonts) {
  await Promise.all(
    [
      `800 60px ${fonts.display}`,
      `700 60px ${fonts.hand}`,
      `600 30px ${fonts.mono}`,
      `400 60px ${fonts.kioskSign}`,
      `600 60px ${fonts.kioskText}`,
      `700 60px ${fonts.kioskText}`,
    ].map((font) => document.fonts.load(font).catch(() => [])),
  );
}

/** Without a graphics card the room crawls, and the still is nicer. */
function drawsInSoftware(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
  return /swiftshader|llvmpipe|basic render/i.test(String(name));
}

/** Lets the page respond between slow steps of building the room. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Builds the room. Rejects when the browser can't draw it. */
export async function createRoom(options: RoomOptions): Promise<RoomHandle> {
  const { container, tag, inset, fonts, still } = options;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  if (drawsInSoftware(renderer.getContext())) {
    renderer.dispose();
    throw new Error("No graphics hardware to draw the room with");
  }
  await loadFonts(fonts);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  container.append(canvas);

  const listeners = new AbortController();
  const { signal } = listeners;
  const timers = new Set<number>();
  const later = (run: () => void, delay: number) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      run();
    }, delay);
    timers.add(timer);
    return timer;
  };

  /* State shared with React ---------------------------------------------- */

  let ui: RoomUi = { ...INITIAL_UI, view: options.view };
  const update = (change: Partial<RoomUi>) => {
    ui = { ...ui, ...change };
    options.onChange(ui);
  };
  const note = (view: Exclude<ViewId, "room">, text: string) =>
    update({ notes: { ...ui.notes, [view]: text } });
  const locksOpen = () => LOCKS.filter((lock) => ui.locks[lock]).length;

  /* Scene ---------------------------------------------------------------- */

  const scene = new THREE.Scene();
  const dusk = new THREE.Color("#050607");
  const fog = new THREE.Fog(dusk, 7, 14);
  scene.background = dusk;
  scene.fog = fog;

  const { rightWall, ceiling } = buildShell(scene);
  await breathe();
  const clock = buildClock(scene, fonts, (lock) => ui.locks[lock]);
  await breathe();
  const arcade = buildArcade(scene, fonts, still);
  await breathe();
  const waiver = buildWaiver(scene, fonts);
  buildCabinet(scene, fonts);
  await breathe();
  const kiosk = buildKiosk(scene, rightWall, fonts, still);
  await breathe();
  const door = buildDoor(scene, rightWall, fonts);
  const ink = buildInk(scene, rightWall, fonts);
  await breathe();

  const ambient = new THREE.HemisphereLight();
  const ceilingLight = new THREE.DirectionalLight("#fff3e2", 0);
  ceilingLight.position.set(-3, 2.8, 4);
  scene.add(ambient, ceilingLight);

  const torch = new THREE.SpotLight("#ffe9cf", 0, 14, 0.25, 0.55, 1.7);
  torch.castShadow = true;
  torch.shadow.mapSize.set(1024, 1024);
  torch.shadow.bias = -0.0004;
  torch.shadow.normalBias = 0.02;
  torch.shadow.camera.near = 0.2;
  // The uneven rings a real reflector throws.
  torch.map = canvasTexture(512, 512, (ctx, size) => {
    const beam = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    beam.addColorStop(0, "#ffffff");
    beam.addColorStop(0.42, "#e9e4da");
    beam.addColorStop(0.5, "#ffffff");
    beam.addColorStop(0.72, "#cfc8bd");
    beam.addColorStop(1, "#5b5148");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, size, size);
  });
  scene.add(torch, torch.target);

  /* Cameras -------------------------------------------------------------- */

  const spots = cameraSpots();
  const camera = new THREE.PerspectiveCamera(52, 1.6, 0.05, 30);
  const heading = vec(0, 0, 0);
  let width = 1;
  let height = 1;
  let phone = false;
  let cutAt = -Infinity;

  /** Points the camera. It settles in slightly after each cut. */
  const frameShot = (secondsSinceCut = Infinity) => {
    const { from, at, fov, shift } = spots[ui.view];
    const wide = ui.view === "room";
    const settle = still ? 0 : Math.exp(-secondsSinceCut * 2.2) * 0.16;
    heading.copy(at).sub(from).normalize();
    camera.position
      .copy(from)
      .addScaledVector(heading, -settle * (wide ? 0.4 : 1));
    camera.lookAt(at);
    camera.fov = phone ? (wide ? 64 : 52) : fov;
    camera.aspect = width / height;
    if (phone) camera.clearViewOffset();
    else {
      camera.setViewOffset(
        width,
        height,
        -shift * width,
        -0.02 * height,
        width,
        height,
      );
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  /** 0 is full quality. Each step trades detail for frame rate. */
  let economy = 0;
  const resize = () => {
    phone = window.innerWidth < PHONE;
    ({ width, height } = container.getBoundingClientRect());
    const sharpest = [phone ? 1.5 : 1.6, 1, 0.75][economy];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, sharpest));
    renderer.setSize(width, height, false);
    spots.room.at.copy(phone ? vec(1.3, 1.3, -2.1) : vec(0.98, 1.12, -2.3));
    frameShot();
  };

  /* Pointing ------------------------------------------------------------- */

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const aim = vec(1, 1.4, -2.9);
  const target = vec(1, 1.4, -2.9);
  let aimedAt = -Infinity;
  const solids: THREE.Object3D[] = [];
  scene.traverse((object) => {
    if (
      object instanceof THREE.Mesh &&
      !(object.material instanceof THREE.ShaderMaterial)
    ) {
      solids.push(object);
    }
  });

  const cast = (
    event: PointerEvent | MouseEvent,
    objects: THREE.Object3D[],
  ) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      ((rect.top - event.clientY) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(objects, false)[0];
  };

  const shine = (event: PointerEvent | MouseEvent) => {
    aimedAt = performance.now();
    const hit = cast(event, solids);
    if (hit) target.copy(hit.point);
    return hit?.object.userData as
      { view?: ViewId; plug?: boolean } | undefined;
  };

  /** Dragging belongs to the page unless there's something to draw or wind. */
  const updateTouch = () => {
    const hands =
      (ui.view === "waiver" && !waiver.signed) ||
      (ui.view === "clock" && clock.canWind);
    canvas.style.touchAction = hands ? "none" : "pan-y";
  };

  /* The four locks ------------------------------------------------------- */

  let startedAt = performance.now();
  let beatHustleBot = false;
  let insetUntil = 0;
  let flash = 0;

  const save = () =>
    writeProgress({
      locks: LOCKS.filter((lock) => ui.locks[lock]),
      signature: waiver.strokes,
      elapsed: performance.now() - startedAt,
      beatHustleBot,
    });

  const unlock = (lock: LockId) => {
    if (ui.locks[lock]) return;
    const [event, result] = UNLOCKED[lock];
    if (ui.view !== "door") {
      door.watch(lock);
      insetUntil = performance.now() + 3600;
      update({ inset: `${event} ${result}` });
    }
    later(
      () => {
        door.unlock(lock);
        flash = 1;
        update({ locks: { ...ui.locks, [lock]: true } });
        const all = locksOpen() === LOCKS.length;
        if (all) note("door", "Nothing’s holding it now.");
        clock.say(all ? "All four. Go push the door." : result);
        save();
      },
      still ? 0 : 650,
    );
  };

  const go = (view: ViewId) => {
    if (view === ui.view) return;
    cutAt = performance.now();
    aimedAt = -Infinity;
    tag.hidden = true;
    if (view === "door") insetUntil = 0;
    update({ view, inset: view === "door" ? null : ui.inset });
    if (view !== "room") {
      target.copy(spots[view].at);
      aim.copy(target);
    }
    frameShot(0);
    updateTouch();
  };

  const midnight = () => {
    flash = 1.6;
    note("clock", clock.describe());
    updateTouch();
    unlock("clock");
  };

  const setPower = (on: boolean) => {
    arcade.setPower(on);
    update({ arcade: { unplugged: !on, canUnplug: true } });
    if (on) {
      note("arcade", "It’s back, and it remembers how you play.");
      return;
    }
    note(
      "arcade",
      "That counts. The real one is harder to stop: it has beaten players from the top 1%.",
    );
    unlock("arcade");
  };

  const play = (move: number) => {
    if (arcade.unplugged) return;
    const { you, bot, outcome, match, score } = arcade.play(move);
    const mine = MOVES[you].toLowerCase();
    const its = MOVES[bot].toLowerCase();
    const result = {
      tie: `You both chose ${mine}. Nobody gets it.`,
      win: `Your ${mine} beat its ${its}.`,
      loss: `Its ${its} beat your ${mine}.`,
    }[outcome];
    flash = 0.35;

    if (match === "you") {
      beatHustleBot = true;
      note(
        "arcade",
        `${result} You beat HustleBot! It can lose. It just doesn’t do it often.`,
      );
      unlock("arcade");
    } else if (match === "bot") {
      note(
        "arcade",
        `${result} That’s the match. Go again, or find another way to make it lose. It does have a power cord.`,
      );
      update({ arcade: { ...ui.arcade, canUnplug: true } });
    } else {
      note(
        "arcade",
        `${result} ${score.you} to ${score.bot}, and it has already locked in its next move.`,
      );
    }
  };

  const seal = (signature?: Stroke[]) => {
    if (waiver.signed) return;
    waiver.seal(signature);
    update({ signed: true });
    note(
      "waiver",
      "Signed and locked. Nobody can change version 3 now, including me.",
    );
    updateTouch();
    unlock("waiver");
  };

  const reportTheDoor = () => {
    update({ kiosk: "reporting" });
    note("kiosk", "Reporting it now.");
    kiosk.askFromCamera("The door is stuck.", camera);
    later(
      () => kiosk.show("Filed as one ticket", "with 5 others who want out"),
      900,
    );
    later(() => {
      kiosk.show("Fixed", "and everyone in line hears back");
      kiosk.finishHelping(performance.now());
      update({ kiosk: "done" });
      note("kiosk", "You reported it, and everyone who was stuck heard back.");
      unlock("kiosk");
    }, 2900);
  };

  const nextInLine = () => {
    if (kiosk.busy) return;
    if (ui.kiosk === "turn") {
      reportTheDoor();
      return;
    }
    if (ui.kiosk !== "waiting" || !kiosk.serveNext()) return;
    const ahead = kiosk.peopleAhead;
    if (ahead === 0) update({ kiosk: "turn" });
    note("kiosk", ahead ? `You’re number ${ahead + 1} in line.` : "Your turn.");
  };

  const pushDoor = () => {
    if (ui.escape) return;
    const left = LOCKS.length - locksOpen();
    if (left > 0) {
      note("door", `It won’t move. ${left} lock${left === 1 ? "" : "s"} left.`);
      return;
    }
    door.open();
    clock.finish();
    writeProgress(null);
    const seconds = Math.floor((performance.now() - startedAt) / 1000);
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    update({
      escape: {
        time,
        how: beatHustleBot
          ? "beat HustleBot fair and square"
          : "unplugged an AI",
        card: drawEscapeCard(time, waiver.strokes, fonts),
      },
    });
  };

  /* Input ---------------------------------------------------------------- */

  let grab: { kind: "pen" } | { kind: "hands"; angle: number } | null = null;
  let sealTimer = 0;
  const handAngle = (uv: THREE.Vector2) =>
    Math.atan2(uv.x - 0.5, (uv.y - 0.5) * (9 / 16));

  const listen = <K extends keyof HTMLElementEventMap>(
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => canvas.addEventListener(type, handler, { signal });

  listen("pointerdown", (event) => {
    if (ui.view === "waiver" && !waiver.signed) {
      const uv = cast(event, [waiver.paper])?.uv;
      if (uv) {
        window.clearTimeout(sealTimer);
        waiver.penDown(uv);
        grab = { kind: "pen" };
      }
    } else if (ui.view === "clock" && clock.canWind) {
      const uv = cast(event, [clock.face])?.uv;
      if (uv) grab = { kind: "hands", angle: handAngle(uv) };
    }
    if (grab) canvas.setPointerCapture(event.pointerId);
  });

  listen("pointermove", (event) => {
    if (grab?.kind === "pen") {
      const uv = cast(event, [waiver.paper])?.uv;
      if (uv) waiver.penMove(uv);
    } else if (grab?.kind === "hands") {
      const uv = cast(event, [clock.face])?.uv;
      if (uv) {
        const angle = handAngle(uv);
        const turned = wrapAngle(angle - grab.angle);
        grab.angle = angle;
        if (clock.wind((turned / (Math.PI * 2)) * 60)) {
          grab = null;
          midnight();
        }
      }
    }
    if (event.pointerType !== "mouse") return;

    const over = shine(event);
    const view = over?.view;
    const elsewhere = view !== undefined && view !== ui.view;
    const onPlug = ui.view === "arcade" && over?.plug;
    const usable =
      elsewhere ||
      onPlug ||
      (view === ui.view && (view === "kiosk" || view === "door"));
    canvas.style.cursor = usable
      ? "pointer"
      : ui.view === "clock" && view === "clock" && clock.canWind
        ? "grab"
        : "crosshair";

    tag.hidden = !elsewhere && !onPlug;
    if (onPlug) {
      tag.textContent = arcade.unplugged ? "Plug it back in" : "Pull the plug";
    } else if (elsewhere) {
      tag.textContent = `${cameraLabel(view)} ${VIEW_NAMES[view]}`;
    }
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(event.clientX - rect.left + 18, width - 230);
    const y = event.clientY - rect.top + (onPlug ? -44 : 18);
    tag.style.transform = `translate(${x}px, ${y}px)`;
  });

  const letGo = () => {
    if (grab?.kind === "pen" && waiver.readyToSeal) {
      // Leave a moment for the next letter before locking the page.
      window.clearTimeout(sealTimer);
      sealTimer = later(() => seal(), 900);
    }
    grab = null;
  };
  listen("pointerup", letGo);
  listen("pointercancel", letGo);
  listen("pointerleave", () => {
    tag.hidden = true;
  });

  listen("click", (event) => {
    const over = shine(event);
    if (!over?.view) return;
    if (over.view !== ui.view) go(over.view);
    else if (over.plug) {
      setPower(arcade.unplugged);
      tag.hidden = true;
    } else if (over.view === "kiosk") nextInLine();
    else if (over.view === "door") pushDoor();
  });

  // The clock on your escape starts when you first reach for something.
  const begin = () => {
    if (locksOpen() === 0) startedAt = performance.now();
  };
  window.addEventListener("pointermove", begin, { once: true, signal });
  window.addEventListener("pointerdown", begin, { once: true, signal });

  /* Frame loop ----------------------------------------------------------- */

  let onScreen = true;
  let day = options.day;
  let daylight = day ? 1 : 0;
  let previous = performance.now();
  let animation = 0;
  let sampled = 0;
  let sampleTime = 0;
  const scratch = vec(0, 0, 0);

  /** Drops quality on machines that can't hold a smooth frame rate. */
  const watchFrameRate = (elapsed: number) => {
    if (economy === 2 || elapsed > 0.25) return;
    sampled += 1;
    sampleTime += elapsed;
    if (sampled < 90) return;
    if (sampleTime / sampled > 1 / 38) {
      economy += 1;
      torch.castShadow = false;
      resize();
    }
    sampled = 0;
    sampleTime = 0;
  };

  const moveLight = (time: number, delta: number) => {
    const idle = time - aimedAt > IDLE_AFTER;
    if (idle && !still) {
      const t = time / 1000;
      if (ui.view === "room") {
        const sweep = Math.sin(t * 0.42 - 0.4);
        target.set(
          1.05 + 1.75 * sweep,
          1.55 + 0.75 * Math.sin(t * 0.67 + 0.4),
          -2.9 + Math.max(0, sweep - 0.55) * 3.4,
        );
      } else {
        target.copy(spots[ui.view].at);
        target.x += Math.sin(t * 0.6) * 0.16;
        target.y += Math.sin(t * 0.9) * 0.12;
      }
    }
    aim.lerp(target, 1 - Math.exp(-delta * (idle ? 3 : 14)));

    torch.position
      .copy(camera.position)
      .add(scratch.set(0.18, -0.22, 0).applyQuaternion(camera.quaternion));
    torch.target.position.copy(aim);
    torch.target.updateMatrixWorld();
    torch.angle = ui.view === "room" ? 0.25 : 0.3;
    ink.shared.torch.value.copy(torch.position);
    ink.shared.direction.value.copy(aim).sub(torch.position).normalize();
    ink.shared.outer.value = Math.cos(torch.angle * 1.05);
    ink.shared.inner.value = Math.cos(torch.angle * 0.62);
    return !idle;
  };

  const setHouseLights = (delta: number) => {
    daylight = ease(daylight, day ? 1 : 0, delta * (still ? 60 : 7));
    flash = Math.max(0, flash - delta * 1.8);
    const d = daylight;
    ambient.intensity = 0.34 + d * 3.1 + flash * 0.9;
    ambient.color.setRGB(0.42 + d * 0.58, 0.5 + d * 0.47, 1 - d * 0.1);
    ambient.groundColor.setRGB(
      0.08 + d * 0.5,
      0.05 + d * 0.47,
      0.035 + d * 0.42,
    );
    ceilingLight.intensity = d * 1.6;
    const reach = { room: 1, waiver: 0.045 }[ui.view as string] ?? 0.13;
    torch.intensity = (250 - d * 215) * reach;
    ceiling.color.setRGB(0.024 + d * 0.6, 0.027 + d * 0.6, 0.03 + d * 0.56);
    ceiling.emissive.setRGB(d * 0.35, d * 0.35, d * 0.33);
    fog.color.setRGB(0.012 + d * 0.5, 0.014 + d * 0.5, 0.016 + d * 0.48);
    fog.near = 7 + d * 8;
    fog.far = 14 + d * 20;
    ink.shared.day.value = d;
  };

  const drawInset = () => {
    const box = inset.getBoundingClientRect();
    const rect = canvas.getBoundingClientRect();
    if (box.width === 0) return;
    const x = box.left - rect.left;
    const y = rect.bottom - box.bottom;
    door.boltCamera.aspect = box.width / box.height;
    door.boltCamera.updateProjectionMatrix();
    renderer.setViewport(x, y, box.width, box.height);
    renderer.setScissor(x, y, box.width, box.height);
    renderer.setScissorTest(true);
    const intensity = ambient.intensity;
    ambient.intensity = 3;
    renderer.render(scene, door.boltCamera);
    ambient.intensity = intensity;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
  };

  const draw = (time: number) => {
    animation = requestAnimationFrame(draw);
    const elapsed = (time - previous) / 1000;
    previous = time;
    if (!onScreen) return;
    watchFrameRate(elapsed);

    const delta = Math.min(0.05, Math.max(0, elapsed));
    const sinceCut = (time - cutAt) / 1000;
    if (sinceCut < 4) frameShot(Math.max(0, sinceCut));
    const visitorIsAiming = moveLight(time, delta);
    setHouseLights(delta);

    const frame: Frame = { time, delta, view: ui.view, camera, aim, still };
    clock.tick(frame);
    arcade.tick(frame);
    kiosk.tick(frame);
    door.tick(frame);
    ink.tick(frame, visitorIsAiming);

    renderer.render(scene, camera);
    if (ui.inset) {
      if (time > insetUntil) update({ inset: null });
      else drawInset();
    }
  };

  /* Start ---------------------------------------------------------------- */

  const progress = readProgress();
  if (progress?.locks.length) {
    startedAt = performance.now() - progress.elapsed;
    beatHustleBot = progress.beatHustleBot;
    const locks = { ...ui.locks };
    progress.locks.forEach((lock) => {
      locks[lock] = true;
      door.unlock(lock, true);
    });
    ui = { ...ui, locks };
    if (locks.waiver) {
      waiver.seal(progress.signature);
      ui.signed = true;
      ui.notes = { ...ui.notes, waiver: "Signed and locked." };
    }
    if (locks.clock) clock.setMidnight();
    if (locks.kiosk) {
      kiosk.skipTheWait();
      ui.kiosk = "done";
      ui.notes = {
        ...ui.notes,
        kiosk: "You reported it, and everyone who was stuck heard back.",
      };
    }
    clock.say(
      locksOpen() === LOCKS.length
        ? "All four. Go push the door."
        : "Welcome back.",
    );
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  });
  visibility.observe(container);
  window.addEventListener(
    "pagehide",
    () => {
      if (locksOpen() > 0 && !ui.escape) save();
    },
    { signal },
  );

  resize();
  if (ui.view !== "room") {
    target.copy(spots[ui.view].at);
    aim.copy(target);
  }
  updateTouch();
  await renderer.compileAsync(scene, camera);
  previous = performance.now();
  options.onChange(ui);
  animation = requestAnimationFrame(draw);

  return {
    go,
    play,
    nextInLine,
    pushDoor,
    setDay(next) {
      day = next;
    },
    nextScreen() {
      clock.nextScreen();
      note("clock", clock.describe());
      updateTouch();
    },
    addTime() {
      if (clock.addTime()) midnight();
    },
    togglePower() {
      setPower(arcade.unplugged);
    },
    cutTheLine() {
      if (kiosk.busy) return;
      kiosk.cutTheLine(performance.now());
      note(
        "kiosk",
        `Everybody saw that. You’re still number ${kiosk.peopleAhead + 1}.`,
      );
    },
    signWithAnX() {
      seal([
        [
          [120, 520],
          [190, 590],
        ],
        [
          [190, 520],
          [120, 590],
        ],
      ]);
    },
    tryKeypad() {
      flash = 0.3;
      const next = DENIED.indexOf(ui.notes.cabinet) + 1;
      note("cabinet", DENIED[Math.min(next, DENIED.length - 1)]);
    },
    dispose() {
      if (locksOpen() > 0 && !ui.escape) save();
      cancelAnimationFrame(animation);
      timers.forEach((timer) => window.clearTimeout(timer));
      listeners.abort();
      resizeObserver.disconnect();
      visibility.disconnect();
      arcade.dispose();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        const material = object.material as THREE.Material & {
          map?: THREE.Texture | null;
          uniforms?: { map?: { value: THREE.Texture } };
        };
        material.map?.dispose();
        material.uniforms?.map?.value.dispose();
        material.dispose();
      });
      torch.map?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

export function isView(value: string | null): value is ViewId {
  return VIEWS.includes(value as ViewId);
}
