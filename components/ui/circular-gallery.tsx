"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type CircularGalleryItem = {
  id: string;
  image: string;
  title: string;
  subtitle?: string;
  href?: string;
};

export interface CircularGalleryProps {
  items: CircularGalleryItem[];
  /** Card width in px; height follows `aspect`. */
  cardWidth?: number;
  aspect?: number;
  /** Degrees per second when idle. */
  autoSpin?: number;
  /** Extra spin from page scroll. 0 turns it off. */
  scrollSpin?: number;
  className?: string;
  /** Called with the card's index on click, for items without an href. */
  onSelect?: (index: number) => void;
  /** Accessible name for the ring. */
  label?: string;
}

/**
 * A ring of cards in CSS 3D. Drag or flick to spin it; it drifts on its own and
 * picks up speed from page scroll. Front cards are bright, back ones dim.
 */
export function CircularGallery({
  items,
  cardWidth = 340,
  aspect = 0.625,
  autoSpin = 6,
  scrollSpin = 0.08,
  className,
  onSelect,
  label = "Project ring",
}: CircularGalleryProps) {
  const ringRef = React.useRef<HTMLDivElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const cards = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const angle = React.useRef(0);
  const velocity = React.useRef(0);
  const drag = React.useRef<null | { x: number; a: number; t: number; lastX: number; moved: boolean }>(null);
  const [w, setW] = React.useState(cardWidth);

  const n = items.length;
  const step = 360 / Math.max(n, 1);
  const radius = Math.round(w / 2 / Math.tan(Math.PI / Math.max(n, 3)) + w * 0.18);
  const h = Math.round(w * aspect);

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(([e]) => {
      const sw = e.contentRect.width;
      setW(Math.min(cardWidth, Math.max(180, sw * 0.42)));
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, [cardWidth]);

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (stageRef.current) io.observe(stageRef.current);

    const onScroll = () => {
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (visible && scrollSpin && !reduced) velocity.current += dy * scrollSpin;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!visible) return;
      if (!drag.current) {
        angle.current += (reduced ? 0 : autoSpin) * dt + velocity.current * dt;
        velocity.current *= Math.pow(0.08, dt);
      }
      const a = angle.current;
      const ring = ringRef.current;
      if (ring) {
        // Bend the ring a little with speed, like it has weight.
        const tilt = Math.max(-10, Math.min(10, velocity.current * 0.03));
        ring.style.transform = `translateZ(${-radius}px) rotateX(${-6 + tilt * 0.4}deg) rotateY(${a}deg)`;
      }
      for (let i = 0; i < cards.current.length; i++) {
        const el = cards.current[i];
        if (!el) continue;
        const world = (((i * step + a) % 360) + 540) % 360 - 180; // -180..180, 0 = facing
        const facing = Math.cos((world * Math.PI) / 180); // 1 front, -1 back
        el.style.opacity = String(0.25 + Math.max(0, facing) * 0.75);
        el.style.filter = `grayscale(${Math.round((1 - Math.max(0, facing)) * 100)}%) brightness(${0.55 + Math.max(0, facing) * 0.45})`;
        el.style.zIndex = String(Math.round(facing * 100) + 100);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [autoSpin, scrollSpin, radius, step]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, a: angle.current, t: e.timeStamp, lastX: e.clientX, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    velocity.current = ((e.clientX - d.lastX) * 0.35) / dt;
    d.lastX = e.clientX;
    d.t = e.timeStamp;
    angle.current = d.a + dx * 0.35;
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) {
      // Swallow the click that ends a drag so it doesn't open a card.
      const stop = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      window.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 0);
    }
  };

  const nudge = (dir: number) => (velocity.current += dir * 160);

  return (
    <div
      ref={stageRef}
      className={cn("relative h-[min(78vh,720px)] w-full touch-pan-y select-none overflow-hidden", className)}
      style={{ perspective: `${radius * 3}px` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") nudge(-1);
        if (e.key === "ArrowRight") nudge(1);
      }}
      data-cursor="drag"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label}. Drag to spin, or use the arrow keys.`}
      tabIndex={0}
    >
      <div className="absolute left-1/2 top-1/2" style={{ transformStyle: "preserve-3d" }}>
        <div ref={ringRef} style={{ transformStyle: "preserve-3d" }}>
          {items.map((item, i) => (
            <a
              key={item.id}
              ref={(el) => {
                cards.current[i] = el;
              }}
              href={item.href}
              target={item.href ? "_blank" : undefined}
              rel="noreferrer"
              draggable={false}
              onClick={(e) => {
                if (item.href || !onSelect) return;
                e.preventDefault();
                onSelect(i);
              }}
              role={item.href ? undefined : "button"}
              tabIndex={0}
              className="group absolute block overflow-hidden rounded-xl border border-white/10 bg-[var(--ink-2)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] [backface-visibility:hidden] focus-visible:outline-2 focus-visible:outline-[var(--signal)]"
              style={{
                width: w,
                height: h,
                left: -w / 2,
                top: -h / 2,
                transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" draggable={false} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-10">
                <div className="font-display text-xl font-bold uppercase leading-none tracking-tight text-white">{item.title}</div>
                {item.subtitle && <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-white/60">{item.subtitle}</div>}
              </div>
            </a>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-3">
        <button type="button" onClick={() => nudge(-1)} className="pointer-events-auto rounded-full border border-[var(--line)] bg-[var(--ink)]/70 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-[var(--paper)]/70 backdrop-blur hover:border-[var(--signal)] hover:text-[var(--signal)]">
          ← Spin
        </button>
        <button type="button" onClick={() => nudge(1)} className="pointer-events-auto rounded-full border border-[var(--line)] bg-[var(--ink)]/70 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-[var(--paper)]/70 backdrop-blur hover:border-[var(--signal)] hover:text-[var(--signal)]">
          Spin →
        </button>
      </div>
    </div>
  );
}

export default CircularGallery;
