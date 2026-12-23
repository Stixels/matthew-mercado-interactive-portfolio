"use client";

import type { PointerEvent } from "react";

export type LitNumber = { value?: string; label: string };

/** Results handwritten on a wall. The pointer is the flashlight. */
export default function LitNumbers({ numbers }: { numbers: LitNumber[] }) {
  const follow = (event: PointerEvent<HTMLElement>) => {
    const wall = event.currentTarget;
    const { left, top } = wall.getBoundingClientRect();
    wall.style.setProperty("--x", `${event.clientX - left}px`);
    wall.style.setProperty("--y", `${event.clientY - top}px`);
  };

  const list = numbers.map(({ value, label }) => (
    <li key={label}>
      {value && <b>{value}</b>}
      <span className={value ? "" : "is-large"}>{label}</span>
    </li>
  ));

  return (
    <section className="numbers" aria-label="Results" onPointerMove={follow}>
      <ul className="mm-frame">{list}</ul>
      <div className="numbers-lit" aria-hidden="true">
        <ul className="mm-frame">{list}</ul>
      </div>
    </section>
  );
}
