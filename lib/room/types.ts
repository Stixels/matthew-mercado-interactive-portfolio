/** The cameras a visitor can switch between. Order matches the CAM numbers. */
export const VIEWS = [
  "room",
  "clock",
  "arcade",
  "kiosk",
  "waiver",
  "cabinet",
  "door",
] as const;

export type ViewId = (typeof VIEWS)[number];

/** The four deadbolts on the exit, top to bottom. */
export const LOCKS = ["clock", "arcade", "kiosk", "waiver"] as const;

export type LockId = (typeof LOCKS)[number];

export const LOCK_COLORS: Record<LockId, string> = {
  clock: "#ffc35c",
  arcade: "#58d5ff",
  kiosk: "#ff5a45",
  waiver: "#8f83ff",
};

export const VIEW_NAMES: Record<ViewId, string> = {
  room: "The room",
  clock: "Escape Director",
  arcade: "HustleBot",
  kiosk: "Wicket",
  waiver: "Waiver Director",
  cabinet: "AI agent tooling",
  door: "Exit",
};

export function cameraLabel(view: ViewId) {
  return `CAM 0${VIEWS.indexOf(view) + 1}`;
}

export type Escape = { time: string; how: string; card: string };

/** Everything the panels beside the room need to render. */
export type RoomUi = {
  view: ViewId;
  locks: Record<LockId, boolean>;
  notes: Record<Exclude<ViewId, "room">, string>;
  arcade: { unplugged: boolean; canUnplug: boolean };
  kiosk: "waiting" | "turn" | "reporting" | "done";
  signed: boolean;
  /** Caption for the inset camera while a deadbolt slides open. */
  inset: string | null;
  escape: Escape | null;
};

export const INITIAL_UI: RoomUi = {
  view: "room",
  locks: { clock: false, arcade: false, kiosk: false, waiver: false },
  notes: {
    clock: "The vault countdown. Add five minutes if you need them.",
    arcade:
      "Strike beats throw, throw beats block, block beats strike. HustleBot has already locked in its move. First to three.",
    kiosk: "You’re number 4 in line.",
    waiver: "Draw your signature on the clipboard. It never leaves this page.",
    cabinet: "It all runs on a closed network.",
    door: "",
  },
  arcade: { unplugged: false, canUnplug: false },
  kiosk: "waiting",
  signed: false,
  inset: null,
  escape: null,
};

/** Font families as next/font names them, for drawing on canvas textures. */
export type RoomFonts = {
  display: string;
  hand: string;
  mono: string;
  kioskSign: string;
  kioskText: string;
};

export type Point = [number, number];
export type Stroke = Point[];

export type RoomHandle = {
  go(view: ViewId): void;
  setDay(day: boolean): void;
  nextScreen(): void;
  addTime(): void;
  play(move: number): void;
  togglePower(): void;
  nextInLine(): void;
  cutTheLine(): void;
  signWithAnX(): void;
  tryKeypad(): void;
  pushDoor(): void;
  dispose(): void;
};
