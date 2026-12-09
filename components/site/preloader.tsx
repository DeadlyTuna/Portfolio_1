"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { markRevealed } from "./intro-state";

import IntroRipple, { type Point } from "./intro-ripple";

type Phase = "load" | "film" | "reveal" | "done";

const FEATHER = 80;
// Long enough to see the boat sail, even when everything is already cached.
const MIN_LOAD_MS = 2600;

/** What the counter waits on, in order, with its share of the 100. */
const STEPS = [
  { key: "type", label: "Loading type", weight: 15 },
  { key: "clip", label: "Loading the intro", weight: 70 },
  { key: "settle", label: "Calibrating", weight: 15 },
] as const;
type StepKey = (typeof STEPS)[number]["key"];

/**
 * Opening sequence, on every page load:
 * 1. a loader counts real progress under a small emblem: a sailboat bobbing on the swell,
 * 2. the trace collapses to a point and the dot-field clip fades up and plays,
 * 3. the last drop lands, the name lifts, and a glowing circle opens the page from that spot
 *    while the clip racks out of focus and the page racks in.
 * Skip button or Esc fades straight to the page. Reduced motion never shows it (CSS hides it before
 * any JavaScript runs, and the effect below removes it).
 */
export function Preloader() {
  const [phase, setPhase] = React.useState<Phase>("load");
  const [done, setDone] = React.useState<Set<StepKey>>(() => new Set());
  // Share of the intro downloaded so far (0-1): the clip step fills the counter as it arrives.
  const [clipShare, setClipShare] = React.useState(0);
  const lastProgressAt = React.useRef(0);
  const progress = useMotionValue(0);
  // The percentage is written straight into the text from the motion value: no React render per frame.
  const percent = useTransform(progress, (v) => `${Math.round(v)}%`);

  const hole = useMotionValue(-FEATHER);
  const edge = useTransform(hole, (h) => h + FEATHER);
  const ring = useTransform(hole, (h) => Math.max(0, 2 * (h + FEATHER / 2)));
  const ringOpacity = useTransform(hole, [-FEATHER, 40, 900], [0, 1, 0]);
  const cx = useMotionValue(50);
  const cy = useMotionValue(50);
  const ringLeft = useMotionTemplate`${cx}%`;
  const ringTop = useMotionTemplate`${cy}%`;
  const fade = useMotionValue(1);
  const focus = useMotionValue(0); // 0 sharp → 1 racked out
  const filmScale = useTransform(focus, [0, 1], [1, 1.12]);
  const filmBlurPx = useTransform(focus, [0, 1], [0, 12]);
  const filmBlur = useMotionTemplate`blur(${filmBlurPx}px)`;
  const mask = useMotionTemplate`radial-gradient(circle at ${cx}% ${cy}%, transparent ${hole}px, #000 ${edge}px)`;

  const opening = React.useRef(false);

  const step = React.useCallback((k: StepKey) => {
    setDone((s) => (s.has(k) ? s : new Set(s).add(k)));
  }, []);

  const finish = React.useCallback(() => {
    document.documentElement.style.overflow = "";
    window.__lenis?.start();
    markRevealed();
    setPhase("done");
  }, []);

  // Open the page from where the last drop landed (the intro reports it on screen), wide enough to clear
  // every corner. Called at the reveal moment, and if the intro ends or fails: whichever comes
  // first wins, and a reveal already under way is never cut short.
  const reveal = React.useCallback((from?: Point) => {
    if (opening.current) return;
    opening.current = true;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = from?.x ?? w / 2;
    const y = from?.y ?? h / 2;
    cx.set((x / w) * 100);
    cy.set((y / h) * 100);
    const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + FEATHER;
    markRevealed();
    setPhase("reveal");
    void animate(focus, 1, { duration: 1.5, ease: [0.4, 0, 0.6, 1] });
    void animate(hole, far, { duration: 1.5, ease: [0.55, 0, 0.2, 1] }).then(finish);
  }, [cx, cy, hole, focus, finish]);

  const skip = React.useCallback(() => {
    opening.current = true;
    markRevealed();
    void animate(fade, 0, { duration: 0.5, ease: "easeOut" }).then(finish);
  }, [fade, finish]);

  // Start: lock scrolling and track the steps that don't come from the clip.
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Only readable in the browser, after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      finish();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    window.scrollTo(0, 0);
    let live = true;
    void document.fonts.ready.then(() => live && step("type"));
    const settle = window.setTimeout(() => step("settle"), MIN_LOAD_MS);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => {
      live = false;
      window.clearTimeout(settle);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish, skip, step]);

  // A slow connection may take a while, and that's fine while bytes keep arriving. If the download
  // makes no progress for 10 s, go straight to the page. Once it plays, the clip's own watchdog takes over.
  React.useEffect(() => {
    if (phase !== "load") return;
    lastProgressAt.current = performance.now();
    const id = window.setInterval(() => {
      if (!document.hidden && performance.now() - lastProgressAt.current > 10000) skip();
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, skip]);

  // The counter eases toward the share of steps finished; at 100 the loader hands over to the clip.
  React.useEffect(() => {
    if (phase !== "load") return;
    const target = Math.round(
      STEPS.reduce((n, s) => n + (done.has(s.key) ? s.weight : s.key === "clip" ? s.weight * clipShare : 0), 0),
    );
    const all = target === 100;
    const a = animate(progress, Math.max(target, 8), { duration: all ? 0.5 : 0.8, ease: [0.3, 0, 0.2, 1] });
    if (all) void a.then(() => setPhase((p) => (p === "load" ? "film" : p)));
    return () => a.stop();
  }, [done, clipShare, phase, progress]);

  const onReady = React.useCallback(() => step("clip"), [step]);
  const onProgress = React.useCallback((share: number) => {
    lastProgressAt.current = performance.now();
    // In 10% steps, so the loader re-renders a handful of times during the download, not per chunk.
    const stepped = Math.floor(share * 10) / 10;
    setClipShare((s) => (s === stepped ? s : stepped));
  }, []);

  if (phase === "done") return null;

  const pending = STEPS.find((s) => !done.has(s.key));

  return (
    <>
      <motion.div
        className="intro-overlay fixed inset-0 z-[90] overflow-hidden bg-[#091216]"
        // The mask and the blur only exist during the reveal: even at zero they make the browser
        // repaint the whole screen through an extra pass on every frame of the loader.
        style={
          phase === "reveal" ? { WebkitMaskImage: mask, maskImage: mask, opacity: fade } : { opacity: fade }
        }
        role="presentation"
      >
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "load" ? 0 : 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={phase === "reveal" ? { scale: filmScale, filter: filmBlur } : undefined}
        >
          <IntroRipple playing={phase !== "load"} onProgress={onProgress} onReady={onReady} onReveal={reveal} onEnd={reveal} />
          {/* The clip's film grain, a still texture over the field. */}
          <div aria-hidden className="film-grain" />
        </motion.div>

        <AnimatePresence>
          {phase === "load" && (
            <motion.div key="loader" className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: 0.25 }}>
              <div
                className="intro-rise absolute left-6 top-6 font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--paper)]/70 sm:left-10 sm:top-8"
              >
                Harshvardhan Bhusari
                <div className="mt-1 hidden text-[var(--haze)]/70 sm:block">Engineer · Developer · Photographer</div>
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center gap-7 px-6 text-center sm:gap-9">
                <SeaEmblem />
                <div>
                  <p
                    role="status"
                    className="font-display text-[clamp(2.2rem,7vw,5.75rem)] font-black uppercase leading-[0.9] tracking-tight text-[var(--paper)]"
                  >
                    Site loading,
                    <br />
                    please wait
                    <span aria-hidden className="loading-dots">
                      <span>.</span>
                      <span>.</span>
                      <span>.</span>
                    </span>
                  </p>
                  <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--haze)]">
                    <span className="text-[var(--signal)]">›</span> {pending?.label ?? "Ready"} ·{" "}
                    <motion.span className="tabular-nums text-[var(--paper)]">{percent}</motion.span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {phase !== "reveal" && (
          <button
            type="button"
            onClick={skip}
            className="absolute right-5 top-5 z-10 rounded-md border border-[var(--line)] bg-[#091216]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--paper)]/70 backdrop-blur-sm transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)] sm:right-8 sm:top-7"
          >
            Skip intro
          </button>
        )}
      </motion.div>

      {/* A thin glowing ring rides the edge of the opening, like light catching a lens rim. */}
      {phase === "reveal" && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed z-[91] rounded-full border border-[rgba(111,225,232,0.6)] shadow-[0_0_40px_rgba(111,225,232,0.35),inset_0_0_40px_rgba(111,225,232,0.2)]"
          style={{ left: ringLeft, top: ringTop, width: ring, height: ring, x: "-50%", y: "-50%", opacity: ringOpacity }}
        />
      )}
    </>
  );
}

