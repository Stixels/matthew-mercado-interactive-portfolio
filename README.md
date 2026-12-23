# Matthew Mercado — Interactive Portfolio

A software engineering portfolio that opens on a 3D escape room, seen through its security cameras. Each object in the room is a project, and using it the way it's meant to be used opens one of four locks on the exit. Below the room, a plain list, about, experience and contact sections cover the same ground without playing.

## Local development

**Prerequisites:** Node.js 20+

1. Install dependencies: `pnpm install`
2. Start the dev server: `pnpm dev` (Next.js 16 uses [Turbopack](https://nextjs.org/docs/app/api-reference/turbopack) by default for `dev` and `build`)

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command      | Description           |
| ------------ | --------------------- |
| `pnpm dev`   | Development server    |
| `pnpm build` | Production build      |
| `pnpm start` | Run production build  |
| `pnpm lint`  | ESLint                |
| `pnpm clean` | Remove `.next` output |

## Stack

Next.js, React, TypeScript, Three.js, Tailwind CSS.

## The room

The scene lives in `lib/room`, one module per object, and is built in code with no 3D model files. `engine.ts` connects the objects, cameras, flashlight and puzzle, and reports to React through a single `onChange` callback. `components/room` renders the text and controls beside the picture.

- It loads after the page text. Without WebGL, a still of the room stays in its place.
- It lowers its own detail on slow machines, stops drawing off screen, and holds still for reduced motion.
- The light theme is the room with its lights on.
- `/?cam=arcade` (or `clock`, `kiosk`, `waiver`, `cabinet`, `door`) opens on that camera. Case files use this to link back.

`lib/room/hustlebot.ts` holds the arcade game's logic. It commits to a move before the visitor chooses.

Case study content lives in `content/portfolio/projects.ts`, each project's place in the room in `content/portfolio/room.ts`, and work history in `content/work-history.ts`.
