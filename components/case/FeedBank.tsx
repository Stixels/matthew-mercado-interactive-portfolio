"use client";

import Image from "next/image";
import { useState } from "react";

export type Feed = { src: string; label: string; description: string };

/** Screenshots as a bank of camera feeds, one on the main monitor. */
export default function FeedBank({ feeds }: { feeds: Feed[] }) {
  const [current, setCurrent] = useState(0);
  const feed = feeds[current];

  return (
    <div className={`feeds ${feeds.length > 3 ? "feeds-row" : ""}`}>
      <div className="monitor">
        <div className="monitor-screen feeds-main">
          <Image
            key={feed.src}
            src={feed.src}
            alt={feed.label}
            fill
            sizes="(max-width: 900px) 94vw, 72vw"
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
              sizes="(max-width: 900px) 30vw, 18vw"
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
