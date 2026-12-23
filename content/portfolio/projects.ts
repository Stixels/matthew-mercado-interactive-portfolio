import type { PortfolioProject } from "./types";

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "escape-director",
    title: "Escape Director",
    seoTitle: "Escape Director",
    seoDescription:
      "Case study for Escape Director, an escape-room operations SaaS with a live game master dashboard, offline-first rooms, an LLM analytics assistant chosen through a model evaluation harness, and an open-source Arduino device SDK.",
    hubSubtitle: "SAAS PLATFORM",
    status: "ACTIVE",
    role: "Founder & Lead Software Engineer",
    timeline: "2023 to now",
    stack: [
      "TanStack Start",
      "React",
      "TypeScript",
      "Express",
      "Prisma",
      "PostgreSQL",
      "IndexedDB",
      "Stripe",
      "Vercel AI Gateway",
    ],
    overview:
      "The operations platform I built and run for escape rooms. Game masters control the clock, clues, puzzles, media, and the players' screen from one dashboard, and the room keeps running when the venue's internet doesn't.",
    headings: {
      brief: "The problem at the desk",
      build: "Inside the platform",
      buildTitle: "Built for the countdown.",
      footage: "Live from the venue",
      footageTitle: "The game master's view.",
      films: "Launch film",
      filmsTitle: "A Saturday night, start to finish.",
      stack: "Under the hood",
    },
    challenge:
      "An escape room runs on a 60-minute clock with players inside who are counting on it. Most venues juggle a timer app, a clue screen, and paper notes, and a dropped Wi-Fi connection can stall a live game. I had run rooms since 2017, so I built the tool I wanted at the game master's desk.",
    metrics: [
      { value: "7,900+", label: "Live games run on the platform" },
      { value: "142,000+", label: "Game actions logged" },
      { value: "99.95%", label: "Uptime over the trailing 12 months" },
    ],
    outcomes: ["7,900+ live games", "99.95% uptime", "Offline-first rooms"],
    liveUrl: "https://www.escapedirector.com/",
    docsUrl: "https://docs.escapedirector.com/",
    seoKeywords: [
      "escape room software",
      "offline-first web app",
      "LLM analytics assistant",
      "LLM evaluation",
      "Arduino SDK",
    ],
    screenshotRatio: 2,
    screenshots: [
      "/screenshots/escape-director-homepage.webp",
      "/screenshots/escape-director-clue-sent.webp",
      "/screenshots/escape-director-escaped.webp",
      "/screenshots/escape-director-room-cards.webp",
      "/screenshots/escape-director-analytics.webp",
    ],
    screenshotDetails: [
      {
        label: "Escape Director",
        description: "The public product site.",
      },
      {
        label: "One game, told by the clock",
        description:
          "The homepage follows a single Saturday-night game. As you scroll, the room clock counts down and each feature shows up at the moment a game master would reach for it.",
      },
      {
        label: "They escape",
        description:
          "Stopping the clock records the result, the time and the clues used, and the lobby leaderboard updates on its own.",
      },
      {
        label: "Every room at a glance",
        description:
          "Owners run unlimited rooms from one browser app, each with its own duration, clue allowance, content, and live state.",
      },
      {
        label: "Analytics",
        description:
          "Cards for one room, rooms side by side, or game masters compared, with Ask Analytics beside them to answer plain-language questions and show the calculation behind each answer.",
      },
    ],
    sections: [
      {
        title: "One dashboard for the live game",
        content:
          "Game masters run the clock, ordered puzzles, clues, audio, images, video, and the synchronized player-facing Live View from one screen. Automations fire from solved puzzles, clock events, or a game master's command, and every action is timestamped in the session log for review afterward.",
      },
      {
        title: "Games that survive an outage",
        content:
          "Venue internet fails at the worst moments, so every room is built to run without it. Opening a room caches everything it needs, from media to a signed offline grant. The clock, clues and players' screen keep going with no connection, and finished games wait in a durable queue that syncs exactly once when the network returns.",
      },
      {
        title: "An AI assistant that earned the job",
        content:
          "Ask Analytics answers business questions in plain language and reshapes an operator's dashboard through schema-validated tool calls. Before it shipped, I ran 4 candidate models through the real production tool flow, 3 rounds and 72 turns each, with trace grading and blinded review, and picked the winner on quality, latency, and cost.",
      },
      {
        title: "Props that talk to the game",
        content:
          "An open-source, MIT-licensed Arduino SDK gives physical props state, command, and completion APIs with automatic pairing and reconnection, so a solved puzzle shows up on the dashboard instantly.",
      },
      {
        title: "A launch told in sixty minutes",
        content:
          "I rebuilt the public site around one game: scroll and the room clock runs from the door closing to the record on the lobby wall. I also built the launch film above in Remotion, animated in code and edited to the beat of the music. The short silent loops on the homepage come from the same footage.",
      },
    ],
    films: [
      {
        title: "The launch film",
        description:
          "Every feature in one cut, from the first clue to the lobby leaderboard, including the moment the internet drops and the game keeps going.",
        src: "/films/escape-director-launch-film.mp4",
        poster: "/films/escape-director-launch-film.jpg",
        duration: "1:39",
      },
    ],
  },
  {
    id: "wicket",
    title: "Wicket",
    seoTitle: "Wicket",
    seoDescription:
      "Case study for Wicket, a drop-in AI help and feedback chat: one script tag, answers from a product's docs and the user's own data, Discord as the team inbox, an MCP server for coding tools, and a message to everyone who reported a bug once it's fixed.",
    hubSubtitle: "AI SUPPORT AGENT",
    status: "ACTIVE",
    role: "Creator & Lead Software Engineer",
    timeline: "2026 to now",
    stack: [
      "TypeScript",
      "Node.js",
      "Hono",
      "SQLite",
      "Drizzle ORM",
      "Vercel AI SDK",
      "Claude",
      "MCP",
      "discord.js",
      "React",
      "Railway",
    ],
    overview:
      "A help and feedback chat that drops into any web app with one script tag. An AI assistant answers from the product's docs, and every conversation lands in the team's Discord, where a reply goes straight back to the person in the app. Escape Director runs its support on it. It's free and open source under the MIT license.",
    headings: {
      brief: "Why build it",
      build: "How it works",
      buildTitle: "One message in, the right answer out.",
      footage: "The site",
      footageTitle: "Everyone in line hears back.",
      stack: "Built with",
    },
    challenge:
      "Support for a small software company usually means a help desk priced per seat, a chatbot that can't see the product, and bug reports that disappear once someone replies. I wanted customers to get an answer in seconds from our own docs, reach a person in one tap, and hear back when the thing they reported is fixed, all from tools the team already has open.",
    metrics: [
      { value: "1", label: "Script tag to add it to an app" },
      { value: "49", label: "Questions in its model test set" },
      { value: "26 KB", label: "Widget size, gzipped" },
    ],
    outcomes: ["Used by Escape Director", "One script tag", "Open source"],
    seoKeywords: [
      "AI support agent",
      "customer support chat",
      "Discord bot",
      "MCP server",
      "LLM tool calling",
      "LLM evaluation",
    ],
    liveUrl: "https://wicketchat.com",
    links: [
      {
        label: "View the code on GitHub",
        url: "https://github.com/Stixels/wicket",
      },
    ],
    screenshots: [
      "/screenshots/wicket-kiosk-next.webp",
      "/screenshots/wicket-kiosk-reply.webp",
      "/screenshots/wicket-kiosk-fixed.webp",
    ],
    screenshotDetails: [
      {
        label: "Next, please",
        description:
          "The Wicket site I built. Each press serves the next person in line, and the sign says what happened to their message.",
      },
      {
        label: "The team replies from Discord",
        description:
          "An interactive demo on the site, after the reply is sent. The customer's chat is on the left and the team's Discord post is on the right.",
      },
      {
        label: "Fix it once, tell everyone",
        description:
          "Four people reported the same bug on one ticket. Marking it fixed tells all four.",
      },
    ],
    sections: [
      {
        title: "Answers from the docs, with receipts",
        content:
          "Wicket indexes a Markdown docs repo or any docs site's sitemap into SQLite full-text search and links the exact section it used. Through app tools, the assistant can also read the signed-in person's own data from the product's backend, checked against their token on every call, and it shows the numbers behind each answer.",
      },
      {
        title: "Discord is the inbox",
        content:
          "Each conversation becomes a private forum post in the team's Discord. A reply there, or in the web dashboard, reaches the person in the app live. When someone asks for a person, gets frustrated, or the docs don't cover it, the assistant hands off and pings the team.",
      },
      {
        title: "Everyone hears back",
        content:
          "The assistant files bugs and ideas in Linear or GitHub Issues, adds repeat reports to the ticket that already exists, and tells every reporter when it's fixed or planned, in the chat or by email if they've gone.",
      },
      {
        title: "Cheap and safe to run",
        content:
          "It's one Node process with SQLite. The widget renders in a shadow DOM so it can't break the host app, identity comes from short-lived signed tokens, and each person can have a monthly AI budget. Models are compared with an eval harness I wrote that scores replies without an AI judge.",
      },
      {
        title: "Works from coding tools",
        content:
          "Wicket is also an MCP server. People can search the docs, report a bug, and check on it from Claude Code, Claude Desktop or Cursor. It uses the same docs index and tracker as the chat.",
      },
    ],
  },
  {
    id: "hustlebot",
    title: "HustleBot",
    seoTitle: "HustleBot",
    seoDescription:
      "Case study for HustleBot, a Your Only Move Is HUSTLE bot that shipped privately to competitive players and is too strong for a public release: 2.42 million self-play games, game-theory search, a bit-exact Rust simulator, and YomiBench, the open arena where other people's bots compete.",
    hubSubtitle: "SELF-PLAY ML & RUST SIM",
    status: "ACTIVE",
    role: "Creator",
    timeline: "2026 to now",
    stack: [
      "Rust",
      "Python",
      "PyO3",
      "PyTorch",
      "NumPy",
      "GDScript",
      "GitHub Pages",
    ],
    overview:
      "HustleBot started as a practice opponent people could install for the fighting game Your Only Move Is HUSTLE. It kept improving by playing itself, 2.42 million games so far, and it became too strong for a public release. I shipped it privately, as a mod for a community of competitive players. It commits to each move without seeing yours. It can lose, but it has beaten top 1% human players. I built it with the developer's permission.",
    headings: {
      brief: "How it started",
      build: "Inside the system",
      buildTitle: "From game-theory search to a bit-exact Rust engine.",
      films: "The film",
      filmsTitle: "Learning to hustle.",
      footage: "The record",
      footageTitle: "Every generation, on the record.",
      stack: "Built with",
    },
    challenge:
      "I set out to make a practice opponent people could install. In this game both players lock in a move without seeing the other's, so the best play is usually a mix of moves, and the bot had to learn that mix. The real game is slow to simulate, and one PC plays tens to low hundreds of games an hour, so I rewrote the simulation in Rust. The bot kept improving by playing itself, until it was too strong for a public release.",
    metrics: [
      {
        value: "1,800×",
        label:
          "Peak Rust simulation speedup over headless Godot (240×+ on one thread)",
      },
      {
        value: "12.45M",
        label: "Simulation ticks verified bit-exact against the real game",
      },
      {
        value: "2.42M",
        label: "Self-play games across 32 generations",
      },
      {
        value: "1.9B+",
        label: "Simulated previews an hour across four machines",
      },
    ],
    outcomes: [
      "1,800× Rust simulator",
      "2.42M self-play games",
      "Too strong for public release",
    ],
    features: [
      {
        kind: "flow",
        label: "Training loop",
        title: "One generation, start to finish.",
        steps: [
          {
            name: "Preview",
            detail:
              "For each pair of candidate moves, the simulator plays the turn out and returns the resulting position.",
          },
          {
            name: "Solve",
            detail:
              "The bot scores those positions into a payoff table and solves it with regret matching and a double oracle for a mixed strategy.",
          },
          {
            name: "Self-play",
            detail:
              "Four machines play the current best against itself, recording every position, candidate set and solved strategy.",
          },
          {
            name: "Learn",
            detail:
              "A small PyTorch value net trains on those records to predict who wins from a position, checked on a held-out slice of games.",
          },
          {
            name: "Gate",
            detail:
              "The new net plays the current best from both sides of the same starting positions. It has to win to be promoted.",
          },
        ],
      },
      {
        kind: "compare",
        label: "The engine rewrite",
        title: "Why self-play needed a native simulator.",
        intro:
          "Headless copies of the real game proved the loop worked, but they were too slow for self-play at scale. I rewrote the simulation in Rust with the developer's permission. That code stays private.",
        rows: [
          {
            measure: "Simulation speed, one thread",
            before: "1× in headless Godot",
            after: "240×+ in Rust",
          },
          {
            measure: "Simulation speed, peak",
            before: "1× in headless Godot",
            after: "Up to 1,800× in Rust",
          },
          {
            measure: "Self-play games an hour",
            before: "Tens to low hundreds on one PC",
            after: "3,000+ across four machines",
          },
        ],
      },
    ],
    seoKeywords: [
      "YomiBench",
      "self-play reinforcement learning",
      "Rust game simulator",
      "game theory",
      "regret matching",
      "AlphaZero",
      "PyO3",
      "game AI",
    ],
    liveUrl: "https://stixels.github.io/yomibench/",
    links: [
      {
        label: "View the code on GitHub",
        url: "https://github.com/Stixels/yomibench",
      },
    ],
    screenshots: [
      "/screenshots/hustlebot-gen-32.webp",
      "/screenshots/hustlebot-climb.webp",
      "/screenshots/hustlebot-standings.webp",
    ],
    screenshotDetails: [
      {
        label: "Generation 32",
        description:
          "A frame from the film. Generation 32 plays Robot against generation 31's Cowboy.",
      },
      {
        label: "The climb",
        description:
          "The site's training page: every champion's rating from g1 to g32, with a 95% interval.",
      },
      {
        label: "The YomiBench Arena",
        description:
          "Other people's bots ranked against HustleBot. Every bot gets the same search budget.",
      },
    ],
    films: [
      {
        title: "Learning to Hustle",
        description:
          "HustleBot from generation 1 to generation 32. On the way up, each generation fights the first one. Then generation 32 takes on rivals up to generation 31.",
        src: "/films/hustlebot-learning-to-hustle.mp4",
        poster: "/films/hustlebot-learning-to-hustle.jpg",
        duration: "1:44",
      },
    ],
    sections: [
      {
        title: "The real game as an engine",
        content:
          "An open-source GDScript mod turns headless copies of the player's own Steam install into engine servers that speak a JSON-lines protocol. Nothing from the game lives in the public repo, and a toy engine lets anyone run the harness without it.",
      },
      {
        title: "Search plus learning",
        content:
          "Moves have continuous aims and timings, so the bot builds a finite list of candidates from the game's action panel. It previews the pairs and solves the payoff table with regret matching and a double oracle. A Rust build of the solver's inner loop is 30–130× faster on small tables, with bit-identical answers.",
      },
      {
        title: "A bit-exact Rust simulator",
        content:
          "To scale self-play, I rewrote the simulation in about 43,000 lines of deterministic Rust, with PyO3 and NumPy bindings. It matched the real game bit for bit across 12.45M ticks.",
      },
      {
        title: "Self-play on four machines",
        content:
          "Four different machines run self-play in parallel, at 3,000+ games and 1.9B+ simulated previews an hour. The latest model, g32, trained on a window of 120,000 games out of the 2.42 million played so far.",
      },
      {
        title: "Honest promotion",
        content:
          "Every challenger plays the current best from both sides of the same starting positions, under rules set before the first game. Ratings come from a Bradley–Terry fit over those matches and are shown with 95% intervals.",
      },
      {
        title: "Shipped, but not to everyone",
        content:
          "The mod shipped privately to a community of competitive players. It hasn't been released to the general public, and I still hope that will be allowed one day. It plays fair: it locks in its move without seeing yours, and it can lose. YomiBench, the arena, is open to everyone. Anyone can submit a value net, and every bot gets the same search budget.",
      },
    ],
  },
  {
    id: "ai-agent-platform",
    title: "Enterprise AI Agent Tooling",
    hubTitle: "AI agent tooling",
    seoTitle: "Enterprise AI Agent Tooling",
    seoDescription:
      "Case study for Matthew Mercado's AI agent work at the U.S. Department of Defense: production MCP servers for an agency-wide LLM platform, a research agent, an air-gapped IDE for AI coding agents, and agentic-engineering training.",
    hubSubtitle: "APPLIED AI",
    status: "ACTIVE",
    role: "AI Agents Software Engineer",
    timeline: "2026 to now",
    stack: [
      "Python",
      "FastMCP",
      "Model Context Protocol",
      "TypeScript",
      "Electron",
      "Svelte",
    ],
    overview:
      "The tools behind an agency-wide LLM platform at the U.S. Department of Defense: MCP servers that let its assistant do real work, an air-gapped IDE for AI coding agents, and the skills and training that help teams build with them.",
    headings: {
      brief: "The mission",
      build: "The tool belt",
      buildTitle: "Giving an assistant real capabilities.",
      stack: "Built with",
      media: "Closed network",
    },
    challenge:
      "An enterprise AI assistant is only as useful as the tools it can call. Teams needed it to search internal knowledge, draw charts, and help write code, on a network with no internet access, where every tool had to be secure, reviewable, and easy for other teams to build on.",
    metrics: [
      { value: "3 of 4", label: "Production MCP servers on the platform" },
      { value: "1,000s", label: "Tool calls handled every month" },
      { value: "15", label: "Agent-tooling repositories I review" },
    ],
    outcomes: ["3 of 4 MCP servers", "Air-gapped agent IDE"],
    mediaNote:
      "This work runs on a closed network, so there are no screenshots.",
    seoKeywords: [
      "MCP servers",
      "FastMCP",
      "LLM agents",
      "AI developer tools",
      "Electron IDE",
    ],
    sections: [
      {
        title: "MCP servers in production",
        content:
          "I built 3 of the platform's 4 production MCP servers in Python with FastMCP, handling thousands of tool calls a month. They include a multi-step research agent that returns one cited answer from many sources, and schema-validated tools that turn plain English into charts and diagrams in seconds.",
      },
      {
        title: "An IDE for agents, fully offline",
        content:
          "I shipped an air-gapped Electron and TypeScript IDE for AI coding agents on Linux and Windows, with offline package mirrors, a model gateway, PKI authentication, and in-app updates. Dozens of employees were using it before it was ever advertised.",
      },
      {
        title: "Raising the bar across teams",
        content:
          "I own code review for the platform's 15 agent-tooling repositories, more than 20 merge requests a week, and wrote the agent skills and onboarding course teams use to build with AI.",
      },
    ],
  },
  {
    id: "waiver-director",
    title: "Waiver Director",
    seoTitle: "Waiver Director",
    seoDescription:
      "Case study for Waiver Director, a multi-tenant waiver and guest-CRM SaaS built with SvelteKit and Convex, with immutable signed records, booking integrations, automated follow-ups, and AI content review.",
    hubSubtitle: "SAAS PLATFORM",
    status: "ACTIVE",
    role: "Founder & Lead Software Engineer",
    timeline: "2026 to now",
    stack: ["SvelteKit", "TypeScript", "Convex", "Clerk", "Stripe", "Resend"],
    overview:
      "A guest CRM that starts with the waiver. Experience businesses collect a signature from every participant before they arrive, not just the person who booked, and turn those signers into relationships they can follow up with. It's open source under the MIT license.",
    headings: {
      brief: "Origin story",
      build: "Design decisions",
      buildTitle: "Safe for every business on it.",
      films: "Launch trailer",
      filmsTitle: "Every guest signed before they arrive.",
      footage: "Product tour",
      footageTitle: "From signature to follow-up.",
      stack: "Stack",
    },
    challenge:
      "At Escape This Frederick, I built a waiver app that captured every guest for remarketing, and other venues wanted the same thing. Waiver Director rebuilds it as a multi-tenant product, where each business's legal records have to stay exact and isolated from every other business.",
    outcomes: ["Multi-tenant SaaS", "Immutable signed records", "Open source"],
    liveUrl: "https://www.waiverdirector.com/",
    links: [
      {
        label: "View the code on GitHub",
        url: "https://github.com/Stixels/waiver-director",
      },
    ],
    seoKeywords: [
      "waiver software",
      "guest CRM",
      "multi-tenant SaaS",
      "SvelteKit Convex",
    ],
    screenshotRatio: 1.89,
    screenshots: [
      "/screenshots/waiver-director-homepage.webp",
      "/screenshots/waiver-director-ai-audit.png",
      "/screenshots/waiver-director-authoring.png",
      "/screenshots/waiver-director-integrations.png",
    ],
    screenshotDetails: [
      {
        label: "Waiver Director",
        description: "The public product site.",
      },
      {
        label: "AI review, human decision",
        description:
          "The audit turns a template into a score, specific suggestions, and a reviewable diff before the operator applies anything.",
      },
      {
        label: "Waiver authoring",
        description:
          "Operators write the waiver, add structured questions, preview what signers see, and publish from one workspace.",
      },
      {
        label: "Integrations with consent built in",
        description:
          "Provider setup explains the handoff before authorization, and only opted-in signers sync to the audience the operator chose.",
      },
    ],
    sections: [
      {
        title: "Legal record first",
        content:
          "A waiver is a legal record first and a marketing relationship second, and the system keeps the two apart. Each published version locks so it can't change under a signature, every participant signs before they arrive, minors included, and each submission is frozen in an immutable audit trail. Only signers who opt in sync to Mailchimp for follow-up emails.",
      },
      {
        title: "Isolation by default",
        content:
          "Every query is scoped to a workspace and authorized on the server in Convex. Clerk handles sign-in, owners and staff get role-based access, and Stripe handles billing per workspace.",
      },
      {
        title: "AI review, human decision",
        content:
          "An LLM audits operator-written waivers and emails and returns structured feedback with a reviewable diff. It speeds up review, while the operator stays responsible for the final language.",
      },
    ],
    films: [
      {
        title: "The launch trailer",
        description:
          "From eight guests booked with one unsigned to every signature in before arrival: the builder, phone signing, booking coverage and timed follow-ups.",
        src: "/films/waiver-director-launch-trailer.mp4",
        poster: "/films/waiver-director-launch-trailer.jpg",
        duration: "0:53",
      },
    ],
  },
  {
    id: "web-design",
    title: "Web Design & Engineering",
    hubTitle: "Websites for venues",
    seoTitle: "Web Design & Engineering",
    seoDescription:
      "Web design case study: a Next.js rebuild of Escape This Frederick that took Lighthouse from 52 to 97 and doubled conversion, and a Figma-to-Webflow site that put Level Up VR at the top of local search.",
    hubSubtitle: "WEB DESIGN",
    status: "DEPLOYED",
    role: "Designer & Web Engineer",
    timeline: "2017 to 2024",
    stack: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL",
      "Figma",
      "Webflow",
      "JavaScript",
      "Bookeo API",
      "Resova",
      "Mailchimp",
      "Vercel",
    ],
    overview:
      "Two venue websites, one goal: turn visitors into bookings. I rebuilt Escape This Frederick, Maryland's highest-rated escape room, in Next.js, and designed Level Up VR's site from a blank canvas in Figma before building it in Webflow.",
    headings: {
      brief: "Where it started",
      build: "Two sites",
      buildTitle: "Built around the booking.",
      footage: "Screens",
      footageTitle: "Level Up VR, from Figma to live.",
      stack: "Built with",
    },
    features: [
      {
        kind: "compare",
        label: "Before and after",
        title: "What the Escape This rebuild changed.",
        rows: [
          { measure: "Lighthouse performance", before: "52", after: "97" },
          { measure: "Visitors who book", before: "2.5%", after: "5%" },
          {
            measure: "Bounce rate",
            before: "Where it started",
            after: "35% lower",
          },
          {
            measure: "Guests on the marketing list",
            before: "Booker only",
            after: "Every player",
          },
        ],
      },
      {
        kind: "flow",
        label: "Process",
        title: "Level Up VR, from blank canvas to bookings.",
        steps: [
          {
            name: "Figma",
            detail:
              "An original visual system and every page, designed and iterated before any build work.",
          },
          {
            name: "Webflow",
            detail:
              "A responsive build with a CMS game catalog that staff can grow on their own.",
          },
          {
            name: "JavaScript",
            detail:
              "Custom interactions and animation only where the platform stopped short.",
          },
          {
            name: "Resova",
            detail:
              "A restyled booking widget, so browsing turns into a reservation without a jarring handoff.",
          },
        ],
      },
    ],
    challenge:
      "Escape This Frederick's old site was slow and lost bookings: Lighthouse scored it 52 and only 2.5% of visitors booked. Meanwhile, a new VR arcade in Frederick needed a site that felt as energetic as its games, that staff could update without a developer.",
    metrics: [
      { value: "2×", label: "Booking conversion at Escape This" },
      { value: "52 → 97", label: "Lighthouse performance" },
      { value: "#1", label: "Local search for VR in Frederick" },
    ],
    outcomes: ["2× conversion", "Lighthouse 52 → 97", "#1 local search"],
    links: [
      {
        label: "Visit Escape This Frederick",
        url: "https://escapethisfrederick.com/",
      },
      { label: "Visit Level Up VR", url: "https://www.lvlupvr.com/" },
    ],
    seoKeywords: [
      "web design",
      "conversion optimization",
      "local SEO",
      "Webflow",
      "Next.js",
    ],
    screenshots: [
      "/screenshots/escapethisfrederick-com.png",
      "/screenshots/lvlupvr-home.png",
      "/screenshots/lvlupvr-games-carousels.png",
    ],
    screenshotDetails: [
      {
        label: "Escape This Frederick",
        description: "The rebuilt Next.js site.",
      },
      {
        label: "Level Up VR home",
        description: "The landing page, designed in Figma first.",
      },
      {
        label: "Level Up VR game catalog",
        description:
          "Carousels driven by a CMS collection, so staff can add games themselves.",
      },
    ],
    sections: [
      {
        title: "Escape This Frederick, rebuilt from scratch",
        content:
          "A new Next.js site with a redesigned booking flow, stronger room storytelling, and clearer calls to action. Every change came from session data, and the site took the top local search spot in the state.",
      },
      {
        title: "A waiver app that captured every guest",
        content:
          "I wrote the venue's digital waiver application in Next.js, Prisma, and PostgreSQL, with Bookeo and Mailchimp integrations, so every player joined the marketing list. It later became Waiver Director.",
      },
      {
        title: "Level Up VR, designed to be run by staff",
        content:
          "A Webflow build on my own Figma design, with a CMS game catalog so adding a new game takes zero developer hours, and a booking widget restyled to match.",
      },
    ],
  },
  {
    id: "hardware",
    title: "Hardware & Puzzle Engineering",
    hubTitle: "Escape room hardware",
    seoTitle: "Hardware and Puzzle Engineering",
    seoDescription:
      "Case study for Matthew Mercado's escape room puzzle engineering: Arduino, PLC, and Raspberry Pi systems, puzzles that reset themselves, and an open-source device SDK that connects props to live games.",
    hubSubtitle: "PHYSICAL SYSTEMS",
    status: "RESTRICTED",
    role: "Puzzle Engineer & Hardware Developer",
    timeline: "2017 to now",
    stack: [
      "Arduino",
      "C++",
      "MQTT",
      "Raspberry Pi",
      "Python",
      "PLCs",
      "Sensors",
    ],
    overview:
      "Puzzles and room systems for award-winning escape rooms, from the first sketch to the final relay. Custom electronics turn what players do with their hands into sound, video, light, and open doors, and an open-source device SDK lets any venue connect its own Arduino props to Escape Director.",
    headings: {
      brief: "Design constraints",
      build: "The device SDK",
      buildTitle: "Keep your puzzle code. Add the Room.",
      stack: "Parts bin",
      media: "Classified by design",
    },
    features: [
      {
        kind: "flow",
        label: "Signal chain",
        title: "From a player's hands to the game master's screen.",
        steps: [
          {
            name: "Sense",
            detail:
              "Sensors, switches, and magnets pick up what players do with the props.",
          },
          {
            name: "Decide",
            detail:
              "Arduino or PLC logic checks the sequence and knows when a puzzle is truly solved.",
          },
          {
            name: "React",
            detail:
              "Raspberry Pi systems fire video, audio, light, or a lock release at the right moment.",
          },
          {
            name: "Report",
            detail:
              "The Escape Director device SDK sends state and completion to the live dashboard.",
          },
        ],
      },
    ],
    challenge:
      "Every room I design starts from scratch, and every puzzle has to feel like magic to players while staying dull to maintain: it resets itself between games, recovers if something goes wrong, and lets the game master see what's happening from the desk.",
    metrics: [
      { value: "0", label: "Manual resets needed between games" },
      { value: "MIT", label: "Open-source device SDK" },
    ],
    outcomes: ["Open-source SDK", "No manual resets"],
    links: [
      {
        label: "View the device SDK on GitHub",
        url: "https://github.com/directorhq/escape-director-device-sdk",
      },
    ],
    sections: [
      {
        title: "Your sketch, now part of the game",
        content:
          "The Escape Director device SDK is an MIT-licensed Arduino library. A builder keeps their own puzzle logic and declares beside it what the Room should see: each prop's signals, commands and state, and what counts as solved. The SDK handles Wi-Fi, pairing, reconnecting and stable IDs, and the prop shows up on the game master's dashboard with its controls.",
      },
      {
        title: "Built for a live room",
        content:
          "Games keep running when the network doesn't. Inputs are sampled by the SDK, so a lever pulled during a reconnect still counts, timed outputs like a five-second door release finish on time, and stale signals from an earlier game are dropped. Test mode lets staff safely try every prop before players arrive.",
      },
      {
        title: "Open to any board",
        content:
          "Adapters for the Arduino UNO R4 WiFi and GIGA R1 WiFi ship with it, other boards need only a small adapter, and anything else can speak its documented MQTT protocol directly. It even includes a brief for AI coding agents, so a builder can hand over their sketch and get it connected without rewriting it.",
      },
    ],
    mediaNote:
      "These systems live inside working rooms, so the details stay hidden to keep the puzzles fun.",
    seoKeywords: [
      "Arduino",
      "Raspberry Pi",
      "embedded systems",
      "escape room puzzles",
    ],
  },
  {
    id: "portfolio",
    title: "Interactive Portfolio",
    hubTitle: "This website",
    seoTitle: "Interactive Portfolio Experience",
    seoDescription:
      "Case study for this portfolio: a 3D escape room built in code with Three.js, seen through security cameras, where each project is an object that opens one lock on the exit.",
    hubSubtitle: "CREATIVE DEVELOPMENT",
    status: "EXPERIMENTAL",
    role: "Full-Stack Engineer & Designer",
    timeline: "2026 to now",
    stack: ["Next.js 16", "React 19", "TypeScript", "Three.js", "WebGL"],
    overview:
      "The site you're on. It opens on an escape room seen through its security cameras. Every object in it is one of my projects, and using each one the way it's meant to be used opens a lock on the exit. Below the room, a plain list gets you to the work without playing.",
    headings: {
      brief: "Why a room",
      build: "Behind the wall",
      buildTitle: "Playful up front, practical underneath.",
      stack: "Built with",
      media: "Live demo",
    },
    features: [
      {
        kind: "flow",
        label: "The escape",
        title: "Four locks, four products.",
        steps: [
          {
            name: "Sign",
            detail:
              "Waiver Director's clipboard takes a real signature, then locks the version you signed.",
          },
          {
            name: "Wind",
            detail:
              "Escape Director runs the room's screen. Switch it to the grandfather clock and bring on midnight.",
          },
          {
            name: "Report",
            detail:
              "Wait your turn at Wicket's kiosk, report the stuck door, and everyone in line hears back.",
          },
          {
            name: "Win",
            detail:
              "HustleBot locks in its move before you pick yours. Beat it, or find its power cord.",
          },
        ],
      },
    ],
    challenge:
      "A portfolio has a few seconds to make an impression, but it still has to answer the boring questions quickly. I wanted an opening people remember that never stands between a recruiter and the facts.",
    metrics: [
      { value: "4", label: "Locks, each opened by using a project" },
      {
        value: "0",
        label: "3D model files, because the room is built in code",
      },
      { value: "2", label: "Themes, which are the room's light switch" },
    ],
    seoKeywords: ["interactive portfolio", "creative development", "Three.js"],
    sections: [
      {
        title: "Everything is built in code",
        content:
          "Walls, cabinet, kiosk and customers are simple shapes with textures drawn on a canvas as the page loads. The flashlight is a real light that casts shadows, and the handwriting on the walls uses a small shader so it only shows inside the beam.",
      },
      {
        title: "A fair fight",
        content:
          "The arcade cabinet plays a three-move version of HustleBot. It commits to a move before you choose, using only the rounds you've already played, so it reads habits well and can still be beaten.",
      },
      {
        title: "The page works without it",
        content:
          "The text arrives first and the room loads after it. If a browser can't draw it, a still takes its place. The room lowers its own detail on slower machines, stops drawing when it's off screen, holds still for people who ask for reduced motion, and can be played with buttons alone.",
      },
    ],
  },
];

export const projectsById = Object.fromEntries(
  portfolioProjects.map((project) => [project.id, project]),
) as Record<(typeof portfolioProjects)[number]["id"], PortfolioProject>;

export const projectIds = portfolioProjects.map((project) => project.id);

export function getProjectById(id: string) {
  return portfolioProjects.find((project) => project.id === id) ?? null;
}
