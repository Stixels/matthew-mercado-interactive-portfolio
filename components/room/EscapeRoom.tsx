"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  cameraLabel,
  INITIAL_UI,
  LOCK_COLORS,
  LOCKS,
  VIEW_NAMES,
  VIEWS,
  type RoomFonts,
  type RoomHandle,
  type ViewId,
} from "@/lib/room/types";
import RoomPanel from "./RoomPanel";

const DARK = "(prefers-color-scheme: dark)";

/** The light theme is the room with its lights on. */
function lightsAreOn() {
  const { theme } = document.documentElement.dataset;
  return theme ? theme === "light" : !window.matchMedia(DARK).matches;
}

/** Case files link back to their own camera with ?cam=, which is then tidied. */
function takeRequestedView() {
  const url = new URL(window.location.href);
  const requested = url.searchParams.get("cam");
  if (requested === null) return "room";
  url.searchParams.delete("cam");
  window.history.replaceState(window.history.state, "", url);
  return VIEWS.find((view) => view === requested) ?? "room";
}

/**
 * The homepage hero: an escape room seen through its security cameras.
 *
 * The page is complete without it. The 3D scene loads after the text, and if
 * the browser can't draw it, a still of the room stays in its place.
 */
export default function EscapeRoom({ fonts }: { fonts: RoomFonts }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const insetRef = useRef<HTMLDivElement>(null);
  const camerasRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<RoomHandle | null>(null);
  const [failed, setFailed] = useState(false);
  const [ui, setUi] = useState(INITIAL_UI);
  const [cuts, setCuts] = useState(0);

  useEffect(() => {
    const container = stageRef.current;
    const tag = tagRef.current;
    const inset = insetRef.current;
    if (!container || !tag || !inset) return;

    let cancelled = false;
    let handle: RoomHandle | null = null;
    const view = takeRequestedView();

    const start = async () => {
      const { createRoom } = await import("@/lib/room/engine");
      if (cancelled) return;
      handle = await createRoom({
        container,
        tag,
        inset,
        fonts,
        view,
        day: lightsAreOn(),
        still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onChange: (next) => {
          if (!cancelled) setUi(next);
        },
      });
      if (cancelled) handle.dispose();
      else setRoom(handle);
    };
    // Without WebGL the still stays up and the game's controls go away.
    start().catch(() => {
      if (!cancelled) setFailed(true);
    });

    return () => {
      cancelled = true;
      handle?.dispose();
      setRoom(null);
    };
  }, [fonts]);

  useEffect(() => {
    if (!room) return;
    const sync = () => room.setDay(lightsAreOn());
    const system = window.matchMedia(DARK);
    const theme = new MutationObserver(sync);
    theme.observe(document.documentElement, {
      attributeFilter: ["data-theme"],
    });
    system.addEventListener("change", sync);
    return () => {
      theme.disconnect();
      system.removeEventListener("change", sync);
    };
  }, [room]);

  const go = useCallback(
    (view: ViewId) => {
      room?.go(view);
      const section = sectionRef.current;
      if (section && section.getBoundingClientRect().top < -200) {
        section.scrollIntoView({ block: "start" });
      }
    },
    [room],
  );

  useEffect(() => {
    if (!room) return;
    const leave = (event: KeyboardEvent) => {
      if (event.key === "Escape") room.go("room");
    };
    window.addEventListener("keydown", leave);
    return () => window.removeEventListener("keydown", leave);
  }, [room]);

  // Cutting to another camera: a burst of static, then keep focus and the
  // camera buttons with the visitor.
  const [shown, setShown] = useState(ui.view);
  if (shown !== ui.view) {
    setShown(ui.view);
    if (room) setCuts(cuts + 1);
  }
  useEffect(() => {
    if (cuts === 0) return;
    const cameras = camerasRef.current;
    const button = cameras?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (cameras && button) {
      cameras.scrollTo({
        left:
          button.offsetLeft - (cameras.clientWidth - button.offsetWidth) / 2,
      });
    }
    if (document.activeElement === document.body) {
      sectionRef.current
        ?.querySelector<HTMLElement>(".er-panel h2")
        ?.focus({ preventScroll: true });
    }
  }, [cuts]);

  const open = LOCKS.filter((lock) => ui.locks[lock]).length;

  return (
    <section
      ref={sectionRef}
      className="er"
      data-view={ui.view}
      data-state={failed ? "still" : room ? "ready" : "loading"}
      aria-label="Matthew’s escape room"
    >
      <div className="er-view">
        <div className="er-still" />
        <div
          ref={stageRef}
          className="er-stage"
          role="img"
          aria-label="A dark escape room. An arcade cabinet, a clock, a clipboard, a locked cabinet, a kiosk with a line of customers and an exit door each open one of Matthew’s projects. The camera buttons do the same."
        />
        <div className="er-shade" />
        {cuts > 0 && <div key={cuts} className="er-static" />}
        <div ref={tagRef} className="er-tag" hidden />
        <div ref={insetRef} className="er-inset" hidden={!ui.inset}>
          <span aria-hidden="true">CAM 07</span>
          <b role="status">{ui.inset}</b>
        </div>
        <p className="er-feed" aria-hidden="true">
          <b>{cameraLabel(ui.view)}</b> Room: Portfolio
        </p>
      </div>

      <div className="er-panels">
        <div className="er-frame">
          <RoomPanel ui={ui} room={room} go={go} playable={!failed} />
        </div>
      </div>

      <div className="er-bar">
        <div className="er-frame">
          <div
            ref={camerasRef}
            className="er-cameras"
            role="group"
            aria-label="Cameras"
          >
            {VIEWS.map((view) => (
              <button
                key={view}
                type="button"
                aria-pressed={view === ui.view}
                onClick={() => go(view)}
              >
                {VIEW_NAMES[view]}
              </button>
            ))}
          </div>
          <p className="er-locks">
            <span>Locks open</span>
            {LOCKS.map((lock) => (
              <i
                key={lock}
                className={ui.locks[lock] ? "is-open" : ""}
                style={{ "--lock": LOCK_COLORS[lock] } as React.CSSProperties}
              />
            ))}
            <b>
              {open}/{LOCKS.length}
            </b>
          </p>
        </div>
      </div>
    </section>
  );
}
