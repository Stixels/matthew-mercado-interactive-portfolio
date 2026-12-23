"use client";

import { useSyncExternalStore, useState, type PointerEvent } from "react";
import { RECORDING_SINCE, toYear, workHistory } from "@/content/work-history";

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
const TRACKS = [0, 1, 2, 3];

const noChanges = () => () => undefined;
const currentYear = () => toYear(new Date());

/** Work history as a recording you can scrub through. */
export default function WorkTape({ builtAt }: { builtAt: number }) {
  // The page is static, so render the build date first and today's after.
  const today = useSyncExternalStore(noChanges, currentYear, () => builtAt);
  const end = Math.ceil(today);
  const [picked, setPicked] = useState<number | null>(null);
  const at = Math.min(picked ?? today, today);

  const position = (year: number) =>
    `${((year - RECORDING_SINCE) / (end - RECORDING_SINCE)) * 100}%`;
  const isOn = ({ from, to }: { from: number; to: number | null }) =>
    at >= from && (to === null || at < to);
  const month = MONTHS[Math.min(11, Math.floor((at % 1) * 12))];
  const date = `${month} ${Math.floor(at)}`;
  const working = workHistory
    .filter(isOn)
    .map(({ company }) => company)
    .join(", ");

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const along = (event.clientX - left) / width;
    setPicked(RECORDING_SINCE + along * (end - RECORDING_SINCE));
  };

  const years = Array.from(
    { length: end - Math.ceil(RECORDING_SINCE) },
    (_, index) => Math.ceil(RECORDING_SINCE) + index,
  );

  return (
    <>
      <div className="tape">
        <p className="tape-now">
          <b>{date}</b>
          <span>{working}</span>
        </p>
        <div className="tape-tracks" onPointerMove={follow}>
          <div className="tape-years" aria-hidden="true">
            {years.map((year) => (
              <span key={year} style={{ left: position(year) }}>
                {year}
              </span>
            ))}
          </div>
          {TRACKS.map((track) => (
            <div key={track} className="tape-track" aria-hidden="true">
              {workHistory
                .filter((job) => job.track === track)
                .map((job) => (
                  <span
                    key={job.period}
                    className={isOn(job) ? "is-on" : ""}
                    style={{
                      left: position(job.from),
                      right: `calc(100% - ${position(job.to ?? today)} + 2px)`,
                    }}
                  >
                    {job.clip}
                  </span>
                ))}
            </div>
          ))}
          <span className="tape-head" style={{ left: position(at) }} />
          <input
            type="range"
            min={RECORDING_SINCE}
            max={end}
            step={1 / 24}
            value={at}
            onChange={(event) => setPicked(Number(event.target.value))}
            aria-label="Scrub through work history by date"
            aria-valuetext={`${date}: ${working}`}
          />
        </div>
      </div>

      <ol className="tape-log">
        {workHistory.map((job) => (
          <li key={job.period} className={isOn(job) ? "is-on" : ""}>
            <span className="tape-period">{job.period}</span>
            <div>
              <strong>{job.role}</strong>
              <span>{job.company}</span>
            </div>
            <p>{job.summary}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
