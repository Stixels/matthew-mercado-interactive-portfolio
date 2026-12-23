import Link from "next/link";
import type { ReactNode } from "react";
import type { LockId, RoomHandle, RoomUi, ViewId } from "@/lib/room/types";
import { LOCK_COLORS, LOCKS } from "@/lib/room/types";
import { CONTACT_EMAIL } from "@/lib/site";
import ScrambledWord from "./ScrambledWord";

const RIDDLES: Record<LockId, string> = {
  clock: "Opens at midnight",
  arcade: "Opens when HustleBot loses",
  kiosk: "Opens when someone reports it",
  waiver: "Opens for signed guests",
};

type PanelProps = {
  ui: RoomUi;
  room: RoomHandle | null;
  go: (view: ViewId) => void;
  /** False when the browser can't draw the room. */
  playable: boolean;
};

/** The text and controls beside the picture, for whichever camera is on. */
export default function RoomPanel({ ui, room, go, playable }: PanelProps) {
  const back = (
    <button type="button" className="er-link" onClick={() => go("room")}>
      Back to the room
    </button>
  );
  const caseFile = (id: string, label = "Open the case file") => (
    <div className="er-actions">
      <Link className="er-button" href={`/projects/${id}`}>
        {label}
      </Link>
      {back}
    </div>
  );

  switch (ui.view) {
    case "room":
      return (
        <div className="er-panel er-panel-home">
          <h1>
            I build full-stack software for <ScrambledWord />
          </h1>
          <p>
            I’m a full-stack engineer in Maryland, nine years in. Everything in
            this room is something I made.
            {playable && (
              <span className="er-hand">
                {" "}
                The door has four locks.{" "}
                <span className="er-mouse">Move your light around.</span>
                <span className="er-touch">Tap to aim your light.</span>
              </span>
            )}
          </p>
          <div className="er-actions">
            <a className="er-button" href={`mailto:${CONTACT_EMAIL}`}>
              Start a conversation
            </a>
            <a className="er-link" href="#work">
              Skip to the work
            </a>
          </div>
        </div>
      );

    case "clock":
      return (
        <Panel title="Escape Director">
          <p>
            That screen is the product. Escape Director runs the clock, clues,
            puzzles and props for an escape room, on any screen the venue
            designs. It has run 7,900+ live games. Right now, you’re the game
            master.
          </p>
          <div className="er-controls">
            <button type="button" onClick={room?.nextScreen}>
              Change the screen
            </button>
            <button type="button" onClick={room?.addTime}>
              +5 minutes
            </button>
          </div>
          <Note>{ui.notes.clock}</Note>
          {caseFile("escape-director")}
        </Panel>
      );

    case "arcade":
      return (
        <Panel title="HustleBot">
          <p>
            I set out to make a practice opponent for the fighting game Your
            Only Move Is HUSTLE. It kept improving by playing itself, 2.42
            million games so far, and became too strong for a public release. It
            shipped privately to competitive players. Here’s a tiny version.
          </p>
          {!ui.arcade.unplugged && (
            <div className="er-controls" role="group" aria-label="Your move">
              {["Strike", "Block", "Throw"].map((move, index) => (
                <button
                  key={move}
                  type="button"
                  onClick={() => room?.play(index)}
                >
                  {move}
                </button>
              ))}
            </div>
          )}
          <Note>{ui.notes.arcade}</Note>
          {ui.arcade.canUnplug && (
            <div className="er-controls">
              <button type="button" onClick={room?.togglePower}>
                {ui.arcade.unplugged ? "Plug it back in" : "Pull the plug"}
              </button>
            </div>
          )}
          {caseFile("hustlebot")}
        </Panel>
      );

    case "kiosk":
      return (
        <Panel title="Wicket">
          <p>
            A free, open-source support chat for your app. It answers from your
            docs, passes the rest to your team, and tells everyone who reported
            a bug when it’s fixed. Escape Director runs its support on it.
          </p>
          {(ui.kiosk === "waiting" || ui.kiosk === "turn") && (
            <div className="er-controls">
              <button type="button" onClick={room?.nextInLine}>
                {ui.kiosk === "turn" ? "Report a stuck door" : "Next, please"}
              </button>
              {ui.kiosk === "waiting" && (
                <button type="button" onClick={room?.cutTheLine}>
                  Cut the line
                </button>
              )}
            </div>
          )}
          <Note>{ui.notes.kiosk}</Note>
          {caseFile("wicket")}
        </Panel>
      );

    case "waiver":
      return (
        <Panel title="Waiver Director">
          <p>
            Every escape room starts with a signature. Guests sign on their
            phone before they arrive, staff see who’s covered, and each
            signature stays tied to the version that was signed.
          </p>
          <Note>{ui.notes.waiver}</Note>
          {!ui.signed && (
            <div className="er-controls">
              <button type="button" onClick={room?.signWithAnX}>
                Just sign with an X
              </button>
            </div>
          )}
          {caseFile("waiver-director")}
        </Panel>
      );

    case "cabinet":
      return (
        <Panel title="AI agent tooling">
          <p>
            At the U.S. Department of Defense I build the tools an AI assistant
            uses to get work done, plus an offline coding IDE for agents. I
            built 3 of the 4 production MCP servers, and they handle thousands
            of tool calls a month.
          </p>
          <div className="er-controls">
            <button type="button" onClick={room?.tryKeypad}>
              Try the keypad
            </button>
          </div>
          <Note>{ui.notes.cabinet}</Note>
          {caseFile("ai-agent-platform", "Read what I can share")}
        </Panel>
      );

    case "door":
      if (ui.escape) {
        return (
          <Panel title="You’re out.">
            <p>
              It took you {ui.escape.time}. You signed the waiver, waited your
              turn, moved time forward and {ui.escape.how}. We’d work well
              together.
            </p>
            {/* A canvas drawing, so there's nothing for next/image to do. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="er-card"
              src={ui.escape.card}
              alt="Your escape card, with your time and signature"
              width={1200}
              height={675}
            />
            <div className="er-actions">
              <a
                className="er-button"
                href={`mailto:${CONTACT_EMAIL}?subject=I%20escaped`}
              >
                Tell me you escaped
              </a>
              <a
                className="er-link"
                href={ui.escape.card}
                download="i-escaped.png"
              >
                Save your card
              </a>
            </div>
          </Panel>
        );
      }
      return (
        <Panel title="Four locks">
          <ul className="er-riddles">
            {LOCKS.map((lock) => (
              <li
                key={lock}
                className={ui.locks[lock] ? "is-open" : ""}
                style={{ "--lock": LOCK_COLORS[lock] } as React.CSSProperties}
              >
                <button type="button" onClick={() => go(lock)}>
                  {RIDDLES[lock]}
                  {ui.locks[lock] && <span className="sr-only"> (open)</span>}
                </button>
              </li>
            ))}
          </ul>
          <Note>
            {ui.notes.door || (
              <>
                In a hurry?{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>Just email me.</a>
              </>
            )}
          </Note>
          <div className="er-actions">
            <button
              type="button"
              className="er-button"
              onClick={room?.pushDoor}
            >
              {LOCKS.every((lock) => ui.locks[lock])
                ? "Push the door"
                : "Try the door"}
            </button>
            {back}
          </div>
        </Panel>
      );
  }
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="er-panel">
      <h2 tabIndex={-1}>{title}</h2>
      {children}
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="er-note" aria-live="polite">
      {children}
    </p>
  );
}
