"use client";

import Image from "next/image";
import { useState } from "react";

export type Feed = { src: string; label: string; description: string };

/** Screenshots as a bank of camera feeds, one on the main monitor. */
export default function FeedBank({
  feeds,
  ratio = 1.6,
}: {
  feeds: Feed[];
  /** Width over height of the screenshots. */
  ratio?: number;
}) {
  const [current, setCurrent] = useState(0);
  const feed = feeds[current];
  const inRow = feeds.length > 3;

  return (
    <div
      className={`feeds ${inRow ? "feeds-row" : ""}`}
      style={
        {
          "--feed-ratio": ratio,
          "--feeds": feeds.length,
        } as React.CSSProperties
      }
    >
      <div className="monitor">
        <div className="monitor-screen feeds-main">
          <Image
            key={feed.src}
            src={feed.src}
            alt={feed.label}
            fill
            sizes={`(max-width: 900px) 94vw, ${inRow ? 94 : 70}vw`}
          />
        </div>
        <p className="monitor-label" aria-hidden="true">
          Feed{" "}
          <span>
            {current + 1} of {feeds.length}
          </span>
        </p>
      </div>
      <div className="feeds-list" role="group" aria-label="Screenshots">
        {feeds.map(({ src, label }, index) => (
          <button
            key={src}
            type="button"
            aria-pressed={index === current}
            aria-label={`Show ${label}`}
            onClick={() => setCurrent(index)}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="(max-width: 900px) 30vw, 24vw"
            />
          </button>
        ))}
      </div>
      <p className="feeds-caption" aria-live="polite">
        <strong>{feed.label}</strong> {feed.description}
      </p>
    </div>
  );
}
