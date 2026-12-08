"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowUp, ArrowUpRight, Camera, Mail } from "lucide-react";
import { toast } from "sonner";
import { site } from "@/lib/data";
import { GithubIcon } from "./icons";
import { scrollToTarget } from "./smooth-scroll";
import { useIST } from "./use-ist";
import { openCommandMenu } from "./command-menu";
import { SmokeShader } from "@/components/ui/smoke-shader";

/** A letter that leans toward the pointer and swells as it gets close. */
function Lean({ ch, mx, my }: { ch: string; mx: MotionValue<number>; my: MotionValue<number> }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const dist = useTransform([mx, my], ([x, y]: number[]) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return 999;
    return Math.hypot((x as number) - (r.left + r.width / 2), (y as number) - (r.top + r.height / 2));
  });
  const scaleY = useSpring(useTransform(dist, [0, 260], [1.25, 1], { clamp: true }), { stiffness: 300, damping: 20 });
  const color = useTransform(dist, [0, 220], ["#3fd69a", "#eeede6"]);
  return (
    <motion.span ref={ref} style={{ scaleY, color }} className="inline-block origin-bottom" data-chaos>
      {ch === " " ? " " : ch}
    </motion.span>
  );
}

function Magnetic({ children, className, ...rest }: React.ComponentProps<"a">) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 15 });
  const sy = useSpring(y, { stiffness: 250, damping: 15 });
  return (
    <motion.a
      {...(rest as object)}
      style={{ x: sx, y: sy }}
      onPointerMove={(e: React.PointerEvent<HTMLAnchorElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.35);
        y.set((e.clientY - r.top - r.height / 2) * 0.35);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={className}
    >
      {children}
    </motion.a>
  );
}

export function Contact() {
  const mx = useMotionValue(-9999);
  const my = useMotionValue(-9999);
  const time = useIST();

  return (
    <section
      id="contact"
      className="theme-dark relative bg-[var(--ink)] overflow-hidden px-4 pb-10 pt-32 sm:px-8 lg:px-12"
      onPointerMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
      data-cursor="signal"
    >
      {/* Smoke rises behind the sign-off; faded in from the section above, darkened for legibility */}
      <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_30%)]">
        <SmokeShader className="opacity-70" />
        <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_30%_40%,rgba(13,14,12,0.75),rgba(13,14,12,0.25))]" />
      </div>
      <div className="scope-grid pointer-events-none absolute inset-0 opacity-20 [mask-image:linear-gradient(to_bottom,transparent,#000_40%)]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--signal)]">Have something that needs building?</div>
        <h2 className="mt-6 font-display text-[clamp(4rem,17vw,16rem)] font-black uppercase leading-[0.8] tracking-[-0.02em]" aria-label="Let's build">
          {"Let's".split("").map((c, i) => (
            <Lean key={`a${i}`} ch={c} mx={mx} my={my} />
          ))}
          <br />
          {"build".split("").map((c, i) => (
            <Lean key={`b${i}`} ch={c} mx={mx} my={my} />
          ))}
          <span className="ml-[0.1em] font-serif text-[0.5em] font-light normal-case italic text-[var(--safelight)]">something.</span>
        </h2>

        <div className="mt-14 flex flex-wrap gap-3">
          <Magnetic
            href={site.github}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="GitHub ↗"
            className="flex items-center gap-3 rounded-full bg-[var(--signal)] px-6 py-4 text-lg font-semibold text-[var(--ink)]"
          >
            <GithubIcon className="size-5" /> github.com/{site.githubUser}
          </Magnetic>
          {site.email && (
            <Magnetic
              href={`mailto:${site.email}`}
              onClick={() => {
                void navigator.clipboard?.writeText(site.email);
                toast("Email address copied", { description: site.email });
              }}
              className="flex items-center gap-3 rounded-full border border-[var(--line)] px-6 py-4 text-lg hover:border-[var(--paper)]"
            >
              <Mail className="size-5" /> {site.email}
            </Magnetic>
          )}
          {site.linkedin && (
            <Magnetic href={site.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-full border border-[var(--line)] px-6 py-4 text-lg hover:border-[var(--paper)]">
              LinkedIn <ArrowUpRight className="size-5" />
            </Magnetic>
          )}
          <Magnetic
            href={site.photography}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Photos ↗"
            className="flex items-center gap-3 rounded-full border border-[var(--safelight)]/40 px-6 py-4 text-lg text-[var(--safelight)] hover:border-[var(--safelight)]"
          >
            <Camera className="size-5" /> Photography
          </Magnetic>
        </div>

        <footer className="mt-28 grid gap-6 border-t border-[var(--line)] pt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--haze)] md:grid-cols-4">
          <div>© 2026 {site.name}</div>
          <div>India · IST {time}</div>
          <button type="button" onClick={openCommandMenu} className="text-left uppercase hover:text-[var(--signal)] md:text-center">
            <span className="hidden md:inline">Press ⌘K / Ctrl K · try ↑↑↓↓←→←→BA</span>
            <span className="md:hidden">Open the menu</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="flex items-center gap-2 uppercase hover:text-[var(--signal)] md:justify-self-end"
          >
            Rewind <ArrowUp className="size-3.5" />
          </button>
          <div className="md:col-span-4 normal-case tracking-normal text-[var(--haze)]/70">
            Built with Next.js, Framer Motion, shadcn/ui and three.js. The smoke behind this footer is a hand-written WebGL shader; the scope on the bench is a canvas. Screenshots are captures of the live sites.
          </div>
        </footer>
      </div>
    </section>
  );
}
