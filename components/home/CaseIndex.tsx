"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type CaseIndexItem = {
  id: string;
  name: string;
  line: string;
  proof: string;
  camera: string;
  cover: string;
};

/** Every project in one list. Pointing at one shows it on the monitor. */
export default function CaseIndex({ items }: { items: CaseIndexItem[] }) {
  const [shown, setShown] = useState(items[0]);

  return (
    <div className="index">
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`/projects/${item.id}`}
              onMouseEnter={() => setShown(item)}
              onFocus={() => setShown(item)}
            >
              <strong>{item.name}</strong>
              <span>{item.line}</span>
              <em>{item.proof}</em>
            </Link>
          </li>
        ))}
      </ul>
      <div className="monitor index-monitor" aria-hidden="true">
        <div className="monitor-screen">
          <Image
            src={shown.cover}
            alt=""
            fill
            sizes="(max-width: 900px) 1px, 40vw"
          />
        </div>
        <p className="monitor-label">
          {shown.name} <span>{shown.camera}</span>
        </p>
      </div>
    </div>
  );
}
