"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import JournalSpreadCarousel, { type JournalSpread } from "@/components/ui/journal-spread-carousel";
import { frame, site } from "@/lib/data";
import { GithubIcon } from "./icons";
import { SectionHead } from "./section-head";


// Pages from the Photography club folder, oldest trip first. Notes stick to
// what the files say: dates, cameras and settings from EXIF.
const spreads: JournalSpread[] = [
  {
    label: "Manhattan from above",
    image: frame("manhattan").src,
    alt: "Manhattan's grid of buildings seen from high above",
    prints: [{ src: frame("niagara-night").thumb, x: 70, y: 52, w: 22, rotate: 5, caption: "Niagara, two days on" }],
    notes: [{ x: 6, y: 8, w: 38, style: "ink", title: "Apr '16", body: "New York on a Xiaomi Mi 3. Niagara on a Canon 600D." }],
  },
  {
    label: "California coast",
    image: frame("pacific").src,
    alt: "Rocky coastline with waves and headlands fading into haze",
    prints: [{ src: frame("fog-road").thumb, x: 6, y: 50, w: 23, rotate: -4, caption: "into the fog" }],
    notes: [{ x: 56, y: 8, w: 36, rotate: 2, title: "Oct '16", body: "Three days of California on an iPhone 6s." }],
  },
  {
    label: "Garuda Wisnu Kencana",
    image: frame("garuda").src,
    imagePosition: "50% 35%",
    alt: "The giant Garuda statue in Bali above trees and clouds",
    prints: [{ src: frame("cliffs").thumb, x: 70, y: 48, w: 22, rotate: 4, tape: true, caption: "next day, cliffs" }],
    notes: [{ x: 6, y: 62, w: 34, style: "ink", title: "Bali, Jul '19", body: "ƒ/11 at 70 mm, Sony α7R III." }],
  },
  {
    label: "Peaks at 240 mm",
    image: frame("peaks-240").src,
    alt: "Snow peaks lit pink above dark ridges",
    notes: [{ x: 58, y: 62, w: 32, rotate: -2, title: "May '22", body: "A 240 mm equivalent, on a phone. ƒ/4.9 · 1/50 s." }],
  },
  {
    label: "Path into the mist",
    image: frame("mist-path").src,
    imagePosition: "50% 60%",
    alt: "A forest path disappearing into mist",
    prints: [{ src: frame("temple-mist").thumb, x: 70, y: 8, w: 21, rotate: 5, caption: "the day before" }],
    notes: [{ x: 6, y: 8, w: 32, rotate: -2, title: "May '23", body: "Sony α7R III, 24–70 GM, ISO 8000." }],
  },
  {
    label: "In the long grass",
    image: frame("tiger-grass").src,
    alt: "A tiger walking through tall dry grass",
    prints: [{ src: frame("tiger").thumb, x: 6, y: 52, w: 24, rotate: -5, tape: true }],
    notes: [{ x: 58, y: 8, w: 34, style: "ink", title: "Tigers", body: "Nikon D7500 at 220 mm, ISO 1800." }],
  },
  {
    label: "Last page",
    paper: "#e8f1f2",
    prints: [
      { src: frame("behind-the-lens").thumb, x: 6, y: 10, w: 26, rotate: -4, caption: "behind the lens" },
      { src: frame("window-seat").thumb, x: 37, y: 30, w: 16, rotate: 4, caption: "window seat" },
      { src: frame("desert").thumb, x: 58, y: 8, w: 34, rotate: 2, tape: true },
    ],
    notes: [{ x: 60, y: 58, w: 32, rotate: -2, title: "More inside", body: "The full portfolio has the rest." }],
  },
];

export function FieldJournal() {
  return (
    <section id="journal" data-covers-bg className="theme-dark relative bg-[#081116] px-4 py-28 sm:px-8 lg:px-12" data-cursor="exposure">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          tone="safelight"
          label="Field journal · 2016 to 2025"
          title={<span className="font-serif font-light normal-case italic">Pages from the road</span>}
          aside="Drag the pages, flick them, or use the arrow keys. New York, California, Bali, the mountains and the long grass, on whatever camera was in hand."
        />
      </div>
      <div className="mx-auto mt-10 max-w-7xl overflow-hidden rounded-3xl border border-[var(--safelight)]/15">
        <JournalSpreadCarousel spreads={spreads} title="Field Journal" meta="2016 – 2025 · on the road" height="min(88vh, 820px)" initialIndex={1} chrome={false} />
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between gap-6">
        <p className="max-w-xl font-serif text-2xl font-light italic text-[var(--paper)]/80">
          Fifteen years of shooting, from a Nikon D3100 in 2011 to a Sony α7R III, lives on its own site.
        </p>
        <div className="flex gap-2">
          <a
            href={site.photography}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Open ↗"
            className="flex items-center gap-2 rounded-full bg-[var(--safelight)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)]"
          >
            Photography portfolio <ArrowUpRight className="size-4" />
          </a>
          <a
            href={site.photographyRepo}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Source ↗"
            className="flex items-center gap-2 rounded-full border border-[var(--safelight)]/30 px-5 py-2.5 text-sm text-[var(--paper)]/80 hover:border-[var(--safelight)]"
          >
            <GithubIcon className="size-4" /> Source
          </a>
        </div>
      </div>
    </section>
  );
}
