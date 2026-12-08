"use client";

import * as React from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "./icons";
import { projects, type Project } from "@/lib/data";
import { SectionHead } from "./section-head";

const featured = projects.filter((p) => p.featured);

/**
 * A browser window holding the site's screenshot. Hover and the page scrolls
 * itself top to bottom, so you see the whole site, not just its hero.
 */
export function BrowserShot({ project, className = "" }: { project: Project; className?: string }) {
  const frame = React.useRef<HTMLDivElement>(null);
  const img = React.useRef<HTMLImageElement>(null);
  const [hover, setHover] = React.useState(false);
  const [travel, setTravel] = React.useState(0);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 });
  const sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const glare = useTransform(sry, (v) => `radial-gradient(600px circle at ${((v + 8) / 16) * 100}% 0%, rgba(255,255,255,0.12), transparent 60%)`);

  const measure = () => {
    const f = frame.current;
    const i = img.current;
    if (f && i) setTravel(Math.max(0, i.clientHeight - f.clientHeight));
  };

  return (
    <motion.div
      className={`group relative [perspective:1200px] ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
      }}
      onPointerEnter={() => {
        measure();
        setHover(true);
      }}
      onPointerLeave={() => {
        setHover(false);
        rx.set(0);
        ry.set(0);
      }}
      data-cursor-label="Scroll the site"
    >
      <motion.div
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-xl border border-[var(--line)] bg-[#151a17] shadow-[0_50px_100px_-40px_rgba(0,0,0,0.45)]"
        data-chaos
      >
        <div className="flex items-center gap-2 border-b border-[var(--line)] bg-[#1e2520] px-3 py-2">
          <span className="size-2.5 rounded-full bg-[#ff7a4d]" />
          <span className="size-2.5 rounded-full bg-[#4a544d]" />
          <span className="size-2.5 rounded-full bg-[#5fe3a1]" />
          <span className="ml-3 truncate rounded-md bg-black/30 px-3 py-1 font-mono text-[10px] text-white/50">
            {project.live?.replace("https://", "")}
          </span>
        </div>
        <div ref={frame} className="relative aspect-[16/10] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={img}
            src={`/shots/${project.shot}-tall.webp`}
            alt={`${project.name} website, full page`}
            onLoad={measure}
            loading="lazy"
            className="absolute inset-x-0 top-0 w-full"
            style={{
              transform: `translateY(${hover ? -travel : 0}px)`,
              transition: hover ? `transform ${Math.max(2.5, travel / 320)}s cubic-bezier(.45,0,.55,1)` : "transform 1.1s cubic-bezier(.2,.8,.2,1)",
            }}
          />
          <motion.div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: glare }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

function Card({ project, i }: { project: Project; i: number }) {
  return (
    <article className="flex w-[88vw] shrink-0 flex-col gap-6 md:w-auto md:flex-row md:items-end md:gap-10">
      <BrowserShot project={project} className="w-full md:w-[min(54vw,calc((100vh-300px)*1.6))]" />
      <div className="flex flex-col gap-5 md:w-[min(30vw,400px)]">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--haze)]">
            <span className="text-[var(--signal)]">{String(i + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}</span>
            <span>{project.tracks.join(" · ")}</span>
            <span>{project.year}</span>
          </div>
          <h3 className="font-display text-5xl font-black uppercase leading-[0.85] lg:text-6xl">{project.name}</h3>
          <p className="mt-1 text-lg text-[var(--signal)]">{project.tagline}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--paper)]/70 lg:text-base">{project.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <span key={s} className="rounded-full border border-[var(--line)] px-3 py-1 font-mono text-[11px] text-[var(--paper)]/70">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              data-cursor-label="Open ↗"
              className="flex items-center gap-2 rounded-full bg-[var(--signal)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5"
            >
              Open live <ArrowUpRight className="size-4" />
            </a>
          )}
          <a
            href={project.repo}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Source ↗"
            className="flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm transition-colors hover:border-[var(--paper)]"
          >
            <GithubIcon className="size-4" /> Source
          </a>
        </div>
      </div>
    </article>
  );
}

export function SelectedWork() {
  const ref = React.useRef<HTMLElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const [distance, setDistance] = React.useState(0);
  const [wide, setWide] = React.useState(false);

  React.useEffect(() => {
    const measure = () => {
      const isWide = window.innerWidth >= 768;
      setWide(isWide);
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      id="work"
      ref={ref}
      className="relative"
      style={{ height: wide ? `calc(100vh + ${distance}px)` : "auto" }}
      data-cursor="signal"
    >
      <div className={wide ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-14" : "py-24"}>
        <div className="px-4 sm:px-8 lg:px-12">
          <SectionHead
            label="Selected work · hover a window to scroll its site"
            title="Things that run"
            aside="Six projects with a live address. Each window holds a full-page capture taken from the deployed site."
          />
        </div>
        <motion.div
          ref={track}
          style={wide ? { x } : undefined}
          className={`mt-8 flex gap-24 px-4 sm:px-8 lg:px-12 ${wide ? "w-max" : "flex-col"}`}
        >
          {featured.map((p, i) => (
            <Card key={p.slug} project={p} i={i} />
          ))}
          {wide && <div className="w-[10vw] shrink-0" />}
        </motion.div>
        {wide && (
          <div className="mx-12 mt-8 h-px bg-[var(--line)]">
            <motion.div className="h-px bg-[var(--signal)]" style={{ width: bar }} />
          </div>
        )}
      </div>
    </section>
  );
}
