"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useTransform } from "framer-motion";
import { IntroFilm } from "./intro-film";
import { markRevealed } from "./intro-state";

type Phase = "film" | "reveal" | "done";

const COUNT_MS = 900;
const SEEN = "hb-intro-seen";

/**
 * Opening sequence, once per visit (sessionStorage), so clicking around doesn't replay it:
 * 1. a dot field fades up while a counter tunes to 100,
 * 2. drops ripple through it under the name,
 * 3. one last drop lands in the centre and its ripple carries the page in.
 * Skip button or Esc fades straight to the page; reduced motion skips it.
 */
export function Preloader() {
  const [phase, setPhase] = React.useState<Phase>("film");
  const [count, setCount] = React.useState(0);
  const hole = useMotionValue(-200);
  const edge = useTransform(hole, (h) => h + 60);
  const fade = useMotionValue(1);
  const mask = useMotionTemplate`radial-gradient(circle at 50% 50%, transparent ${hole}px, #000 ${edge}px)`;

  const finish = React.useCallback(() => {
    document.documentElement.style.overflow = "";
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {}
    markRevealed();
    setPhase("done");
  }, []);

  const reveal = React.useCallback(() => {
    markRevealed();
    setPhase((p) => (p === "film" ? "reveal" : p));
  }, []);

  const skip = React.useCallback(() => {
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
    return () => {
      c.stop();
      window.removeEventListener("keydown", onKey);
    };
  }, [finish, skip]);

  if (phase === "done") return null;

  return (
    <motion.div
      className="fixed inset-0 z-[90] overflow-hidden bg-[var(--ink)]"
      style={{ WebkitMaskImage: mask, maskImage: mask, opacity: fade }}
      role="presentation"
    >
      <IntroFilm delay={COUNT_MS} hole={hole} onReveal={reveal} onEnd={finish} />

      <AnimatePresence>
        {phase === "film" && count >= 100 && (
          <motion.div
            key="title"
            initial={{ opacity: 0, letterSpacing: "0.2em" }}
            animate={{ opacity: 1, letterSpacing: "0em" }}
            exit={{ opacity: 0, scale: 1.06, filter: "blur(8px)" }}
            transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            className="pointer-events-none absolute inset-0 grid place-items-center text-center"
          >
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.5em] text-[var(--signal)]">Signal &amp; exposure</div>
              <div className="mt-3 font-display text-[clamp(3rem,10vw,8rem)] font-black uppercase leading-[0.85] text-[var(--paper)]">
                Harshvardhan
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
          className="absolute right-5 top-5 rounded-md border border-[var(--line)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--paper)]/70 hover:border-[var(--signal)] hover:text-[var(--signal)]"
        >
          Skip intro
        </button>
      )}
    </motion.div>
  );
}