// One wave shape, two identical tiles wide, so sliding it left by half loops without a seam.
function wavePath(amp: number, periods: number) {
  const W = 1440;
  const H = 60;
  const mid = amp + 4;
  let d = `M0 ${H} L0 ${mid}`;
  for (let x = 0; x <= 2 * W; x += 24) d += ` L${x} ${(mid + amp * Math.sin((2 * Math.PI * periods * x) / W)).toFixed(1)}`;
  return `${d} L${2 * W} ${H} Z`;
}

const WAVES = [
  { top: "0%", d: wavePath(9, 1), color: "#0f3843", duration: "7s", reverse: true },
  { top: "14%", d: wavePath(10, 2), color: "#134a55", duration: "4.5s", reverse: false },
];

/**
 * The loader's emblem: a small round window onto the sea, with a moon and a sailboat bobbing and
 * drifting on the swell. Transforms only, so it runs on the compositor and stays smooth while the page
 * loads underneath; memoised, so loader updates never re-render it. In the server HTML: shows on first paint.
 */
const SeaEmblem = React.memo(function SeaEmblem() {
  return (
    <div
      aria-hidden
      className="relative isolate aspect-square w-[clamp(120px,15vw,168px)] overflow-hidden rounded-full border border-[rgba(111,225,232,0.35)] bg-[linear-gradient(180deg,#0b1c23_0%,#10303a_100%)] shadow-[0_0_50px_rgba(111,225,232,0.12)]"
    >
      <div className="absolute right-[20%] top-[16%] h-[13%] w-[13%] rounded-full bg-[#e8f1f2] shadow-[0_0_18px_4px_rgba(232,241,242,0.25)]" />
      <div className="absolute inset-x-0 bottom-0 h-[40%]">
        <div className="boat-drift absolute bottom-[78%] left-1/2 w-[46%]">
          <div className="boat-bob">
            <Boat />
          </div>
        </div>
        {WAVES.map((w) => (
          <Wave key={w.top} {...w} />
        ))}
      </div>
    </div>
  );
});

