"use client";

import * as React from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/** A ticker that speeds up, reverses and leans with your scroll. */
export function Marquee({ baseVelocity = -3 }: { baseVelocity?: number }) {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const v = useVelocity(scrollY);
  const smooth = useSpring(v, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-1500, 0, 1500], [-5, 0, 5], {
    clamp: false,
  });
  const skew = useTransform(smooth, [-2000, 2000], [12, -12]);
  const x = useTransform(base, (val) => `${wrap(-50, 0, val)}%`);
  const dir = React.useRef(1);

  useAnimationFrame((_, delta) => {
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    base.set(base.get() + move);
  });

  return (
    <div
      className="relative overflow-hidden border-y border-[var(--line)] bg-black/25 py-6 backdrop-blur-sm"
      aria-hidden
    >
      <motion.div
        style={{ x, skewX: skew }}
        className="flex w-max whitespace-nowrap text-[clamp(3rem,9vw,8rem)] leading-none text-[var(--paper)]"
      >
        <Row />
        <Row />
      </motion.div>
    </div>
  );
}

function Star() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[0.45em] shrink-0 text-[var(--signal)]"
      fill="currentColor"
    >
      <path d="M12 0c.6 6.6 5.4 11.4 12 12-6.6.6-11.4 5.4-12 12-.6-6.6-5.4-11.4-12-12C6.6 11.4 11.4 6.6 12 0z" />
    </svg>
  );
}

function Row() {
  return (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {[0, 1].map((k) => (
        <React.Fragment key={k}>
          <span className="font-display font-black uppercase">Engineer</span>
          <Star />
          <span className="font-display font-black uppercase text-transparent [-webkit-text-stroke:1.5px_var(--paper)]">
            Developer
          </span>
          <Star />
          <span className="font-serif font-light italic text-[var(--safelight)]">
            photographer
          </span>
          <Star />
        </React.Fragment>
      ))}
    </div>
  );
}
