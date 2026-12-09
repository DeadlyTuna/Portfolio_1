"use client";

import * as React from "react";

/**
 * A phosphor trail behind the pointer, like a scope beam, and a burst of
 * solder sparks on click. Cyan over engineering, sand over photography.
 * Fine pointers only; off for reduced motion.
 */
export function PhosphorTrail() {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const fit = () => {
      const dpr = 1; // a soft glowing line: 1x looks the same and needs a quarter of the memory of 2x
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    window.addEventListener("resize", fit);

    const pts: { x: number; y: number; t: number }[] = [];
    const sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let warm = false;

    let raf = 0;
    // The loop only runs while there's something to draw; pointer activity wakes it.
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      warm = !!(e.target as HTMLElement)?.closest?.("[data-cursor='exposure']");
      wake();
    };
    const onDown = (e: PointerEvent) => {
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 5;
        sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1 });
      }
      wake();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);

    const loop = () => {
      const now = performance.now();
      while (pts.length && now - pts[0].t > 320) pts.shift();
      // Idle pointer: clear once and stop the loop until the pointer moves again.
      if (!pts.length && !sparks.length) {
        ctx.clearRect(0, 0, c.width, c.height);
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, c.width, c.height);
      const rgb = warm ? "242, 196, 107" : "111, 225, 232";
      ctx.lineCap = "round";
      for (let i = 1; i < pts.length; i++) {
        const age = (now - pts[i].t) / 320;
        ctx.strokeStyle = `rgba(${rgb},${(1 - age) * 0.55})`;
        ctx.lineWidth = (1 - age) * 2.4;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.25;
        s.vx *= 0.96;
        s.life -= 0.035;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${s.life > 0.6 ? "236,250,250" : rgb},${s.life})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 2, s.y - s.vy * 2);
        ctx.stroke();
      }
    };
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[99] h-screen w-screen" />;
}
