"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { photos as all, site } from "@/lib/data";
import { useRevealed } from "./intro-state";

// The darkroom flies the strongest frames; every photo is in the ring further down.
const photos = all.filter((p) => p.featured);

const InfiniteGallery = dynamic(() => import("@/components/ui/3d-gallery-photography"), { ssr: false });

/**
 * The turn from engineering to photography. The page goes dark red, the cursor
 * becomes a viewfinder, and the photos fly at you as you scroll.
 */
export function Darkroom() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const titleY = useTransform(scrollYProgress, [0.2, 0.8], ["30%", "-30%"]);
  const glow = useTransform(scrollYProgress, [0.15, 0.4, 0.8, 1], [0, 1, 1, 0]);
  const [frame, setFrame] = React.useState(0);
  // The 3D gallery pulls in three.js and a dozen full-size photos. Hold it until the intro is over and
  // the reader is within a couple of screens of it, so none of that competes with the opening.
  const revealed = useRevealed();
  const [near, setNear] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "200% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // Step the caption only while the darkroom is on screen.
  const [onScreen, setOnScreen] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  React.useEffect(() => {
    if (!onScreen) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % photos.length), 2400);
    return () => clearInterval(id);
  }, [onScreen]);
  const p = photos[frame % photos.length];

  return (
    <section id="darkroom" ref={ref} data-covers-bg className="theme-dark relative h-[180vh] bg-[#081116]" data-cursor="exposure">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Safelight */}
        <motion.div
          style={{ opacity: glow }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_100%,rgba(242,196,107,0.16),transparent_70%)]"
        />
        {revealed && near && (
          <InfiniteGallery
            images={photos.map((ph) => ({ src: textureSrc(ph), alt: ph.caption }))}
            speed={1.1}
            visibleCount={12}
            scrollDriven
            className="absolute inset-0 h-full w-full"
          />
        )}

        <motion.div style={{ y: titleY }} className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center [text-shadow:0_2px_30px_rgba(0,0,0,0.65)]">
          <div className="font-mono text-[11px] uppercase tracking-[0.4em] text-[var(--safelight)]">Off the bench</div>
          <h2 className="mt-4 font-serif text-[clamp(3rem,10vw,9rem)] font-light italic leading-[0.9] text-white">
            The other half
            <br />
            is <span className="not-italic font-display font-black uppercase tracking-tight">light</span>
          </h2>
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-6 p-4 sm:p-8 lg:p-12">
          <div className="font-mono text-[11px] uppercase leading-6 tracking-[0.2em] text-[var(--safelight)]/80">
            <div>Frame {String(frame + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</div>
            <div className="text-white/80 normal-case tracking-normal font-serif italic text-base">{p.caption}</div>
            <div>{[p.exif, p.date].filter(Boolean).join(" · ") || "Shared copy · no camera data"}</div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <p className="max-w-xs text-right text-sm text-white/60">
              Scroll and they fly at you. The full portfolio has the rest of the story.
            </p>
            <a
              href={site.photography}
              target="_blank"
              rel="noreferrer"
              data-cursor-label="Open ↗"
              className="group flex items-center gap-3 rounded-full bg-[var(--safelight)] py-2 pl-5 pr-2 font-medium text-[var(--ink)]"
            >
              Open the photography portfolio
              <span className="grid size-8 place-items-center rounded-full bg-[var(--ink)] text-[var(--safelight)] transition-transform group-hover:rotate-45">
                <ArrowUpRight className="size-4" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The gallery's frames fade out before they get close, so 640 px textures look the same on most
 * screens at under half the GPU memory of the 1024 px ones (12 textures: ~20 MB instead of ~50 MB).
 * Only rendered in the browser, after the intro, so `window` is there.
 */
function textureSrc(ph: (typeof all)[number]) {
  return window.innerWidth * (window.devicePixelRatio || 1) > 1600 ? ph.mid : ph.thumb;
}
