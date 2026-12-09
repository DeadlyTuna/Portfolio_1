"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useTransform } from "framer-motion";
import { markRevealed } from "./intro-state";

// Remotion and the clip's fonts are only needed for the intro, so they load in their own chunk.
const IntroVideo = dynamic(() => import("./intro-video"), { ssr: false });

type Phase = "film" | "reveal" | "done";

const COUNT_MS = 900;
const SEEN = "hb-intro-seen";
const FEATHER = 70;

/**
 * Opening sequence, once per visit (sessionStorage), so clicking around doesn't replay it:
 * 1. a counter tunes to 100 while the dot field wakes up,
 * 2. drops ripple through it on the beat,
 * 3. the last drop lands, the name lifts, and a widening circle opens the page from that spot.
 * Skip button or Esc fades straight to the page; reduced motion skips it.
 */
export function Preloader() {
  const [phase, setPhase] = React.useState<Phase>("film");
  const [count, setCount] = React.useState(0);
  const hole = useMotionValue(-FEATHER);
  const edge = useTransform(hole, (h) => h + FEATHER);
  const cy = useMotionValue(50);
  const fade = useMotionValue(1);
  const mask = useMotionTemplate`radial-gradient(circle at 50% ${cy}%, transparent ${hole}px, #000 ${edge}px)`;

  const finish = React.useCallback(() => {
    document.documentElement.style.overflow = "";
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {}
    markRevealed();
    setPhase("done");
  }, []);

  // Open the page from where the last drop landed (just under the headline), wide enough to clear every corner.
  // Called on the reveal frame, at the clip's end and by the failsafe: whichever comes first wins, and a
  // reveal already under way is never cut short.
  const opening = React.useRef(false);
  const reveal = React.useCallback(() => {
    if (opening.current) return;
    opening.current = true;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const unit = Math.min(w, h) / 100;
    const y = Math.min(h * 0.8, h * (h > w ? 0.37 : 0.39) + unit * 14);
    cy.set((y / h) * 100);
    const far = Math.hypot(w / 2, Math.max(y, h - y)) + FEATHER;
    markRevealed();
    setPhase((p) => (p === "film" ? "reveal" : p));
    void animate(hole, far, { duration: 1.25, ease: [0.55, 0, 0.25, 1] }).then(finish);
  }, [cy, hole, finish]);

  const skip = React.useCallback(() => {
    opening.current = true;
    markRevealed();
    void animate(fade, 0, { duration: 0.45, ease: "easeOut" }).then(finish);
  }, [fade, finish]);

  React.useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) === "1";
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Both can only be read in the browser, after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      finish();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const c = animate(0, 100, { duration: COUNT_MS / 1000, ease: [0.7, 0, 0.3, 1], onUpdate: (v) => setCount(Math.round(v)) });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    // If the clip can't load or play, don't hold the page hostage.
    const failsafe = window.setTimeout(reveal, 12000);
    return () => {
      c.stop();
      window.clearTimeout(failsafe);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish, skip, reveal]);

  if (phase === "done") return null;

  return (
    <motion.div
      className="fixed inset-0 z-[90] overflow-hidden bg-[#0e1210]"
      style={{ WebkitMaskImage: mask, maskImage: mask, opacity: fade }}
      role="presentation"
    >
      <IntroVideo onReveal={reveal} onEnd={reveal} />

      <AnimatePresence>
        {count < 100 && (
          <motion.div key="count" exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.4 }}>
            <div className="absolute bottom-8 left-6 font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--haze)] sm:left-10">
              Tuning in
            </div>
            <div className="absolute bottom-6 right-6 font-display text-[22vw] font-black leading-[0.8] text-[var(--paper)] tabular-nums sm:right-10 sm:text-[14vw]">
              {String(count).padStart(3, "0")}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "film" && (
        <button
          type="button"
          onClick={skip}
          className="absolute right-5 top-5 z-10 rounded-md border border-[var(--line)] bg-[#0e1210]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--paper)]/70 hover:border-[var(--signal)] hover:text-[var(--signal)]"
        >
          Skip intro
        </button>
      )}
    </motion.div>
  );
}
