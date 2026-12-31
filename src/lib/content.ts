export type Tone = "cv" | "hm" | "cp" | "mj" | "nw";

export type Block =
  | { kind: "prose"; title: string; lead?: string; body: string[] }
  | { kind: "steps"; title: string; items: { t: string; d: string }[] }
  | { kind: "cards"; title: string; items: { t: string; d: string }[] }
  | { kind: "notes"; title: string; body: string; chips: { hex?: string; label: string }[] };

export type Project = {
  slug: string;
  index: string;
  title: string;
  kind: string;
  tone: Tone;
  tagline: string;
  summary: string;
  description: string;
  tags: string[];
  stack: string[];
  facts: { k: string; v: string }[];
  role: string;
  contribution: string;
  outcomes: { t: string; d: string }[];
  badge?: string;
  links: { href: string; label: string }[];
  /** Preview image, served locally in two widths. */
  thumb: string;
  thumbSet: string;
  thumbSize: [width: number, height: number];
  thumbAlt: string;
  /** What was there before, and what it became. Both come from the case study. */
  found: string;
  rebuilt: string;
  media:
    | { kind: "image"; src: string; srcSet: string; size: [number, number]; alt: string; ratio: "wide" | "portrait" }
    | { kind: "video"; id: string; title: string };
  caption?: string;
  blocks: Block[];
};

/** Canonical address: the bare domain redirects here. */
export const SITE_URL = "https://www.chix-dev.name.ng";

export const EMAIL = "chixemmy@gmail.com";

export const SOCIALS = [
  { label: "GitHub", href: "https://github.com/404chixnotfound" },
  { label: "CreatorVerse", href: "https://www.creatorverse.com.ng/profile/chix" },
  { label: "LinkedIn", href: "https://linkedin.com/in/chixnotfound" },
  { label: "X", href: "https://x.com/chixnotfound" },
] as const;

export const SKILLS: { title: string; items: string[] }[] = [
  { title: "Frontend", items: ["React / Next.js", "TypeScript", "Tailwind CSS", "HTML"] },
  { title: "Backend", items: ["Supabase / Postgres", "MongoDB", "Lua", "Python"] },
  { title: "Infrastructure", items: ["Vercel", "Netlify", "Resend"] },
  { title: "Practices", items: ["System design", "Threat modelling", "Code review"] },
  { title: "Currently learning", items: ["Rust", "Ethical hacking", "Blockchain dev"] },
  { title: "Tools", items: ["Git / GitHub", "Figma", "LÖVE2D", "Claude"] },
];

/** Which tool went into which project. Tools without an entry make no claim. */
export const TOOL_PROJECTS: Record<string, string[]> = {
  "React / Next.js": ["creatorverse"],
  TypeScript: ["creatorverse"],
  "Tailwind CSS": ["creatorverse"],
  HTML: ["melon-jelly"],
  "Supabase / Postgres": ["creatorverse"],
  Lua: ["not-whot", "hangman-go"],
  Vercel: ["not-whot", "creatorverse", "melon-jelly"],
  Netlify: ["campuspredict"],
  "Blockchain dev": ["campuspredict"],
  "LÖVE2D": ["not-whot", "hangman-go"],
};

