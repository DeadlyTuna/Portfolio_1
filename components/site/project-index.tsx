"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects, tracks, type Project, type Track } from "@/lib/data";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

/** What floats under the cursor: the site's screenshot, or a code card for repos with no site. */
function Preview({ project }: { project: Project }) {
  if (project.shot) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/shots/${project.shot}.webp`} alt="" className="h-full w-full object-cover object-top" />
    );
  }
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[linear-gradient(140deg,#13232a,#0b161b)] p-5 font-mono text-[11px] text-[var(--paper)]/80">
      <div className="flex items-center gap-2 text-[var(--haze)]">
        <span className="size-2 rounded-full bg-[var(--signal)]" /> ~/DeadlyTuna/{project.repo.split("/").pop()}
      </div>
      <div>
        <div className="text-[var(--signal)]">$ cat README.md</div>
        <div className="mt-2 font-display text-3xl font-black uppercase leading-none text-[var(--paper)]">{project.name}</div>
        <div className="mt-2 text-[var(--paper)]/60">{project.blurb}</div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {project.stack.map((s) => (
          <span key={s} className="rounded border border-[var(--signal)]/30 px-1.5 py-0.5 text-[var(--signal)]">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ProjectIndex() {
  const [filter, setFilter] = React.useState<Track | "All">("All");
  const [hovered, setHovered] = React.useState<Project | null>(null);
  const list = filter === "All" ? projects : projects.filter((p) => p.tracks.includes(filter));

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 24, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 24, mass: 0.6 });
  // The preview leans into the direction you move, like it's being dragged.
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-2500, 2500], [-14, 14], { clamp: true });

  return (
    <section id="index" className="relative px-4 py-28 sm:px-8 lg:px-12" data-cursor="signal">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          label={`Index · ${projects.length} projects`}
          title="Every repo worth opening"
          aside="Hover a row to preview it. Repos without a live site show their README card instead."
        />

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter by track">
          {(["All", ...tracks] as const).map((t) => {
            const on = filter === t;
            const n = t === "All" ? projects.length : projects.filter((p) => p.tracks.includes(t)).length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setFilter(t)}
                aria-pressed={on}
                className={cn(
                  "relative rounded-full border px-4 py-1.5 text-sm transition-colors",
                  on ? "border-[var(--signal)] text-[var(--ink)]" : "border-[var(--line)] text-[var(--paper)]/70 hover:text-[var(--paper)]",
                )}
              >
                {on && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-[var(--signal)]" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                <span className="relative">
                  {t} <span className="font-mono text-[10px] opacity-60">{n}</span>
                </span>
              </button>
            );
          })}
        </div>

        <ul
          className="mt-8 border-t border-[var(--line)]"
          onPointerMove={(e) => {
            x.set(e.clientX);
            y.set(e.clientY);
          }}
          onPointerLeave={() => setHovered(null)}
        >
          <AnimatePresence initial={false}>
            {list.map((p) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 34 }}
                className="border-b border-[var(--line)]"
              >
                <a
                  href={p.live ?? p.repo}
                  target="_blank"
                  rel="noreferrer"
                  onPointerEnter={() => setHovered(p)}
                  onFocus={() => setHovered(null)}
                  data-cursor-label={p.live ? "Visit ↗" : "Repo ↗"}
                  className="group relative grid grid-cols-[1fr_auto] items-center gap-4 overflow-hidden py-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_10rem_4rem_2rem]"
                >
                  <span className="absolute inset-0 origin-left scale-x-0 bg-[var(--signal)]/[0.06] transition-transform duration-500 ease-out group-hover:scale-x-100" />
                  <span className="relative font-display text-3xl font-black uppercase leading-none transition-all duration-300 group-hover:translate-x-3 group-hover:text-[var(--signal)] md:text-4xl">
                    {p.name}
                  </span>
                  <span className="relative hidden text-[var(--paper)]/60 md:block">{p.tagline}</span>
                  <span className="relative hidden font-mono text-[11px] uppercase tracking-wider text-[var(--haze)] md:block">{p.tracks.join(" · ")}</span>
                  <span className="relative hidden font-mono text-xs text-[var(--haze)] md:block">{p.year}</span>
                  <span className="relative flex items-center gap-2 justify-self-end">
                    {p.live && <span className="hidden size-1.5 rounded-full bg-[var(--signal)] sm:block" title="Live" />}
                    <ArrowUpRight className="size-5 text-[var(--paper)]/40 transition-all group-hover:rotate-45 group-hover:text-[var(--signal)]" />
                  </span>
                </a>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {/* Floating preview, desktop only */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block"
        style={{ x: sx, y: sy, rotate }}
      >
        <AnimatePresence mode="popLayout">
          {hovered && (
            <motion.div
              key={hovered.slug}
              initial={{ opacity: 0, scale: 0.6, clipPath: "inset(50% 50% 50% 50% round 12px)" }}
              animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 12px)" }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="absolute left-8 top-[-110px] h-[220px] w-[352px] overflow-hidden rounded-xl border border-white/10 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]"
            >
              <Preview project={hovered} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
