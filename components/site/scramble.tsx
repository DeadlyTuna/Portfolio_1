"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$/<>";

/** One letter that flickers through glyphs when the pointer touches it. */
function Letter({ ch, delay, className }: { ch: string; delay: number; className?: string }) {
  const [shown, setShown] = React.useState(ch);
  const busy = React.useRef(false);

  const scramble = () => {
    if (busy.current || ch === " ") return;
    busy.current = true;
    let n = 0;
    const id = setInterval(() => {
      n++;
      setShown(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      if (n > 7) {
        clearInterval(id);
        setShown(ch);
        busy.current = false;
      }
    }, 38);
  };

  return (
    <motion.span
      aria-hidden
      className={cn("inline-block will-change-transform", className)}
      initial={{ y: "110%", rotate: 8 }}
      animate={{ y: "0%", rotate: 0 }}
      transition={{ delay, type: "spring", stiffness: 140, damping: 18 }}
      whileHover={{ y: "-12%", transition: { type: "spring", stiffness: 600, damping: 12 } }}
      onPointerEnter={scramble}
      data-chaos
    >
      {shown === " " ? " " : shown}
    </motion.span>
  );
}

export function ScrambleWord({ text, delay = 0, className, letterClassName }: { text: string; delay?: number; className?: string; letterClassName?: string }) {
  return (
    <span className={cn("inline-block overflow-hidden pb-[0.04em] align-bottom", className)}>
      <span className="sr-only">{text}</span>
      {text.split("").map((c, i) => (
        <Letter key={i} ch={c} delay={delay + i * 0.035} className={letterClassName} />
      ))}
    </span>
  );
}
