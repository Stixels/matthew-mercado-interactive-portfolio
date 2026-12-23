export type ProjectId =
  | "escape-director"
  | "ai-agent-platform"
  | "waiver-director"
  | "wicket"
  | "hustlebot"
  | "web-design"
  | "hardware"
  | "portfolio";

export type ProjectSection = {
  title: string;
  content: string;
};

export type ProjectMetric = {
  value: string;
  label: string;
};

/** Per-case wording for the case page's section labels and headings. */
export type CaseHeadings = {
  brief: string;
  build?: string;
  buildTitle?: string;
  footage?: string;
  footageTitle?: string;
  stack: string;
  media?: string;
  films?: string;
  filmsTitle?: string;
};

type FeatureBase = {
  label: string;
  title: string;
  intro?: string;
};

/** A case-specific section shown between the brief and the build. */
export type CaseFeature =
  | (FeatureBase & {
      kind: "flow";
      steps: { name: string; detail: string }[];
    })
  | (FeatureBase & {
      kind: "compare";
      rows: { measure: string; before: string; after: string }[];
    });

export type ScreenshotDetail = {
  label: string;
  description: string;
};

/** A launch film or trailer, played only when the visitor presses play. */
export type ProjectFilm = {
  title: string;
  description: string;
  src: string;
  poster: string;
  /** Running time shown on the card, like "1:39". */
  duration: string;
};

export type PortfolioProject = {
  id: ProjectId;
  title: string;
  hubTitle?: string;
  seoTitle: string;
  seoDescription: string;
  hubSubtitle: string;
  status: "ACTIVE" | "DEPLOYED" | "RESTRICTED" | "EXPERIMENTAL";
  role: string;
  timeline: string;
  stack: string[];
  overview: string;
  /** The situation the work answered, told in a few sentences. */
  challenge?: string;
  /** Headline numbers shown on the case page. */
  metrics?: ProjectMetric[];
  /** Short proof chips shown on the homepage case card. */
  outcomes?: string[];
  headings: CaseHeadings;
  features?: CaseFeature[];
  /** Shown when a case has no screenshots to explain why. */
  mediaNote?: string;
  liveUrl?: string;
  docsUrl?: string;
  /** Extra outbound links, for cases that span more than one site. */
  links?: { label: string; url: string }[];
  sections?: ProjectSection[];
  seoKeywords?: string[];
  screenshots?: string[];
  /** Width over height of the screenshots, so the monitor fits them. Default 1.6. */
  screenshotRatio?: number;
  screenshotDetails?: ScreenshotDetail[];
  films?: ProjectFilm[];
};