function Wave({ top, d, color, duration, reverse }: (typeof WAVES)[number]) {
  return (
    <div className="absolute inset-x-0 bottom-0" style={{ top }}>
      <svg
        className="sea-wave absolute left-0 top-0 h-[18px] w-[200%]"
        viewBox="0 0 2880 60"
        preserveAspectRatio="none"
        style={{ animationDuration: duration, animationDirection: reverse ? "reverse" : "normal" }}
      >
        <path d={d} fill={color} />
        <path d={d} fill="none" stroke="rgba(111,225,232,0.4)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 top-[17px]" style={{ background: color }} />
    </div>
  );
}
function Boat() {
  return (
    <svg viewBox="0 0 200 170" className="block h-auto w-full">
      {/* flag */}
      <path d="M100 8 L124 15 L100 22 Z" fill="#f2c46b" />
      {/* mast */}
      <rect x="98" y="8" width="4" height="114" rx="1.5" fill="#e8f1f2" />
      {/* mainsail and jib */}
      <path d="M105 20 C128 52 150 84 168 114 L105 114 Z" fill="#e8f1f2" />
      <path d="M95 30 C80 60 62 88 42 114 L95 114 Z" fill="#6fe1e8" fillOpacity="0.9" />
      {/* hull */}
      <path d="M8 122 L192 122 L166 160 Q164 164 158 164 L44 164 Q38 164 35 160 Z" fill="#f2c46b" />
      <path d="M14 130 L186 130" stroke="#091216" strokeOpacity="0.35" strokeWidth="3" />
      <circle cx="70" cy="145" r="5" fill="#091216" fillOpacity="0.45" />
      <circle cx="100" cy="145" r="5" fill="#091216" fillOpacity="0.45" />
      <circle cx="130" cy="145" r="5" fill="#091216" fillOpacity="0.45" />
    </svg>
  );
}
