"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/lib/data";
import { SectionHead } from "./section-head";

/**
 * A skill either points at project stacks (matched by prefix, so "Next.js 16" counts as Next.js)
 * or at coursework, for things learned in class that no public repo shows yet.
 */
type Skill = { name: string; match?: string[]; course?: string };
type Stage = { key: string; name: string; blurb: string; skills: Skill[] };

const STAGES: Stage[] = [
  {
    key: "sense",
    name: "Sense",
    blurb: "Hardware and firmware that reads the real world.",
    skills: [
      { name: "ESP32", match: ["ESP32"] },
      { name: "Arduino", match: ["Arduino"] },
      { name: "RTOS", match: ["RTOS"] },
      { name: "Circuits", course: "B.Tech ECE, VIT" },
      { name: "Embedded systems", course: "B.Tech ECE, VIT" },
    ],
  },
  {
    key: "process",
    name: "Process",
    blurb: "Turning raw samples and numbers into something readable.",
    skills: [
      { name: "DSP / FFT", match: ["DSP"] },
      { name: "Python", match: ["Python"] },
      { name: "Bayesian models", match: ["Naive Bayes", "Markov"] },
      { name: "SymPy", match: ["SymPy"] },
      { name: "Data viz", match: ["Data viz"] },
      { name: "Statistics", course: "BS Data Science, IIT Madras" },
    ],
  },
  {
    key: "learn",
    name: "Learn",
    blurb: "Models that classify, detect and decide.",
    skills: [
      { name: "PyTorch", match: ["PyTorch"] },
      { name: "YOLOv8", match: ["YOLOv8"] },
      { name: "EfficientNet", match: ["EfficientNet"] },
      { name: "OpenCV", match: ["OpenCV"] },
      { name: "Random Forest", match: ["Random Forest"] },
      { name: "RL (PPO)", match: ["PPO"] },
      { name: "RAG", match: ["RAG"] },
      { name: "ONNX", match: ["ONNX", "Pix2Text"] },
      { name: "W&B", match: ["W&B"] },
    ],
  },
  {
    key: "serve",
    name: "Serve",
    blurb: "APIs and data that stay up.",
    skills: [
      { name: "FastAPI", match: ["FastAPI"] },
      { name: "Node + Express", match: ["Node", "Express"] },
      { name: "MongoDB", match: ["MongoDB"] },
      { name: "Supabase", match: ["Supabase"] },
      { name: "SQLite", match: ["SQLite"] },
      { name: "Auth (JWT)", match: ["JWT"] },
      { name: "Offline (Dexie)", match: ["Dexie"] },
    ],
  },
  {
    key: "show",
    name: "Show",
    blurb: "Interfaces, 3D and motion in the browser.",
    skills: [
      { name: "Next.js", match: ["Next.js"] },
      { name: "React", match: ["React"] },
      { name: "TypeScript", match: ["TypeScript"] },
      { name: "JavaScript", match: ["JavaScript", "JS"] },
      { name: "three.js / WebGL", match: ["three.js", "WebGL"] },
      { name: "Motion", match: ["Motion", "Framer Motion"] },
      { name: "shadcn/ui", match: ["shadcn"] },
      { name: "Forms (RHF + zod)", match: ["RHF"] },
      { name: "Zustand", match: ["Zustand"] },
    ],
  },
];

const usedIn = (s: Skill): Project[] =>
  s.match ? projects.filter((p) => p.stack.some((t) => s.match!.some((m) => t.toLowerCase().startsWith(m.toLowerCase())))) : [];

const ALL = STAGES.flatMap((st) => st.skills.map((s) => ({ ...s, stage: st.key, projects: usedIn(s) })));
type Picked = (typeof ALL)[number];

