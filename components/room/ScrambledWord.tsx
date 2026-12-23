"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "escape rooms.",
  "AI agents.",
  "live games.",
  "developer teams.",
  "the real world.",
];

const GLYPHS = "ABCDEFGHJKLNPRSTUVXYZ0123456789/<>*";

/** The end of the headline, decoding from one phrase to the next. */
export default function ScrambledWord() {
  const [text, setText] = useState(PHRASES[0]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let index = 0;
    let timer: ReturnType<typeof setTimeout>;

    const decodeNext = () => {
      index = (index + 1) % PHRASES.length;
      const target = PHRASES[index];
      let revealed = -4;

      const step = () => {
        revealed += 1;
        setText(
          Array.from(target, (character, position) =>
            position < revealed || character === " " || character === "."
              ? character
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          ).join(""),
        );
        timer =
          revealed < target.length
            ? setTimeout(step, 28)
            : setTimeout(decodeNext, 2800);
      };
      step();
    };

    timer = setTimeout(decodeNext, 3600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className="er-word">
      <span className="sr-only">{PHRASES[0]}</span>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}
