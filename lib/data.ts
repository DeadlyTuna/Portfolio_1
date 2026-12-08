// Everything the site says lives here. Edit this file to change content.

export const site = {
  name: "Harshvardhan Bhusari",
  short: "harsh",
  github: "https://github.com/DeadlyTuna",
  githubUser: "DeadlyTuna",
  // NOTE: this Vercel deployment returned 404 on 2026-12-08 — redeploy it or update the URL.
  photography: "https://photography-portfolio-one-delta.vercel.app",
  photographyRepo: "https://github.com/DeadlyTuna/Photography-Portfolio",
  // Add your public email / LinkedIn here and the contact section shows them.
  email: "",
  linkedin: "",
};

export type Track = "Web" | "AI / ML" | "Embedded" | "Client" | "Python";

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  blurb: string;
  tracks: Track[];
  stack: string[];
  year: number;
  repo: string;
  live?: string;
  /** /shots/<shot>.webp and /shots/<shot>-tall.webp exist when set */
  shot?: string;
  featured?: boolean;
};

const gh = (r: string) => `https://github.com/DeadlyTuna/${r}`;

export const projects: Project[] = [
  {
    slug: "vigil",
    name: "Vigil",
    tagline: "Predictive maintenance for industrial motors",
    blurb:
      "A virtual 1.5 kW induction motor and the microcontroller that watches it — ADC, DMA, RTOS tasks, DSP and a fault classifier — running in the browser with a 3D digital twin, oscilloscope, FFT and a fault-injection console.",
    tracks: ["Embedded", "Web"],
    stack: ["Next.js", "three.js", "DSP", "RTOS sim"],
    year: 2026,
    repo: gh("Vigil"),
    live: "https://vigil-alpha-two.vercel.app",
    shot: "vigil",
    featured: true,
  },
  {
    slug: "adaptive-rag",
    name: "Adaptive RAG",
    tagline: "Correct it once, it remembers",
    blurb:
      "An assistant that improves as it talks: it retires facts that went out of date, keeps the new ones and re-ranks retrieval from feedback — without retraining the model. Twelve research extensions and a benchmark with ablations.",
    tracks: ["AI / ML", "Web"],
    stack: ["Next.js", "FastAPI", "RAG", "WebGL"],
    year: 2026,
    repo: gh("Rag_adaptive"),
    live: "https://rag-adaptive.vercel.app",
    shot: "adaptive-rag",
    featured: true,
  },
  {
    slug: "analog",
    name: "Motor Fault Detection",
    tagline: "AI on an analog current signal",
    blurb:
      "A 0.1 Ω shunt, an LM358 differential amp and a Sallen-Key filter feed an Arduino ADC; a Random Forest names the fault. Live dashboard, 3D bench, Bode plots and a 20-slide viva deck.",
    tracks: ["Embedded", "AI / ML"],
    stack: ["Arduino", "Python", "Random Forest", "Next.js"],
    year: 2026,
    repo: gh("Analog"),
    live: "https://analog-9255.vercel.app",
    shot: "analog",
    featured: true,
  },
  {
    slug: "power-shift-masterclass",
    name: "The Power Shift",
    tagline: "A live-masterclass page that fills seats",
    blurb:
      "Landing page for a free leadership masterclass: a WebGL sunrise horizon, a live countdown to the session, Supabase visit analytics behind a signed-in admin view, and Meta Pixel tracking on every reserve click.",
    tracks: ["Client", "Web"],
    stack: ["Next.js 16", "three.js", "Supabase", "shadcn/ui"],
    year: 2026,
    repo: gh("PowerShift"),
    live: "https://power-shift-ten.vercel.app",
    shot: "power-shift-masterclass",
    featured: true,
  },
  {
    slug: "four-economies",
    name: "Four Economies",
    tagline: "GNI, income per head and inflation, 2022–24",
    blurb:
      "An interactive macroeconomics study of Bosnia & Herzegovina, Seychelles, Viet Nam and the Maldives, built on World Bank data.",
    tracks: ["Web"],
    stack: ["Next.js", "Data viz"],
    year: 2026,
    repo: gh("Macro_eco"),
    live: "https://macro-eco.vercel.app",
    shot: "four-economies",
    featured: true,
  },
  {
    slug: "password",
    name: "Bayesian Password Meter",
    tagline: "P(strength | password)",
    blurb:
      "Naive Bayes extended with a character-level Markov chain, trained on 200k passwords. The model runs inside the page, so what you type never leaves the browser.",
    tracks: ["AI / ML", "Web"],
    stack: ["Python", "Naive Bayes", "Markov chains", "JS"],
    year: 2026,
    repo: gh("password"),
  },
  {
    slug: "pce-consulting",
    name: "PCE Consulting",
    tagline: "Engineering consultancy, Mumbai",
    blurb: "Site for a process, control and automation engineering firm serving oil, gas and chemicals.",
    tracks: ["Client", "Web"],
    stack: ["Next.js", "TypeScript"],
    year: 2026,
    repo: gh("PCE_consulting"),
    live: "https://pce-consulting.vercel.app",
    shot: "pce-consulting",
    featured: true,
  },
  {
    slug: "yogic-pilates",
    name: "Hashtag Fit by Ashu",
    tagline: "Yoga × mat Pilates studio",
    blurb: "A calm, premium site for a trainer fusing traditional yoga with mat Pilates.",
    tracks: ["Client", "Web"],
    stack: ["JavaScript", "Motion"],
    year: 2026,
    repo: gh("yogicpillates"),
    live: "https://yogicpillates.vercel.app",
    shot: "yogic-pilates",
  },
  {
    slug: "github-dashboard",
    name: "GitHub Dashboard",
    tagline: "Explore any org's repositories",
    blurb: "Debounced org search, infinite scroll, language pie charts and a 5-minute cache. Built for GDG.",
    tracks: ["Web"],
    stack: ["React 18", "Zustand", "Axios"],
    year: 2026,
    repo: gh("GDG_frontend"),
    live: "https://gdg-frontend-alpha.vercel.app",
    shot: "github-dashboard",
  },
  {
    slug: "unified-app",
    name: "Unified App",
    tagline: "Chat, notes and a uni planner in one",
    blurb: "Realtime chat on Supabase, offline-first notes on IndexedDB and an attendance-aware university planner. Built for CodeChef VIT.",
    tracks: ["Web"],
    stack: ["Next.js", "Supabase", "Dexie"],
    year: 2025,
    repo: gh("CodeChefs_VIT"),
    live: "https://code-chefs-vit.vercel.app",
    shot: "unified-app",
  },
  {
    slug: "lifestylecoaching",
    name: "Leadership Coaching Funnels",
    tagline: "Multi-funnel coaching platform",
    blurb: "Masterclass and workshop funnels with zod-validated registration and WhatsApp confirmation.",
    tracks: ["Client", "Web"],
    stack: ["Next.js 15", "Framer Motion", "RHF + zod"],
    year: 2026,
    repo: gh("lifestylecoaching"),
  },
  {
    slug: "codechef-frontend",
    name: "Algorithm Visualizer",
    tagline: "CodeChef frontend task",
    blurb: "An interactive algorithm visualizer with a moderator interface.",
    tracks: ["Web"],
    stack: ["TypeScript", "React"],
    year: 2025,
    repo: gh("CodeChefs_FrontEnd"),
    live: "https://code-chefs-front-end.vercel.app",
    shot: "codechef-frontend",
  },
  {
    slug: "work-life-balance",
    name: "Work-Life Balance Tracker",
    tagline: "Small habits, tracked",
    blurb: "A React + Vite tracker for keeping work and life in proportion.",
    tracks: ["Web"],
    stack: ["React", "Vite"],
    year: 2026,
    repo: gh("work-life-balance-tracker"),
    live: "https://work-life-balance-tracker.vercel.app",
    shot: "work-life-balance",
  },
  {
    slug: "project-esa",
    name: "Project ESA",
    tagline: "Rooftop agriculture AI control centre",
    blurb:
      "B.Tech capstone: an ESP32 sensor rig, five irrigation controllers benchmarked from fuzzy logic to PPO, and YOLOv8 / RT-DETR / ViT crop vision behind a realtime dashboard.",
    tracks: ["AI / ML", "Embedded"],
    stack: ["ESP32", "FastAPI", "YOLOv8", "PPO"],
    year: 2026,
    repo: gh("Project_ESA"),
  },
  {
    slug: "drone-detection",
    name: "Drone Detection",
    tagline: "Drone or not, from one frame",
    blurb: "Baseline CNN, ResNet and EfficientNet compared with ablations and Weights & Biases tracking.",
    tracks: ["AI / ML", "Python"],
    stack: ["PyTorch", "EfficientNet", "W&B"],
    year: 2026,
    repo: gh("CSI_AI"),
  },
  {
    slug: "face-attendance",
    name: "Face Recognition Attendance",
    tagline: "Look at the camera, you're marked present",
    blurb: "Real-time OpenCV recognition with registration, duplicate prevention and a dark GUI.",
    tracks: ["AI / ML", "Python"],
    stack: ["OpenCV", "Python", "Tkinter"],
    year: 2025,
    repo: gh("Face_Recognition_Attendance_System-"),
  },
  {
    slug: "math-lens",
    name: "Math Lens",
    tagline: "Photograph an equation, get the roots",
    blurb: "Pix2Text OCR reads the equation, SymPy solves it.",
    tracks: ["AI / ML", "Python"],
    stack: ["Pix2Text", "SymPy", "ONNX"],
    year: 2025,
    repo: gh("GOOGLE_LENS"),
  },
  {
    slug: "chefs-court",
    name: "Chef's Court + Raja-Mantri",
    tagline: "A jury app and a multiplayer game, one backend",
    blurb: "Role-based argument and jury voting, plus the turn-based Raja-Mantri-Chor-Sipahi game.",
    tracks: ["Web"],
    stack: ["Express", "MongoDB", "JWT"],
    year: 2025,
    repo: gh("Code_Chef_Backend"),
  },
  {
    slug: "productivity-api",
    name: "Productivity API",
    tagline: "Tasks, stats and an hourly overdue cron",
    blurb: "JWT auth, filterable task CRUD and aggregated completion stats.",
    tracks: ["Web"],
    stack: ["Node", "Express", "MongoDB"],
    year: 2026,
    repo: gh("GDG_backend"),
  },
  {
    slug: "expense-tracker",
    name: "Personal Expense Tracker",
    tagline: "Where did the money go",
    blurb: "Python and SQLite.",
    tracks: ["Python"],
    stack: ["Python", "SQLite"],
    year: 2025,
    repo: gh("-Personal_Expense_Tracker"),
  },
  {
    slug: "python-games",
    name: "Snake, Paddle, Tic-Tac-Toe",
    tagline: "Where it started",
    blurb: "Three small Python games with turtle.",
    tracks: ["Python"],
    stack: ["Python", "turtle"],
    year: 2025,
    repo: gh("Snake-Game-python"),
  },
];

