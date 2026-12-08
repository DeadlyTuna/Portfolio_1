"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";

type Mode = "signal" | "exposure";

const FINE = "(pointer: fine)";
const finePointer = () => window.matchMedia(FINE).matches;
const subscribePointer = (cb: () => void) => {
  const mq = window.matchMedia(FINE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The signature: an oscilloscope reticle with live coordinates over the
 * engineering half of the page, which turns into a camera viewfinder over the
 * photography half (any element with data-cursor="exposure").
 */
export function Cursor() {
  const enabled = React.useSyncExternalStore(subscribePointer, finePointer, () => false);
  const [mode, setMode] = React.useState<Mode>("signal");
  const [label, setLabel] = React.useState<string | null>(null);
  const [down, setDown] = React.useState(false);
  const [hidden, setHidden] = React.useState(true);
  const readout = React.useRef<HTMLDivElement>(null);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 900, damping: 60, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 900, damping: 60, mass: 0.4 });

  React.useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");

    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHidden(false);
      if (readout.current) {
        readout.current.textContent = `X ${String(Math.round(e.clientX)).padStart(4, "0")}  Y ${String(Math.round(e.clientY + window.scrollY)).padStart(5, "0")}`;
      }
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t?.closest) return;
      const zone = t.closest<HTMLElement>("[data-cursor]");
      const z = zone?.dataset.cursor;
      setMode(t.closest("[data-cursor='exposure']") ? "exposure" : "signal");
      const labelled = t.closest<HTMLElement>("[data-cursor-label]");
      if (labelled) setLabel(labelled.dataset.cursorLabel ?? null);
      else if (z === "drag") setLabel("Drag");
      else if (t.closest("a, button, [role='button'], input, textarea, label")) setLabel("");
      else setLabel(null);
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onLeave = () => setHidden(true);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerover", onOver);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const active = label !== null;
  const color = mode === "exposure" ? "var(--safelight)" : "var(--signal)";

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] mix-blend-normal"
      style={{ x: sx, y: sy, opacity: hidden ? 0 : 1 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {mode === "signal" ? (
          <motion.div
            key="signal"
            initial={{ scale: 0.4, opacity: 0, rotate: -45 }}
            animate={{ scale: down ? 0.8 : active ? 1.6 : 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.4, opacity: 0, rotate: 45 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="absolute -left-5 -top-5 size-10"
          >
            <svg viewBox="0 0 40 40" className="size-10" fill="none" stroke={color} strokeWidth="1.2">
              <circle cx="20" cy="20" r={active ? 13 : 9} strokeOpacity={active ? 1 : 0.9} />
              <path d="M20 0v8M20 32v8M0 20h8M32 20h8" />
              <circle cx="20" cy="20" r="1.2" fill={color} stroke="none" />
            </svg>
          </motion.div>
        ) : (
          <motion.div
            key="exposure"
            initial={{ scale: 1.6, opacity: 0 }}
            animate={{ scale: down ? 0.85 : active ? 1.25 : 1, opacity: 1 }}
            exit={{ scale: 1.6, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="absolute -left-9 -top-6 h-12 w-[72px]"
          >
            <svg viewBox="0 0 72 48" className="h-12 w-[72px]" fill="none" stroke={color} strokeWidth="1.4">
              <path d="M1 10V1h10M61 1h10v9M71 38v9H61M11 47H1v-9" />
              <path d="M33 24h6M36 21v6" strokeWidth="1" />
            </svg>
            <span className="absolute -right-1 -top-1 size-1.5 animate-pulse rounded-full bg-[var(--safelight)]" />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="absolute left-6 top-5 whitespace-nowrap font-mono text-[10px] uppercase tracking-widest"
        style={{ color }}
      >
        {label ? (
          <span className="rounded-sm px-1.5 py-0.5 text-[var(--ink)]" style={{ background: color }}>
            {label}
          </span>
        ) : mode === "exposure" ? (
          <span className="opacity-80">ƒ/1.8 · 1/250 · ISO 50</span>
        ) : (
          <div ref={readout} className="opacity-60" />
        )}
      </div>
    </motion.div>
  );
}
