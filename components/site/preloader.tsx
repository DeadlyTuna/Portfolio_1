"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { markRevealed } from "./intro-state";

import IntroVideo, { type Point } from "./intro-video";

type Phase = "load" | "film" | "reveal" | "done";

const FEATHER = 80;
const MIN_LOAD_MS = 1100;

/** What the counter waits on, in order, with its share of the 100. */
const STEPS = [
  { key: "type", label: "Loading type", weight: 15 },
  { key: "clip", label: "Loading the intro", weight: 70 },
  { key: "settle", label: "Calibrating", weight: 15 },
] as const;
type StepKey = (typeof STEPS)[number]["key"];

/**
 * Opening sequence, on every page load:
 * 1. a loader counts real progress while a scope trace settles from noise to a flat line,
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
  const [count, setCount] = React.useState(0);
  useMotionValueEvent(progress, "change", (v) => setCount(Math.round(v)));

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

  // Open the page from where the last drop landed (the video reports it on screen), wide enough to clear
  // every corner. Called at the reveal moment, and if the video ends, stalls or fails: whichever comes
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
    // Whole percents only, so a fast download doesn't re-render the loader per network chunk.
    setClipShare((s) => (Math.round(share * 100) === Math.round(s * 100) ? s : share));
  }, []);

  if (phase === "done") return null;

  const pending = STEPS.find((s) => !done.has(s.key));

  return (
    <>
      <motion.div
        className="intro-overlay fixed inset-0 z-[90] overflow-hidden bg-[#091216]"
        style={{ WebkitMaskImage: mask, maskImage: mask, opacity: fade }}
        role="presentation"
      >
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "load" ? 0 : 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{ scale: filmScale, filter: filmBlur }}
        >
          <IntroVideo playing={phase !== "load"} onProgress={onProgress} onReady={onReady} onReveal={reveal} onEnd={reveal} />
        </motion.div>

        <AnimatePresence>
          {phase === "load" && (
            <motion.div key="loader" className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: 0.25 }}>
              <div aria-hidden className="intro-scan" />
              <Trace progress={progress} />

              <div
                className="intro-rise absolute left-6 top-6 font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--paper)]/70 sm:left-10 sm:top-8"
              >
                Harshvardhan Bhusari
                <div className="mt-1 hidden text-[var(--haze)]/70 sm:block">Engineer · Developer · Photographer</div>
              </div>

              <motion.div exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.4 }}>
                <div className="absolute bottom-8 left-6 font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--haze)] sm:bottom-10 sm:left-10">
                  <span className="text-[var(--signal)]">›</span>{" "}
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={pending?.key ?? "ready"}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="inline-block"
                    >
                      {pending?.label ?? "Ready"}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="absolute bottom-5 right-6 font-display text-[22vw] font-black leading-[0.8] text-[var(--paper)] tabular-nums sm:bottom-6 sm:right-10 sm:text-[13vw]">
                  {String(count).padStart(3, "0")}
                </div>
              </motion.div>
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

/**
 * A scope trace across the middle of the screen: it sweeps left to right with the progress and
 * settles from noise to a flat line as loading completes, then shrinks to a point when the loader leaves.
 */
function Trace({ progress }: { progress: MotionValue<number> }) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fit = () => {
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    fit();
    window.addEventListener("resize", fit);
    const t0 = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const t = (now - t0) / 1000;
      const p = Math.min(1, progress.get() / 100);
      const w = c.width;
      const h = c.height;
      const mid = h / 2;
      const amp = (1 - p) ** 1.6 * h * 0.32;
      const end = w * p;
      ctx.clearRect(0, 0, w, h);
      // Faint full-width baseline: the zero the trace is settling onto.
      ctx.fillStyle = "rgba(232,241,242,0.08)";
      ctx.fillRect(0, mid - 0.5 * dpr, w, dpr);
      ctx.beginPath();
      for (let x = 0; x <= end; x += 3 * dpr) {
        const u = x / w;
        const wave = 0.55 * Math.sin(u * 26 + t * 7) + 0.3 * Math.sin(u * 71 - t * 11) + 0.15 * Math.sin(u * 160 + t * 23);
        const y = mid + amp * wave * Math.sin(Math.PI * Math.min(1, u * 1.4));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(111,225,232,0.95)";
      ctx.lineWidth = 1.5 * dpr;
      ctx.shadowColor = "rgba(111,225,232,0.8)";
      ctx.shadowBlur = 12 * dpr;
      ctx.stroke();
      // Bright head where the sweep is.
      if (p > 0 && p < 1) {
        ctx.beginPath();
        ctx.arc(end, mid, 2.5 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = "#e8f1f2";
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, [progress]);

  return (
    <motion.canvas
      ref={ref}
      aria-hidden
      className="absolute inset-x-0 top-1/2 h-48 w-full -translate-y-1/2"
      exit={{ scaleX: 0, opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.7, 0, 0.3, 1] }}
    />
  );
}
