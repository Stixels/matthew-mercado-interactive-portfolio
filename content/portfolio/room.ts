import { cameraLabel, type ViewId } from "@/lib/room/types";
import type { ProjectId } from "./types";

type Place = {
  /** The camera that shows this project, and where "back" returns to. */
  view: ViewId;
  /** What it is in the room, as the camera would label it. */
  object: string;
  accent: string;
};

/** Where each project lives in the escape room on the homepage. */
const places: Record<ProjectId, Place> = {
  "escape-director": {
    view: "clock",
    object: "The clock on the wall",
    accent: "#ffc35c",
  },
  wicket: { view: "kiosk", object: "The kiosk", accent: "#ffc62b" },
  hustlebot: {
    view: "arcade",
    object: "The arcade cabinet",
    accent: "#58d5ff",
  },
  "ai-agent-platform": {
    view: "cabinet",
    object: "The locked cabinet",
    accent: "#5fe39a",
  },
  "waiver-director": {
    view: "waiver",
    object: "The clipboard",
    accent: "#8f83ff",
  },
  "web-design": { view: "clock", object: "The screen", accent: "#58a6ff" },
  hardware: { view: "door", object: "The door", accent: "#ff5c35" },
  portfolio: { view: "room", object: "The room", accent: "#ff5c35" },
};

export function getPlace(id: ProjectId) {
  const place = places[id];
  return {
    ...place,
    camera: cameraLabel(place.view),
    cover: `/room/cover-${id}.webp`,
    href: place.view === "room" ? "/" : `/?cam=${place.view}`,
  };
}
