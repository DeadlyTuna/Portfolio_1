"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { FluidParticlesBackground } from "@/components/ui/fluid-particles-background";
import { projects } from "@/lib/data";
import { ScrambleWord } from "./scramble";
import { scrollToTarget } from "./smooth-scroll";
import { ISTClock } from "./ist-clock";
import { useRevealed } from "./intro-state";

const doing = [
  "simulating a 1.5 kW motor in the browser",
  "teaching a RAG to forget stale facts",
  "raising a WebGL sunrise for a masterclass",
  "classifying drones with EfficientNet",
  "chasing light on a 10× lens",
];

export function Hero() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  // Remount the copy when the intro uncovers it, so its entrance plays in view.
  const revealed = useRevealed();
  const still = useReducedMotion();

  const live = projects.filter((p) => p.live).length;

  return (
    <section ref={ref} id="top" className="relative h-[100svh] min-h-[640px] overflow-hidden" data-cursor="signal">
      {/* As the intro opens, the page racks into focus: from soft and slightly close to sharp. */}
      <motion.div
        key={revealed ? "focus" : "soft"}
        className="absolute inset-0"
        initial={still || !revealed ? false : { scale: 1.07, filter: "blur(16px)", opacity: 0.35 }}
        animate={{ scale: 1, filter: "blur(0px)", opacity: 1, transitionEnd: { filter: "none" } }}
        transition={{ duration: 1.6, ease: [0.16, 0.84, 0.3, 1] }}
      >
        <FluidParticlesBackground
          paused={!revealed}
          className="absolute inset-0 h-full bg-transparent dark:bg-transparent"
          color="120, 225, 235"
          trail="clear"
          particleCount={2400}
          noiseIntensity={0.0026}
          particleSize={{ min: 0.5, max: 1.9 }}
          intensity={1.6}
          fade={0.06}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(85%_75%_at_50%_45%,transparent_40%,rgba(9,18,22,0.85)_100%)]" />

        <motion.div key={revealed ? "in" : "wait"} style={{ y, opacity: fade }} className="relative z-10 flex h-full flex-col justify-between px-4 pb-8 pt-28 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-start justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--haze)]">
            <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
              <div>B.Tech ECE — VIT Vellore</div>
              <div>Developer · Photographer</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }} className="text-right">
              <div>
                <span className="mr-2 inline-block size-1.5 animate-pulse rounded-full bg-[var(--signal)] align-middle" />
                On the bench · IST <ISTClock />
              </div>
              <div>{live} sites live · {projects.length} projects below</div>
            </motion.div>
          </div>

          <div>
            <h1 className="font-display font-black uppercase leading-[0.78] tracking-[-0.02em] text-[var(--paper)]" aria-label="Harshvardhan Bhusari">
              <span className="block text-[clamp(3.25rem,13.6vw,15rem)]">
                <ScrambleWord text="Harshvardhan" delay={0.25} />
              </span>
              <span className="flex items-end gap-[2vw] text-[clamp(3.25rem,13.6vw,15rem)]">
                <ScrambleWord text="Bhusari" delay={0.55} letterClassName="text-transparent [-webkit-text-stroke:1.5px_var(--signal)] hover:text-[var(--signal)]" />
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="mb-[1.4vw] hidden max-w-[22rem] font-sans text-[clamp(0.95rem,1.25vw,1.2rem)] font-normal normal-case leading-snug tracking-normal text-[var(--paper)]/80 md:block"
                >
                  Electronics engineer who writes software, and a photographer when the laptop closes.
                </motion.span>
              </span>
            </h1>

            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-xl text-[var(--paper)]/80 md:hidden">
                Electronics engineer who writes software, and a photographer when the laptop closes.
              </p>
              <div className="w-full font-mono text-xs uppercase tracking-[0.2em] text-[var(--haze)] sm:w-auto">
                <span className="text-[var(--signal)]">&gt; currently </span>
                <span className="relative mt-1 block h-[1.2em] w-full overflow-hidden align-bottom sm:mt-0 sm:inline-block sm:w-[42ch]">
                  <Doing />
                </span>
              </div>
              <button
                type="button"
                onClick={() => scrollToTarget("#spec")}
                className="group flex items-center gap-3 rounded-full border border-[var(--line)] py-2 pl-5 pr-2 text-sm text-[var(--paper)] transition-colors hover:border-[var(--signal)]"
              >
                Read the spec sheet
                <span className="grid size-8 place-items-center rounded-full bg-[var(--signal)] text-[var(--ink)] transition-transform group-hover:translate-y-0.5">
                  <ArrowDown className="size-4" />
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/** The rotating "currently" line, on its own so its ticks don't re-render the whole hero. */
function Doing() {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % doing.length), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <motion.span
      key={i}
      initial={{ y: "100%", opacity: 0 }}
      animate={{ y: "0%", opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="absolute left-0 top-0 whitespace-nowrap normal-case tracking-normal text-[var(--paper)]"
    >
      {doing[i]}
    </motion.span>
  );
}
