"use client";

import * as React from "react";
import type { MotionValue } from "framer-motion";

const SPEED = 950; // px/s for the final ripple: it carries the page in with it
const FEATHER = 60;

/**
 * The opening film. A field of dots fades up, drops fall and ripple through it,
 * then one last drop lands in the centre and its ripple becomes the reveal: the
 * film drives `hole`, the radius of the window onto the page, frame by frame.
 *
 * Stand-in for the 21st.dev "Dot Field Drops" Remotion video, which needs a
 * signed-in 21st CLI to install.
 */
export function IntroFilm({
  delay = 900,
  duration = 2900,
  hole,
  onReveal,
  onEnd,
}: {
  delay?: number;
  duration?: number;
  hole: MotionValue<number>;
  onReveal: () => void;
  onEnd: () => void;
}) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const cb = React.useRef({ onReveal, onEnd });
  React.useEffect(() => {
    cb.current = { onReveal, onEnd };
  }, [onReveal, onEnd]);

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const gap = W < 700 ? 18 : 22;
    const cols = Math.ceil(W / gap) + 1;
    const rows = Math.ceil(H / gap) + 1;
    const ox = (W - (cols - 1) * gap) / 2;
    const oy = (H - (rows - 1) * gap) / 2;
    const far = Math.hypot(W, H) / 2 + FEATHER * 2;

    type Drop = { x: number; y: number; t: number; big?: boolean };
    const drops: Drop[] = [];
    const plan: Drop[] = [0, 0.1, 0.18, 0.26, 0.33, 0.4, 0.46, 0.52, 0.57].map((f) => ({
      x: W * (0.12 + Math.random() * 0.76),
      y: H * (0.15 + Math.random() * 0.7),
      t: delay + f * duration,
    }));
    const bigAt = delay + 0.66 * duration;
    plan.push({ x: W / 2, y: H / 2, t: bigAt, big: true });

    let revealed = false;
    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = now - start;
      while (plan.length && plan[0].t <= t) drops.push(plan.shift()!);
      ctx.fillStyle = "#0e1210";
      ctx.fillRect(0, 0, W, H);
      const fadeIn = Math.min(1, t / delay);

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          let x = ox + i * gap;
          let y = oy + j * gap;
          let lift = 0;
          for (const d of drops) {
            const age = (t - d.t) / 1000;
            const radius = age * (d.big ? SPEED : 420);
            const dx = x - d.x;
            const dy = y - d.y;
            const dist = Math.hypot(dx, dy) || 1;
            const width = d.big ? 80 : 40;
            const band = Math.abs(dist - radius);
            if (band < width) {
              const fall = d.big ? 1 : Math.max(0, 1 - age / 1.1);
              const k = (1 - band / width) * fall;
              lift += k * (d.big ? 1.6 : 1);
              const push = Math.sin((band / width) * Math.PI) * k * 6;
              x += (dx / dist) * push;
              y += (dy / dist) * push;
            }
          }
          const r = 0.9 + Math.min(lift, 1.8) * 1.6;
          const a = (0.22 + Math.min(lift, 1) * 0.78) * fadeIn;
          ctx.fillStyle = lift > 0.05 ? `rgba(95,227,161,${a})` : `rgba(241,237,229,${0.2 * fadeIn})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const d of drops) {
        const age = (t - d.t) / 1000;
        if (age < 0.35) {
          ctx.fillStyle = `rgba(241,237,229,${1 - age / 0.35})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, (d.big ? 10 : 4) * (1 + age * 4), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // The last ripple opens the page: a glowing crest, with the site inside it.
      if (t >= bigAt) {
        const radius = ((t - bigAt) / 1000) * SPEED;
        if (!revealed) {
          revealed = true;
          cb.current.onReveal();
        }
        ctx.save();
        ctx.strokeStyle = "rgba(95,227,161,0.9)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#5fe3a1";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        hole.set(radius - FEATHER);
        if (radius - FEATHER > far) {
          cb.current.onEnd();
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [delay, duration, hole]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
