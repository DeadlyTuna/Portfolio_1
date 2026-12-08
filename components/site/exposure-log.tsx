"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { photos, type Photo } from "@/lib/data";
import { SectionHead } from "./section-head";

/** Camera settings pulled from each photo's EXIF line, e.g. "ƒ/6.3 · 1/320s · ISO 100 · Sony α7R III". */
type Shot = Photo & { f?: number; s?: number; iso?: number; cam: string };

function parse(p: Photo): Shot {
  const f = p.exif.match(/ƒ\/([\d.]+)/);
  const s = p.exif.match(/1\/(\d+)s/);
  const iso = p.exif.match(/ISO (\d+)/);
  const cam = p.exif.split(" · ").filter((part) => !/^(ƒ\/|1\/|ISO )/.test(part)).pop() ?? "";
  return { ...p, f: f ? +f[1] : undefined, s: s ? 1 / +s[1] : undefined, iso: iso ? +iso[1] : undefined, cam };
}

const shots = photos.filter((p) => p.exif).map(parse);

type Bin = { label: string; hint: string; test: (x: Shot) => boolean };
type Group = { key: string; name: string; bins: Bin[] };

const GROUPS: Group[] = [
  {
    key: "f",
    name: "Aperture",
    bins: [
      { label: "ƒ/1.5–2", hint: "Wide open", test: (x) => x.f !== undefined && x.f <= 2 },
      { label: "ƒ/2.2–4", hint: "", test: (x) => x.f !== undefined && x.f > 2 && x.f <= 4 },
      { label: "ƒ/4.5–6.3", hint: "", test: (x) => x.f !== undefined && x.f > 4 && x.f <= 6.3 },
      { label: "ƒ/7+", hint: "Stopped down", test: (x) => x.f !== undefined && x.f > 6.3 },
    ],
  },
  {
    key: "s",
    name: "Shutter",
    bins: [
      { label: "≤ 1/30", hint: "Hand-held, slow", test: (x) => x.s !== undefined && x.s >= 1 / 30 },
      { label: "1/50–1/200", hint: "", test: (x) => x.s !== undefined && x.s < 1 / 30 && x.s >= 1 / 200 },
      { label: "1/250–1/1000", hint: "", test: (x) => x.s !== undefined && x.s < 1 / 200 && x.s >= 1 / 1000 },
      { label: "1/1250+", hint: "Frozen", test: (x) => x.s !== undefined && x.s < 1 / 1000 },
    ],
  },
  {
    key: "iso",
    name: "ISO",
    bins: [
      { label: "25–64", hint: "Bright day", test: (x) => x.iso !== undefined && x.iso <= 64 },
      { label: "80–200", hint: "", test: (x) => x.iso !== undefined && x.iso > 64 && x.iso <= 200 },
      { label: "250–1600", hint: "", test: (x) => x.iso !== undefined && x.iso > 200 && x.iso <= 1600 },
      { label: "1800+", hint: "Dark", test: (x) => x.iso !== undefined && x.iso > 1600 },
    ],
  },
];

const cams = Object.entries(
  shots.reduce<Record<string, number>>((acc, x) => ((acc[x.cam] = (acc[x.cam] ?? 0) + 1), acc), {}),
).sort((a, b) => b[1] - a[1]);

const fmtS = (s?: number) => (s === undefined ? "—" : `1/${Math.round(1 / s)}s`);
const by = <K extends "f" | "s" | "iso">(k: K, dir: 1 | -1) =>
  shots.filter((x) => x[k] !== undefined).reduce((a, b) => ((b[k]! - a[k]!) * dir > 0 ? b : a));

const fastest = by("s", -1);
const slowest = by("s", 1);
const darkest = by("iso", 1);

/**
 * The photographer's side of the spec sheet: every frame with camera data,
 * bucketed by aperture, shutter and ISO. Pick a bucket and the frames that match light up.
 */