export const tracks: Track[] = ["Web", "AI / ML", "Embedded", "Client", "Python"];

export type Photo = {
  slug: string;
  src: string;
  /** ~1024 px, for the 3D gallery's textures. */
  mid: string;
  thumb: string;
  w: number;
  h: number;
  caption: string;
  exif: string;
  date: string;
  featured: boolean;
};

const p = (slug: string, w: number, h: number, caption: string, exif: string, date: string, featured = false): Photo => ({
  slug,
  src: `/photos/${slug}.webp`,
  mid: `/photos/${slug}-md.webp`,
  thumb: `/photos/${slug}-sm.webp`,
  w,
  h,
  caption,
  exif,
  date,
  featured,
});

// Every frame in the Photography club folder. Settings, cameras and dates come
// from each file's EXIF; WhatsApp copies and edited PNGs carry none.
// Featured frames lead the darkroom.
export const photos: Photo[] = [
  p("boudhanath", 1800, 1201, "Boudhanath, Kathmandu", "ƒ/6.3 · 1/320s · ISO 100 · Sony α7R III", "Oct 2023", true),
  p("supertrees", 1800, 1012, "Supertrees after dark, Singapore", "ƒ/1.5 · 1/10s · ISO 500 · Galaxy Note 9", "Jul 2019", true),
  p("tiger", 1800, 1200, "Tiger in the brush", "ƒ/5.6 · 1/250s · ISO 1800 · Nikon D7500", "Oct 2025", true),
  p("great-wall", 1201, 1800, "The Great Wall, on the ridge", "ƒ/7.1 · 1/200s · ISO 100 · Sony α7R III", "May 2023", true),
  p("niagara-night", 1800, 1200, "Niagara Falls, lit at night", "ƒ/5.6 · 1/15s · ISO 3200 · Canon 600D", "Apr 2016", true),
  p("surf", 1800, 1201, "Surf on the rocks", "ƒ/4 · 1/160s · ISO 125 · Sony α7R III", "Jul 2019", true),
  p("peak", 1800, 1013, "Snow peak, last light", "ƒ/4.9 · 1/100s · ISO 80 · Galaxy S21 Ultra", "May 2022", true),
  p("golden-gate", 1800, 1350, "Golden Gate Bridge", "ƒ/2.2 · 1/2747s · ISO 25 · iPhone 6s", "Oct 2016", true),
  p("prayer-lake", 1350, 1800, "Prayer flags over still water", "ƒ/1.69 · 1/1306s · ISO 50 · Xiaomi", "Oct 2023", true),
  p("temple-mist", 1201, 1800, "Temple in the cloud", "ƒ/4.5 · 1/125s · ISO 100 · Sony α7R III", "May 2023", true),
  p("dune", 1800, 875, "Dune ridge", "ƒ/2.4 · 1/323s · ISO 25 · Galaxy Note 9", "Dec 2018", true),
  p("heart", 1800, 875, "Heart on the horizon", "ƒ/1.5 · 1/4000s · ISO 50 · Galaxy Note 9", "Jan 2019", true),
  p("dune-figure", 1800, 875, "One figure in the dunes", "ƒ/2.4 · 1/225s · ISO 50 · Galaxy Note 9", "Dec 2018"),
  p("cliffs", 1800, 1012, "Cliffs over the sea", "ƒ/2.4 · 1/145s · ISO 50 · Galaxy Note 9", "Jul 2019"),
  p("peaks-240", 1800, 1350, "Peaks at 240 mm", "ƒ/4.9 · 1/50s · ISO 64 · Galaxy S21 Ultra", "May 2022"),
  p("spotlight", 1201, 1800, "One spotlight", "ƒ/2.8 · 1/80s · ISO 125 · Sony α7R III", "Sep 2023"),
  p("blue-stage", 1201, 1800, "Blue stage", "ƒ/5.6 · 1/1250s · ISO 1250 · Sony α7R III", "Sep 2023"),
  p("light-show", 1201, 1800, "Light show", "ƒ/5.6 · 1/1600s · ISO 1250 · Sony α7R III", "Sep 2023"),
  p("garuda", 1800, 1201, "Garuda Wisnu Kencana, Bali", "ƒ/11 · 1/100s · ISO 100 · Sony α7R III", "Jul 2019"),
  p("blue-ridges", 1800, 1201, "Ridges going blue", "ƒ/3.2 · 1/100s · ISO 100 · Sony α7R III", "Oct 2023"),
  p("island", 1800, 1201, "Island, open water", "ƒ/5 · 1/2000s · ISO 100 · Sony α7R III", "Nov 2019"),
  p("haze-sun", 1800, 1012, "Sun through the haze", "ƒ/5 · 1/80s · ISO 100 · Sony α7R III", "May 2022"),
  p("mist-path", 1201, 1800, "Path into the mist", "ƒ/5 · 1/160s · ISO 8000 · Sony α7R III", "May 2023"),
  p("tiger-falls", 1280, 854, "Tiger over the falls", "", ""),
  p("summit", 1600, 1067, "On the edge", "ƒ/7.1 · 1/200s · ISO 100 · Nikon D3100", "Mar 2011"),
  p("manhattan", 1800, 1013, "Manhattan from above", "1/60s · ISO 157 · Xiaomi Mi 3", "Apr 2016"),
  p("valley-gold", 1800, 1350, "Valley at golden hour", "ƒ/1.69 · 1/790s · ISO 50 · Xiaomi", "Oct 2023"),
  p("cloud-valley", 1800, 1350, "A cloud over the valley", "ƒ/1.69 · 1/546s · ISO 50 · Xiaomi", "Oct 2023"),
  p("autumn-forest", 1800, 1350, "Forest floor in autumn", "ƒ/2.2 · 1/30s · ISO 50 · iPhone 6s", "Oct 2016"),
  p("fog-road", 1800, 1350, "Road into the fog", "ƒ/2.2 · 1/120s · ISO 25 · iPhone 6s", "Oct 2016"),
  p("canyon-cloud", 1800, 1350, "Low cloud on the ridges", "ƒ/2.2 · 1/151s · ISO 25 · iPhone 6s", "Oct 2016"),
  p("pacific", 1800, 1350, "California coast", "ƒ/2.2 · 1/170s · ISO 25 · iPhone 6s", "Oct 2016"),
  p("village", 1800, 1350, "Village below the ridge", "ƒ/2.2 · 1/1451s · ISO 25 · iPhone 6s", "Dec 2016"),
  p("behind-the-lens", 1280, 960, "Behind the lens", "", ""),
  p("morning-lawn", 1280, 960, "Morning on the lawn", "", ""),
  p("wading", 960, 1280, "Wading into the sunset", "", ""),
  p("moon-cloud", 1280, 960, "Moon over a lit cloud", "", ""),
  p("green-valley", 1600, 1200, "Green valley, haze", "", ""),
  p("tiger-grass", 1080, 782, "Tiger in the long grass", "", ""),
  p("fireworks", 1600, 900, "Fireworks over the water", "", ""),
  p("pinnacle", 1040, 585, "Rock pinnacle, backlit", "", "Feb 2017"),
  p("pinnacle-trail", 1040, 585, "The trail to the pinnacle", "", "Feb 2017"),
  p("city-dusk", 1600, 1263, "City lights at dusk", "", ""),
  p("statue-sun", 1361, 1049, "Sun behind the statue", "", ""),
  p("statue-sun-2", 1361, 907, "Sun behind the statue, again", "", ""),
  p("table-hills", 1600, 1067, "Flat-topped hills in haze", "", ""),
  p("horseshoe", 1280, 853, "Niagara, the Horseshoe", "", ""),
  p("headlands", 1280, 960, "Headlands and surf", "", ""),
  p("gorge-bridge", 1280, 853, "Bridge over the Niagara gorge", "", ""),
  p("lifted", 960, 1280, "Lifted up", "", ""),
  p("rock-surf", 1280, 960, "Rock in the surf", "", ""),
  p("boats-dawn", 1280, 960, "Boats at first light", "", ""),
  p("boats-dawn-2", 1280, 960, "Boats at first light, again", "", ""),
  p("window-seat", 653, 1160, "Window seat", "", ""),
  p("desert", 1647, 568, "Desert", "", ""),
  p("wing", 823, 856, "Wing over the clouds", "", ""),
];