/** Technical skills laid out as a signal chain: sense, process, learn, serve, show. */
export function Skills() {
  const [pick, setPick] = React.useState<Picked>(ALL.find((s) => s.name === "Next.js")!);
  const readout = React.useRef<HTMLDivElement>(null);
  // On narrow screens the readout sits below all five stages, so bring it to the reader after a tap.
  const choose = (s: Picked) => {
    setPick(s);
    if (window.innerWidth >= 1024 || !readout.current) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: { offset?: number }) => void } }).__lenis;
    if (lenis) lenis.scrollTo(readout.current, { offset: -120 });
    else readout.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const shipped = ALL.filter((s) => s.projects.length).length;

  return (
    <section id="skills" className="relative px-4 py-28 sm:px-8 lg:px-12" data-cursor="signal">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          label={`Technical skills · ${ALL.length} in the chain`}
          title="Sensor to screen"
          aside="Everything I work with, laid out the way a signal travels: read it, clean it, learn from it, serve it, show it. Pick a skill to see where it was used."
        />

        <div className="relative mt-14">
          {/* The trace that ties the stages together, with a pulse running along it. */}
          <div aria-hidden className="absolute left-0 right-0 top-[22px] hidden h-px bg-[var(--line)] lg:block">
            <motion.div
              className="absolute top-[-2px] h-[5px] w-24 rounded-full bg-[var(--signal)] shadow-[0_0_16px_var(--signal)]"
              animate={{ left: ["-6rem", "100%"] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
            />
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STAGES.map((st, i) => {
              const active = pick.stage === st.key;
              return (
                <motion.li
                  key={st.key}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex flex-col"
                >
                  <div className="relative z-10 mb-4 flex items-center gap-3">
                    <span
                      className={`grid size-11 place-items-center rounded-md border font-mono text-xs transition-colors ${
                        active ? "border-[var(--signal)] bg-[var(--signal)] text-[var(--ink)]" : "border-[var(--line)] bg-[var(--ink-2)] text-[var(--haze)]"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-2xl font-black uppercase tracking-tight">{st.name}</span>
                  </div>
                  <div
                    className={`flex flex-1 flex-col rounded-lg border p-4 backdrop-blur-sm transition-colors ${
                      active ? "border-[var(--signal)]/50 bg-[var(--ink-2)]/90" : "border-[var(--line)] bg-[var(--ink-2)]/70"
                    }`}
                  >
                    <p className="text-sm text-[var(--paper)]/70">{st.blurb}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {ALL.filter((s) => s.stage === st.key).map((s) => {
                        const on = pick.name === s.name;
                        return (
                          <button
                            key={s.name}
                            type="button"
                            aria-pressed={on}
                            onClick={() => choose(s)}
                            onPointerEnter={() => setPick(s)}
                            className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                              on
                                ? "border-[var(--signal)] bg-[var(--signal)] text-[var(--ink)]"
                                : s.course
                                  ? "border-dashed border-[var(--paper)]/25 text-[var(--paper)]/70 hover:border-[var(--paper)]/50"
                                  : "border-[var(--line)] bg-[var(--ink)]/40 text-[var(--paper)]/85 hover:border-[var(--paper)]/40"
                            }`}
                          >
                            {s.name}
                            {s.projects.length > 0 && <span className="ml-1.5 opacity-60">{s.projects.length}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>

        <motion.div
          ref={readout}
          key={pick.name}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 rounded-lg border border-[var(--line)] bg-[var(--ink-2)]/85 p-5 backdrop-blur-sm md:grid-cols-[260px_1fr]"
        >
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--signal)]">
              {STAGES.find((st) => st.key === pick.stage)!.name}
            </div>
            <div className="mt-2 font-display text-4xl font-black uppercase leading-none">{pick.name}</div>
            <div className="mt-2 font-mono text-[11px] text-[var(--haze)]">
              {pick.course ? `Coursework · ${pick.course}` : `Used in ${pick.projects.length} project${pick.projects.length === 1 ? "" : "s"}`}
            </div>
          </div>
          {pick.course ? (
            <p className="self-center text-sm text-[var(--paper)]/70">
              Learned in class rather than shipped in a public repo yet. Dashed chips mark these.
            </p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {pick.projects.map((p) => (
                <li key={p.slug}>
                  <a
                    href={p.live ?? p.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex h-full items-start justify-between gap-3 rounded-md border border-[var(--line)] bg-[var(--ink)]/50 p-3 transition-colors hover:border-[var(--signal)]/50"
                  >
                    <span>
                      <span className="block font-medium text-[var(--paper)]">{p.name}</span>
                      <span className="block text-xs text-[var(--haze)]">{p.tagline}</span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-[var(--haze)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--signal)]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        <p className="mt-4 font-mono text-[11px] text-[var(--haze)]">
          {shipped} of {ALL.length} skills are backed by a public project; the counts on each chip come straight from the stacks listed on this page.
        </p>
      </div>
    </section>
  );
}