export const PROJECTS: Project[] = [
  {
    slug: "not-whot",
    index: "01",
    title: "NOT WHOT!",
    kind: "Multiplayer card game",
    tone: "nw",
    tagline: "A traditional card game. An entirely new way to play.",
    summary: "My take on the traditional WHOT card game, redesigned with an original gameplay system. Currently in production.",
    description: "An original reimagining of the traditional WHOT card game, with new game mechanics designed by Chix. Currently in production for Android and Windows.",
    tags: ["LÖVE2D", "Lua", "Multiplayer", "Game UI"],
    stack: ["LÖVE2D", "Lua", "Real-time multiplayer", "HTML / CSS / JavaScript"],
    facts: [
      { k: "Type", v: "Indie card game" },
      { k: "Status", v: "Under production" },
      { k: "Platforms", v: "Android · Windows" },
      { k: "Engine", v: "LÖVE2D" },
    ],
    role: "Game designer & developer",
    contribution: "Designed an original gameplay system on top of traditional WHOT: new card effects, special rules, timed matches and player progression. Developed the game in Lua and LÖVE2D, including its interface and multiplayer modes.",
    outcomes: [
      { t: "3 play modes", d: "Online, solo against computer opponents, and multiplayer over a local network." },
      { t: "9 special cards", d: "A development-build deck with effects such as reversing direction, swapping or shielding." },
      { t: "Player progression", d: "Profiles, levels, achievements, match history statistics and win streaks." },
    ],
    badge: "Under production",
    links: [{ href: "https://not-whot.vercel.app/", label: "Visit game website" }],
    thumb: "/work/not-whot-1500.webp",
    thumbSet: "/work/not-whot-750.webp 750w, /work/not-whot-1500.webp 1500w",
    thumbSize: [1500, 675],
    thumbAlt: "Development-build NOT WHOT menu with Online, Quick Play and LAN Game modes",
    found: "Traditional WHOT",
    rebuilt: "A new gameplay system",
    media: {
      kind: "image",
      src: "/work/not-whot-1500.webp",
      srcSet: "/work/not-whot-750.webp 750w, /work/not-whot-1500.webp 1500w",
      size: [1500, 675],
      alt: "NOT WHOT game menu showing its three play modes",
      ratio: "wide",
    },
    caption: "Actual development-build screenshot · Play menu",
    blocks: [
      {
        kind: "prose",
        title: "Overview",
        lead: "NOT WHOT is a reimagining of traditional WHOT, built around an entirely new gameplay system I designed.",
        body: ["The familiar card-matching foundation remains, but new mechanics change how players approach every round: special card effects, configurable rules, timers, online and local multiplayer, and a progression system. The game is currently under production, with Android and Windows builds planned."],
      },
      {
        kind: "cards",
        title: "Game design decisions",
        items: [
          { t: "A redesigned game system", d: "The goal is still to empty your hand before your opponents. New card effects, special rules and timed rounds introduce fresh tactical decisions rather than simply digitising the original game." },
          { t: "More ways to play", d: "Online duels, four-player matches and team games sit alongside quick play against bots and LAN matches. Private rooms are planned." },
          { t: "Server-verified online play", d: "Online moves and in-game coins are checked by the dedicated server. Coins are virtual and have no cash value." },
          { t: "Progress beyond a match", d: "The profile tracks levels, wins and streaks, with achievements as additional goals." },
        ],
      },
      {
        kind: "notes",
        title: "Visual direction",
        body: "A dark green card-table environment, cream cards, vivid red accents and gold highlights. The UI is built to feel like a game, not a generic web dashboard.",
        chips: [{ hex: "#123e20", label: "Table green" }, { hex: "#df1e25", label: "Game red" }, { hex: "#f2db98", label: "Gold / cream" }],
      },
    ],
  },
  {
    slug: "creatorverse",
    index: "02",
    title: "CreatorVerse NG",
    kind: "Web platform",
    tone: "cv",
    tagline: "Build. Showcase. Collaborate.",
    summary: "A home for creators to show what they're building, find collaborators, and share milestones.",
    description:
      "A home for indie creators to show what they're building — and find the people who can help finish it.",
    tags: ["Next.js", "TypeScript", "Tailwind", "Supabase", "Vercel"],
    stack: ["Next.js 14", "TypeScript", "Tailwind CSS", "Framer Motion", "Supabase (Postgres, Auth, RLS)", "Vercel"],
    facts: [
      { k: "Type", v: "Web platform" },
      { k: "Status", v: "Live" },
      { k: "Audience", v: "Creators" },
      { k: "Sign-in", v: "Email OTP · X" },
    ],
    role: "Founder · software developer",
    contribution: "Founded the platform and built its project-first discovery and collaboration experience, with structured roles, requests and project workspaces.",
    outcomes: [
      { t: "77 stack keywords", d: "A curated search vocabulary plus 50+ skills and roles makes discovery more structured." },
      { t: "3 project stages", d: "Idea, In Development and Completed distinguish pitching from active and shipped work." },
      { t: "Live platform", d: "Project-based discovery, collaboration requests and milestone workspaces are available in one product." },
    ],
    links: [
      { href: "https://www.creatorverse.com.ng", label: "Visit live site" },
      { href: "https://x.com/creatorverse_ng", label: "Follow on X" },
    ],
    thumb: "/work/creatorverse-1200.webp",
    thumbSet: "/work/creatorverse-720.webp 720w, /work/creatorverse-1200.webp 1200w",
    thumbSize: [1200, 630],
    thumbAlt: "CreatorVerse NG artwork: three builders talking around a table",
    found: "X threads and WhatsApp groups",
    rebuilt: "One searchable place",
    media: {
      kind: "image",
      src: "/work/creatorverse-1200.webp",
      srcSet: "/work/creatorverse-720.webp 720w, /work/creatorverse-1200.webp 1200w",
      size: [1200, 630],
      alt: "CreatorVerse NG — Build. Showcase. Collaborate.",
      ratio: "wide",
    },
    blocks: [
      {
        kind: "prose",
        title: "Overview",
        lead: "A home for creators to show what they're building, and find the people who can help finish it. Built around one idea: the project, not the profile.",
        body: [
          "Indie developers and creators post what they're building, list the exact roles they still need, and find collaborators to finish it. It replaces scattered X threads and WhatsApp groups with one searchable place to showcase work, discover builders and team up.",
        ],
      },
      {
        kind: "prose",
        title: "The problem",
        body: [
          "Indie builders share projects across X threads, WhatsApp groups and personal sites. There's no central place to showcase work, no lightweight signal of who has shipped what, and finding a co-founder or a designer usually depends on personal networks. Global tools weren't designed around the local scene.",
        ],
      },
      {
        kind: "steps",
        title: "How it works",
        items: [
          { t: "Discover", d: "See what people are building." },
          { t: "Connect", d: "Find who you need." },
          { t: "Collaborate", d: "Agree on the work." },
          { t: "Build", d: "Ship it together." },
          { t: "Showcase", d: "Prove what you made." },
        ],
      },
      {
        kind: "cards",
        title: "Highlights",
        items: [
          {
            t: "Roles, not vague collabs",
            d: "Projects list the specific roles they're missing. When a request for a role is accepted, the role marks itself filled.",
          },
          {
            t: "Structured discovery",
            d: "A curated keyword system — 77 tech-stack terms, 50+ skills and roles, and 6 opportunity tags — with autocomplete only, so search stays clean.",
          },
          {
            t: "Stage badges",
            d: "Idea, In Development or Completed, so people know whether you're pitching or already building.",
          },
          {
            t: "Requests with real statuses",
            d: "Pending, accepted or moved on — with an optional portfolio link and a thread for each request.",
          },
          {
            t: "A workspace per project",
            d: "Overview, Collab and Milestones tabs, with active builders shown alongside the owner.",
          },
          {
            t: "Profiles that show work",
            d: "Cover, tabs, skills from the shared vocabulary and a short bio preview.",
          },
          {
            t: "Onboarding and moderation",
            d: "A 3-step onboarding wizard, and moderator tools to curate the keyword list.",
          },
          {
            t: "Safe by default",
            d: "Row-level security in Postgres; deleting a project means typing your own username; image uploads capped at 3MB.",
          },
        ],
      },
      {
        kind: "notes",
        title: "Design — Cyber Neon",
        body: "A locked design system for a builder audience: liquid-glass surfaces, film grain, atmospheric glows and full reduced-motion support. Mobile-first, with a bottom nav and no top header for signed-in users.",
        chips: [
          { hex: "#0D0D0D", label: "#0D0D0D · Background" },
          { hex: "#0066FF", label: "#0066FF · Primary" },
          { label: "Aa · Outfit + JetBrains Mono" },
        ],
      },
      {
        kind: "prose",
        title: "What's next",
        body: ["Version 1.1 with more features, including 2FA and social engagement."],
      },
    ],
  },
  {
    slug: "hangman-go",
    index: "03",
    title: "HangMan GO!",
    kind: "2D game",
    tone: "hm",
    tagline: "A classic word game, behind the screen.",
    summary: "A 2D indie educational game that brings the classic pen-and-paper word-guessing game behind the screen.",
    description:
      "A 2D indie educational game that brings the classic pen-and-paper word-guessing game behind the screen.",
    tags: ["LÖVE2D", "Lua", "OpenAL"],
    stack: ["LÖVE2D", "Lua", "OpenAL"],
    facts: [
      { k: "Type", v: "2D game" },
      { k: "Genre", v: "Educational word game" },
      { k: "Engine", v: "LÖVE2D" },
      { k: "Language", v: "Lua" },
    ],
    role: "Indie game developer",
    contribution: "Rebuilt the classic word-guessing loop as a standalone 2D educational game using Lua and LÖVE2D.",
    outcomes: [
      { t: "2D playable game", d: "The pen-and-paper word guessing loop is translated into a digital game." },
      { t: "Educational design", d: "Word guessing is presented as a repeatable practice activity." },
      { t: "Gameplay demonstration", d: "A recorded playthrough shows the working game." },
    ],
    links: [{ href: "https://www.youtube.com/watch?v=tHtHFlCDyFY", label: "Watch gameplay" }],
    thumb: "/work/hangman-go-1228.webp",
    thumbSet: "/work/hangman-go-720.webp 720w, /work/hangman-go-1228.webp 1228w",
    thumbSize: [1228, 680],
    thumbAlt: "HangMan GO! gameplay: the word “future” solved with three wrong guesses",
    found: "Pen and paper",
    rebuilt: "A 2D video game",
    media: { kind: "video", id: "tHtHFlCDyFY", title: "HangMan GO! gameplay" },
    blocks: [
      {
        kind: "prose",
        title: "Overview",
        lead: "A 2D indie educational video game that takes the classic word-guessing game — usually played with pen and paper — and brings it behind the screen.",
        body: [
          "HangMan GO! keeps the concept of the original game: guess the hidden word one letter at a time before you run out of tries. The difference is that it now lives in a game, with the presentation that comes with one.",
        ],
      },
      {
        kind: "cards",
        title: "Highlights",
        items: [
          { t: "The classic, reimagined", d: "The familiar pen-and-paper word game, rebuilt as a proper 2D video game." },
          { t: "Educational by design", d: "An indie educational game — word-guessing as a way to learn and practise." },
          { t: "Engine", d: "Made with LÖVE2D and Lua." },
        ],
      },
    ],
  },
  {
    slug: "campuspredict",
    index: "04",
    title: "CampusPredict",
    kind: "Web3 dApp",
    tone: "cp",
    tagline: "A prediction market for campus life.",
    summary: "A decentralized prediction market for campus life — built on Monad.",
    description: "A decentralized prediction market for campus life — built on Monad.",
    tags: ["Solidity", "Monad", "Web3.js", "MetaMask"],
    stack: ["Solidity", "Monad Testnet", "Web3.js", "MetaMask"],
    facts: [
      { k: "Type", v: "Web3 dApp" },
      { k: "Network", v: "Monad Testnet" },
      { k: "Wallet", v: "MetaMask" },
      { k: "Contracts", v: "Solidity" },
    ],
    role: "Web3 developer",
    contribution: "Built the wallet-connected market creation and voting flow, integrating the frontend with a Solidity contract on Monad testnet.",
    outcomes: [
      { t: "1 vote per wallet", d: "The smart contract enforces the voting limit." },
      { t: "4-stage flow", d: "Create a market, vote, resolve and verify its recorded outcome." },
      { t: "Testnet deployment", d: "The prototype connects a wallet to the Monad testnet." },
    ],
    badge: "Monad Testnet",
    links: [{ href: "https://campuspredict.netlify.app", label: "Open the app" }],
    thumb: "/work/campuspredict-720.webp",
    thumbSet: "/work/campuspredict-480.webp 480w, /work/campuspredict-720.webp 720w",
    thumbSize: [720, 1007],
    thumbAlt: "CampusPredict app: a form for pinning a new question, “Will the lecturer show up?”",
    found: "Campus questions without a public record",
    rebuilt: "Votes and outcomes recorded on-chain",
    media: {
      kind: "image",
      src: "/work/campuspredict-720.webp",
      srcSet: "/work/campuspredict-480.webp 480w, /work/campuspredict-720.webp 720w",
      size: [720, 1007],
      alt: "CampusPredict — post a question, everyone votes, the chain settles it",
      ratio: "portrait",
    },
    blocks: [
      {
        kind: "prose",
        title: "Overview",
        lead: "A decentralized prediction market for campus life, running on the Monad testnet. Ask a question, let people call it, and settle it on-chain.",
        body: [
          "Anyone can create a market, anyone can vote, and votes and outcomes are recorded on-chain and verifiable. Market creators resolve the result after the deadline.",
        ],
      },
      {
        kind: "steps",
        title: "How it works",
        items: [
          { t: "Create", d: "Anyone opens a market with a question and a deadline." },
          { t: "Vote", d: "Yes or No, one vote per wallet." },
          { t: "Settle", d: "The creator resolves the outcome after the deadline." },
          { t: "Verify", d: "Every action is on-chain and checkable." },
        ],
      },
      {
        kind: "cards",
        title: "Highlights",
        items: [
          { t: "Open market creation", d: "Anyone can create a market with a question and a deadline." },
          { t: "One wallet, one vote", d: "Vote Yes or No; each wallet counts once." },
          { t: "Creator settles", d: "After the deadline the creator settles the outcome." },
          { t: "Verifiable on-chain", d: "All actions are recorded on-chain so anyone can check them." },
        ],
      },
    ],
  },
  {
    slug: "melon-jelly",
    index: "05",
    title: "Melon Jelly",
    kind: "WebGPU toy",
    tone: "mj",
    tagline: "A slice of summer. A little wobble.",
    summary: "An interactive 3D watermelon jelly you can grab, stretch and wobble — a real-time soft-body simulation.",
    description:
      "An interactive 3D watermelon jelly slice you can grab, stretch and wobble — a real-time soft-body simulation in WebGPU.",
    tags: ["WebGPU", "WGSL", "JavaScript", "XPBD"],
    stack: ["WebGPU", "WGSL", "JavaScript", "XPBD"],
    facts: [
      { k: "Type", v: "WebGPU toy" },
      { k: "Series", v: "Material Studies No. 009" },
      { k: "Physics", v: "XPBD, CPU" },
      { k: "Needs", v: "A WebGPU browser" },
    ],
    role: "Creative developer",
    contribution: "Built the interactive browser simulation, combining position-based soft-body physics and native WebGPU materials with mouse and touch input.",
    outcomes: [
      { t: "Real-time soft body", d: "A tetrahedral XPBD simulation responds to grabbing, stretching and release." },
      { t: "2 input modes", d: "Mouse and touch interaction with adjustable firmness and damping." },
      { t: "1 HTML file", d: "The standalone WebGPU experiment ships as a single self-contained document." },
    ],
    badge: "Runs in your browser",
    links: [{ href: "https://chixjelly.vercel.app", label: "Open the demo" }],
    thumb: "/work/melon-jelly-still-700.webp",
    thumbSet: "/work/melon-jelly-still-700.webp 700w",
    thumbSize: [700, 470],
    thumbAlt: "A translucent watermelon jelly slice",
    found: "A slice of watermelon",
    rebuilt: "A soft body you can grab",
    media: {
      kind: "image",
      src: "/work/melon-jelly-1200.webp",
      srcSet: "/work/melon-jelly-720.webp 720w, /work/melon-jelly-1200.webp 1200w",
      size: [1200, 630],
      alt: "Melon Jelly — translucent ruby watermelon jelly slice with a glossy green rind",
      ratio: "wide",
    },
    caption: "Material Studies No. 009",
    blocks: [
      {
        kind: "prose",
        title: "Overview",
        lead: "A thick, translucent watermelon jelly slice you can pick up, pull, twist and drop — rendered live with WebGPU and simulated as a real soft body.",
        body: [
          "Grab the tip, a corner, the flesh or the rind. Let go and it wobbles, then settles back to its shape. The look is aimed at expensive gummy candy shot in a studio: glossy rind, ruby flesh you can see into, and seeds suspended inside.",
        ],
      },
      {
        kind: "steps",
        title: "How it works",
        items: [
          { t: "Simulate", d: "A tetrahedral XPBD soft body with volume preservation and a firmer rind." },
          { t: "Skin", d: "A smooth render mesh is bound to the tetrahedra, with seeds riding along." },
          { t: "Render", d: "WGSL shaders do depth absorption, refraction, Fresnel and soft contact shadows." },
          { t: "Interact", d: "Mouse and touch, with sliders for firmness and damping." },
        ],
      },
      {
        kind: "cards",
        title: "Highlights",
        items: [
          { t: "Real soft body", d: "Stable under hard drops and stretches, with no inversion or explosions." },
          { t: "Genuine WebGPU", d: "Native WGSL pipelines, with no fake fallback renderer." },
          { t: "Looks like candy", d: "Translucent flesh, pale layer, glossy striped rind and individually modeled seeds." },
          { t: "One file", d: "The whole experiment is a single self-contained HTML file." },
        ],
      },
    ],
  },
];

export function getProject(slug: string) {
  return PROJECTS.find((project) => project.slug === slug);
}

export function nextProject(slug: string) {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  if (index < 0) return PROJECTS[0];
  return PROJECTS[(index + 1) % PROJECTS.length];
}