export const frame = (slug: string) => {
  const f = photos.find((x) => x.slug === slug);
  if (!f) throw new Error(`No photo "${slug}"`);
  return f;
};

export const education = [
  {
    when: "2025 —",
    title: "B.Tech, Electronics & Communication",
    where: "VIT Vellore",
    note: "Signals, circuits, embedded systems — the half of me that solders.",
  },
  {
    when: "2025 —",
    title: "BS, Data Science & Applications",
    where: "IIT Madras (online)",
    note: "Running in parallel. Statistics, ML, and a lot of notebooks.",
  },
  {
    when: "2025",
    title: "Class 12",
    where: "Allen",
    note: "78%",
  },
  {
    when: "2023",
    title: "Class 10",
    where: "Greenwood High School",
    note: "91%",
  },
];

/**
 * Every public repo, by the day it was created on GitHub (snapshot 8 Dec 2026).
 * Forks and two personal repos are left out.
 */
export const shipLog: { repo: string; started: string; lang: string }[] = [
  { repo: "Tic-Tac-Toe-game", started: "2025-11-02", lang: "Python" },
  { repo: "Snake-Game-python", started: "2025-11-02", lang: "Python" },
  { repo: "Paddle_game", started: "2025-11-02", lang: "Python" },
  { repo: "-Personal_Expense_Tracker", started: "2025-11-02", lang: "Python" },
  { repo: "Face_Recognition_Attendance_System-", started: "2025-11-02", lang: "Python" },
  { repo: "Weather-App", started: "2025-11-02", lang: "JavaScript" },
  { repo: "GOOGLE_LENS", started: "2025-11-03", lang: "Python" },
  { repo: "Portfolio", started: "2025-12-04", lang: "TypeScript" },
  { repo: "CodeChefs_VIT", started: "2025-12-10", lang: "TypeScript" },
  { repo: "Code_Chef_Backend", started: "2025-12-13", lang: "" },
  { repo: "CodeChefs_FrontEnd", started: "2025-12-14", lang: "TypeScript" },
  { repo: "CSI_WEBDEV", started: "2026-01-10", lang: "JavaScript" },
  { repo: "CSI_AI", started: "2026-01-10", lang: "Python" },
  { repo: "GDG_backend", started: "2026-01-18", lang: "" },
  { repo: "GDG_python", started: "2026-01-18", lang: "Python" },
  { repo: "GDG_frontend", started: "2026-01-20", lang: "JavaScript" },
  { repo: "Konnichiwow_task", started: "2026-01-29", lang: "" },
  { repo: "work-life-balance-tracker", started: "2026-02-10", lang: "JavaScript" },
  { repo: "Topogrpahy_mapper", started: "2026-03-28", lang: "" },
  { repo: "java_hackathon", started: "2026-03-31", lang: "HTML" },
  { repo: "demo", started: "2026-05-18", lang: "JavaScript" },
  { repo: "yogicpillates", started: "2026-06-22", lang: "JavaScript" },
  { repo: "PCE_consulting", started: "2026-06-25", lang: "TypeScript" },
  { repo: "idp_demo", started: "2026-07-09", lang: "" },
  { repo: "cherry_app", started: "2026-08-04", lang: "" },
  { repo: "Project_ESA", started: "2026-09-03", lang: "Python" },
  { repo: "lifestylecoaching", started: "2026-09-16", lang: "TypeScript" },
  { repo: "Rag_adaptive", started: "2026-10-04", lang: "TypeScript" },
  { repo: "the-power-shift", started: "2026-10-05", lang: "TypeScript" },
  { repo: "Vigil", started: "2026-10-05", lang: "TypeScript" },
  { repo: "Analog", started: "2026-10-06", lang: "TypeScript" },
  { repo: "Macro_eco", started: "2026-10-07", lang: "TypeScript" },
  { repo: "password", started: "2026-10-08", lang: "JavaScript" },
  { repo: "PowerShift", started: "2026-10-31", lang: "TypeScript" },
  { repo: "Photography-Portfolio", started: "2026-11-14", lang: "TypeScript" },
];
