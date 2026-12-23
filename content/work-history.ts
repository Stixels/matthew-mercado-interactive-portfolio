export type Job = {
  /** Start and end as fractional years, for the timeline. */
  from: number;
  /** null while the job is current. */
  to: number | null;
  /** Which row of the timeline it sits on. */
  track: number;
  /** Short name that fits inside its clip. */
  clip: string;
  period: string;
  role: string;
  company: string;
  summary: string;
};

/** The middle of a date's month, as a fractional year. */
export function toYear(date: Date) {
  return date.getFullYear() + (date.getMonth() + 0.5) / 12;
}

export const RECORDING_SINCE = 2017.5;

export const workHistory: Job[] = [
  {
    from: 2026.08,
    to: null,
    track: 0,
    clip: "AI agents",
    period: "Feb 2026 to now",
    role: "AI Agents Software Engineer",
    company: "U.S. Department of Defense",
    summary:
      "Built 3 of the 4 production MCP servers for an enterprise LLM platform, own code review across its 15 agent-tooling repositories, and shipped an air-gapped desktop IDE for AI coding agents.",
  },
  {
    from: 2025,
    to: 2026.08,
    track: 0,
    clip: "Technical Lead",
    period: "Jan 2025 to Feb 2026",
    role: "Technical Lead",
    company: "U.S. Department of Defense",
    summary:
      "Designed a self-service platform that loads 100,000+ entity datasets, replacing months of manual uploads and one-off scripts. Processing went from 7 minutes to under 1, and builds got 6x faster. Earned a division performance award.",
  },
  {
    from: 2024.58,
    to: 2025,
    track: 0,
    clip: "DoD",
    period: "Aug 2024 to Jan 2025",
    role: "Software Engineer",
    company: "U.S. Department of Defense",
    summary:
      "Replaced a legacy system with a workflow app that cut analyst task time 90%. Delivered 3 months early, and four partner agencies requested it.",
  },
  {
    from: 2026.17,
    to: null,
    track: 3,
    clip: "Waiver Dir.",
    period: "Mar 2026 to now",
    role: "Founder & Lead Software Engineer",
    company: "Waiver Director",
    summary:
      "Turning the Escape This waiver tool into a guest platform any venue can sign up for, with immutable audit trails, booking and email integrations, and Stripe billing.",
  },
  {
    from: 2023.33,
    to: null,
    track: 2,
    clip: "Escape Director",
    period: "May 2023 to now",
    role: "Founder & Lead Software Engineer",
    company: "Escape Director",
    summary:
      "Built and run an escape room platform that works offline, with an analytics assistant chosen through a 4-model evaluation harness and an open-source Arduino SDK for physical props.",
  },
  {
    from: 2017.5,
    to: 2024.6,
    track: 1,
    clip: "Escape This Frederick",
    period: "Jul 2017 to Aug 2024",
    role: "Software Engineer & Manager",
    company: "Escape This Frederick",
    summary:
      "Redesigned the customer experience, doubled website conversion, cut bounce rate 35%, and built Arduino and PLC puzzles that reset themselves.",
  },
  {
    from: 2022.33,
    to: 2022.67,
    track: 3,
    clip: "Box",
    period: "May to Aug 2022",
    role: "Software Engineer Intern, Preview Team",
    company: "Box",
    summary:
      "Built social-link previews for every file type, upgraded React and Redux analytics menus, and extended the automated QA suite.",
  },
];