export function ExposureLog() {
  const [pick, setPick] = React.useState<{ id: string; test: (x: Shot) => boolean } | null>(null);
  const [hover, setHover] = React.useState<Shot>(shots[0]);
  const match = (x: Shot) => !pick || pick.test(x);
  const toggle = (id: string, test: (x: Shot) => boolean) => setPick((cur) => (cur?.id === id ? null : { id, test }));
  const hits = shots.filter(match).length;

  return (
    <section id="exposure" className="relative px-4 py-28 sm:px-8 lg:px-12" data-cursor="exposure">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          tone="safelight"
          label={`Exposure log · ${shots.length} frames with camera data`}
          title="How the light got in"
          aside="The settings behind each frame, read from the files. Pick a range and the frames shot at it light up."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,420px)_1fr]">
          <div className="flex flex-col gap-7">
            {GROUPS.map((g) => {
              const counts = g.bins.map((b) => shots.filter(b.test).length);
              const max = Math.max(...counts);
              return (
                <div key={g.key}>
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--haze)]">{g.name}</div>
                  <div className="grid grid-cols-4 gap-2">
                    {g.bins.map((b, i) => {
                      const id = `${g.key}-${i}`;
                      const on = pick?.id === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(id, b.test)}
                          className={`group flex flex-col rounded-md border p-2 text-left transition-colors ${
                            on ? "border-[var(--safelight)] bg-[var(--safelight)]/10" : "border-[var(--line)] bg-[var(--ink-2)]/70 hover:border-[var(--paper)]/30"
                          }`}
                        >
                          <div className="flex h-14 items-end">
                            <motion.div
                              initial={{ scaleY: 0 }}
                              whileInView={{ scaleY: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                              className="w-full origin-bottom rounded-sm"
                              style={{ height: `${Math.max(8, (counts[i] / max) * 100)}%`, background: on ? "var(--safelight)" : "color-mix(in oklab, var(--paper) 30%, transparent)" }}
                            />
                          </div>
                          <span className="mt-2 font-mono text-[11px] text-[var(--paper)]">{b.label}</span>
                          <span className="font-mono text-[10px] text-[var(--haze)]">
                            {counts[i]} {b.hint && `· ${b.hint}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--haze)]">Camera</div>
              <div className="flex flex-wrap gap-2">
                {cams.map(([c, n]) => {
                  const id = `cam-${c}`;
                  const on = pick?.id === id;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(id, (x) => x.cam === c)}
                      className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                        on ? "border-[var(--safelight)] bg-[var(--safelight)] text-[var(--ink)]" : "border-[var(--line)] text-[var(--paper)]/80 hover:border-[var(--paper)]/30"
                      }`}
                    >
                      {c} · {n}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--haze)]">
              <span>
                {pick ? `${hits} of ${shots.length} frames match` : `All ${shots.length} frames`}
              </span>
              {pick && (
                <button type="button" onClick={() => setPick(null)} className="text-[var(--safelight)] hover:underline">
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-6">
              {shots.map((x) => {
                const on = match(x);
                return (
                  <button
                    key={x.slug}
                    type="button"
                    onPointerEnter={() => setHover(x)}
                    onFocus={() => setHover(x)}
                    aria-label={`${x.caption}: ${x.exif}`}
                    className="relative aspect-square overflow-hidden rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--safelight)]"
                    style={{ boxShadow: hover.slug === x.slug ? "0 0 0 2px var(--paper)" : undefined }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={x.thumb}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-[opacity,filter,transform] duration-300"
                      style={{ opacity: on ? 1 : 0.14, filter: on ? "none" : "grayscale(1)", transform: on && pick ? "scale(1.04)" : "none" }}
                    />
                  </button>
                );
              })}
            </div>

            <motion.div
              key={hover.slug}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid gap-px overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--line)] font-mono text-[11px] sm:grid-cols-4"
            >
              <div className="bg-[var(--ink-2)] p-3 sm:col-span-4">
                <div className="font-serif text-lg italic text-[var(--paper)]">{hover.caption}</div>
                <div className="mt-1 text-[var(--haze)]">
                  {hover.cam} {hover.date && `· ${hover.date}`}
                </div>
              </div>
              {[
                ["Aperture", hover.f ? `ƒ/${hover.f}` : "—"],
                ["Shutter", fmtS(hover.s)],
                ["ISO", hover.iso ?? "—"],
                ["Frame", `${shots.indexOf(hover) + 1} / ${shots.length}`],
              ].map(([k, v]) => (
                <div key={k} className="bg-[var(--ink-2)] p-3">
                  <div className="uppercase tracking-widest text-[var(--haze)]">{k}</div>
                  <div className="mt-1 text-base text-[var(--paper)]">{v}</div>
                </div>
              ))}
            </motion.div>

            <p className="text-sm text-[var(--paper)]/70">
              Fastest: {fmtS(fastest.s)} on <em className="font-serif">{fastest.caption.toLowerCase()}</em>. Slowest: {fmtS(slowest.s)} on{" "}
              <em className="font-serif">{slowest.caption.toLowerCase()}</em>. Highest ISO: {darkest.iso} on{" "}
              <em className="font-serif">{darkest.caption.toLowerCase()}</em>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
