"use client";

import * as React from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { education } from "@/lib/data";
import { SectionHead } from "./section-head";

/** Education as a PCB trace that draws itself as you scroll; each pad lights when the signal reaches it. */
export function EducationTrace() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [lit, setLit] = React.useState(-1);
  const n = education.length;

  useMotionValueEvent(draw, "change", (v) => {
    setLit(v < 0.03 ? -1 : Math.min(n - 1, Math.floor(v * n + 0.2)));
  });

  // A trace with 45° jogs between pads, in a 100 × 1000 box.
  const d = "M50 0 V110 L62 140 V330 L38 370 V580 L58 610 V800 L50 820 V1000";

  return (
    <section id="trace" className="relative px-4 py-28 sm:px-8 lg:px-12" data-cursor="signal">
      <div className="mx-auto max-w-6xl">
        <SectionHead label="Education · newest first" title="Signal path" aside="Two degrees at once, and the schools that got me there." />

        <div ref={ref} className="relative mt-16 grid grid-cols-[44px_1fr] gap-x-6 md:grid-cols-[1fr_96px_1fr]">
          <svg
            className="absolute bottom-0 left-0 top-0 h-full w-[44px] md:left-1/2 md:w-[96px] md:-translate-x-1/2"
            viewBox="0 0 100 1000"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden
          >
            <path d={d} stroke="var(--line)" strokeWidth="6" vectorEffect="non-scaling-stroke" />
            <motion.path
              d={d}
              stroke="var(--signal)"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: draw, filter: "drop-shadow(0 0 6px var(--signal))" }}
            />
          </svg>

          {education.map((e, i) => {
            const on = i <= lit;
            const leftSide = i % 2 === 0;
            return (
              <React.Fragment key={e.title}>
                <div className={`relative col-start-1 row-start-[var(--r)] flex items-start justify-center pt-6 md:col-start-2`} style={{ ["--r" as string]: i + 1 }}>
                  <span
                    className={`relative z-10 grid size-5 place-items-center rounded-[4px] border-2 transition-all duration-500 ${
                      on ? "border-[var(--signal)] bg-[var(--signal)] shadow-[0_0_24px_var(--signal)]" : "border-[var(--haze)]/50 bg-[var(--ink)]"
                    }`}
                  >
                    <span className={`size-1.5 rounded-full ${on ? "bg-[var(--ink)]" : "bg-[var(--haze)]/40"}`} />
                  </span>
                </div>
                <motion.div
                  initial={{ opacity: 0, x: leftSide ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ type: "spring", stiffness: 90, damping: 18 }}
                  className={`col-start-2 row-start-[var(--r)] pb-16 ${leftSide ? "md:col-start-1 md:text-right" : "md:col-start-3"}`}
                  style={{ ["--r" as string]: i + 1 }}
                >
                  <div className={`font-mono text-[11px] uppercase tracking-[0.25em] transition-colors ${on ? "text-[var(--signal)]" : "text-[var(--haze)]"}`}>
                    {e.when}
                  </div>
                  <h3 className="mt-2 font-display text-3xl font-black uppercase leading-[0.9] md:text-4xl">{e.title}</h3>
                  <div className="mt-1 text-lg text-[var(--paper)]/80">{e.where}</div>
                  <p className="mt-2 text-[var(--paper)]/55">{e.note}</p>
                </motion.div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
