"use client";

import * as React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { scrollToTarget } from "./smooth-scroll";
import { openCommandMenu } from "./command-menu";
import { useIST } from "./use-ist";

const links = [
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "bench", label: "Bench" },
  { id: "darkroom", label: "Darkroom" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const time = useIST();
  const [solid, setSolid] = React.useState(false);

  React.useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Progress runs from signal to safelight: the page goes from engineering to photography. */}
      <motion.div
        className="h-[2px] origin-left bg-gradient-to-r from-[var(--signal)] via-[var(--signal)] to-[var(--safelight)]"
        style={{ scaleX: progress }}
      />
      <nav
        className={`mx-auto mt-3 flex w-[min(1200px,calc(100%-24px))] items-center justify-between rounded-full border px-4 py-2 transition-colors duration-500 ${
          solid ? "border-[var(--line)] bg-[var(--ink)]/80 backdrop-blur-md" : "border-transparent"
        }`}
        aria-label="Main"
      >
        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          className="flex items-center gap-3 font-display text-lg font-extrabold uppercase tracking-tight"
          aria-label="Back to the top"
        >
          <span className="grid size-8 place-items-center rounded-full border border-[var(--signal)] text-[13px] text-[var(--signal)]">HB</span>
          <span className="hidden font-mono text-[11px] font-normal tracking-widest text-[var(--haze)] sm:inline">
            IST {time}
          </span>
        </button>
        <div className="flex items-center gap-1">
          {links.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => scrollToTarget(`#${l.id}`)}
              className="hidden rounded-full px-3 py-1.5 text-sm text-[var(--paper)]/70 transition-colors hover:bg-[var(--paper)]/5 hover:text-[var(--paper)] md:block"
            >
              {l.label}
            </button>
          ))}
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={openCommandMenu}
                  className="ml-1 flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1.5 font-mono text-xs text-[var(--paper)]/80 transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)]"
                />
              }
            >
              <kbd className="hidden font-mono sm:inline">⌘K</kbd>
              <span className="md:hidden">Menu</span>
            </TooltipTrigger>
            <TooltipContent>Jump anywhere — Ctrl K on Windows</TooltipContent>
          </Tooltip>
        </div>
      </nav>
    </header>
  );
}
