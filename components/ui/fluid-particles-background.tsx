"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface FluidParticlesBackgroundProps {
  children?: React.ReactNode;
  particleCount?: number;
  noiseIntensity?: number;
  particleSize?: { min: number; max: number };
  /** "r, g, b" of the particles. Defaults to white in dark mode, black in light. */
  color?: string;
  /** Multiplies particle opacity; 1 is the original faint look. */
  intensity?: number;
  /** How fast trails fade each frame (0–1); lower leaves longer streaks. */
  fade?: number;
  /** "r, g, b" of the trail wash painted each frame. */
  trail?: string;
  /** Pull particles toward the pointer. */
  interactive?: boolean;
  /** Hold the simulation (the canvas keeps its last frame). */
  paused?: boolean;
  className?: string;
}

// Helper function for Perlin Noise
function createNoise() {
  const permutation = [
    151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140,
    36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247, 120,
    234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33,
    88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71,
    134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133,
    230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161,
    1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130,
    116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217, 226, 250,
    124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227,
    47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44,
    154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22, 39, 253, 19, 98,
    108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34,
    242, 193, 238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14,
    239, 107, 49, 192, 214, 31, 181, 199, 106, 157, 184, 84, 204, 176, 115, 121,
    50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243,
    141, 128, 195, 78, 66, 215, 61, 156, 180,
  ];

  const p = new Array(512);
  for (let i = 0; i < 256; i++) p[256 + i] = p[i] = permutation[i];

  function fade(t: number) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function lerp(t: number, a: number, b: number) {
    return a + t * (b - a);
  }

  function grad(hash: number, x: number, y: number, z: number) {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  return {
    simplex3: (x: number, y: number, z: number) => {
      const X = Math.floor(x) & 255;
      const Y = Math.floor(y) & 255;
      const Z = Math.floor(z) & 255;

      x -= Math.floor(x);
      y -= Math.floor(y);
      z -= Math.floor(z);

      const u = fade(x);
      const v = fade(y);
      const w = fade(z);

      const A = p[X] + Y;
      const AA = p[A] + Z;
      const AB = p[A + 1] + Z;
      const B = p[X + 1] + Y;
      const BA = p[B] + Z;
      const BB = p[B + 1] + Z;

      return lerp(
        w,
        lerp(
          v,
          lerp(u, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)),
          lerp(u, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z)),
        ),
        lerp(
          v,
          lerp(u, grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1)),
          lerp(u, grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1)),
        ),
      );
    },
  };
}

// One noise table for every instance: it is pure and never changes.
const noise = createNoise();

interface Particle {
  x: number;
  y: number;
  size: number;
  velocity: { x: number; y: number };
  life: number;
  maxLife: number;
}

export const FluidParticlesBackground = ({
  children,
  particleCount = 2000,
  noiseIntensity = 0.003,
  particleSize = { min: 0.5, max: 2 },
  color,
  trail,
  intensity = 1,
  fade = 0.12,
  interactive = true,
  paused = false,
  className,
}: FluidParticlesBackgroundProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  const { min: sizeMin, max: sizeMax } = particleSize;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Soft, low-alpha specks: one canvas pixel per CSS pixel looks the same and is a fraction of the memory.
    const dpr = 1;
    let w = 0;
    let h = 0;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    // Fewer particles on small screens keeps phones smooth.
    const count = w < 700 ? Math.round(particleCount * 0.45) : particleCount;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * (sizeMax - sizeMin) + sizeMin,
      velocity: { x: 0, y: 0 },
      life: Math.random() * 100,
      maxLife: 100 + Math.random() * 50,
    }));

    const BUCKETS = 8;
    const maxOpacity = Math.min(1, 0.15 * intensity);
    const paths: Path2D[] = new Array(BUCKETS);

    const pointer = { x: -9999, y: -9999, active: false };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.y > 0 && pointer.y < h;
    };
    if (interactive) window.addEventListener("pointermove", onMove);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0;
    const step = () => {
      const isDark = document.documentElement.classList.contains("dark");
      const rgb = color ?? (isDark ? "255, 255, 255" : "0, 0, 0");
      const wash = trail ?? (isDark ? "0, 0, 0" : "255, 255, 255");
      // Read live so a "chaos" class on <html> can recolour the field.
      const chaos = document.documentElement.classList.contains("chaos");

      if (wash === "clear") {
        // Fade the trails to transparent so whatever is behind the canvas shows through.
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = `rgba(0, 0, 0, ${fade})`;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";
      } else {
        ctx.fillStyle = `rgba(${wash}, ${fade})`;
        ctx.fillRect(0, 0, w, h);
      }

      const t = Date.now() * 0.0001;
      // Draw in a handful of opacity buckets, one fill each, instead of one fill (and one new colour
      // string) per particle: ~2,400 draw calls a frame become 8, and nothing is allocated per particle.
      if (!chaos) for (let b = 0; b < BUCKETS; b++) paths[b] = new Path2D();
      for (const particle of particles) {
        particle.life += 1;
        if (particle.life > particle.maxLife) {
          particle.life = 0;
          particle.x = Math.random() * w;
          particle.y = Math.random() * h;
        }

        const opacity = Math.min(1, Math.sin((particle.life / particle.maxLife) * Math.PI) * 0.15 * intensity);
        const n = noise.simplex3(particle.x * noiseIntensity, particle.y * noiseIntensity, t);
        const angle = n * Math.PI * 4;
        particle.velocity.x = Math.cos(angle) * 2;
        particle.velocity.y = Math.sin(angle) * 2;

        if (pointer.active) {
          // A soft whirlpool around the cursor.
          const dx = pointer.x - particle.x;
          const dy = pointer.y - particle.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 32000) {
            const f = (1 - d2 / 32000) * 3.2;
            const d = Math.sqrt(d2) || 1;
            particle.velocity.x += (-dy / d) * f + (dx / d) * f * 0.25;
            particle.velocity.y += (dx / d) * f + (dy / d) * f * 0.25;
          }
        }

        particle.x += particle.velocity.x;
        particle.y += particle.velocity.y;

        if (particle.x < 0) particle.x = w;
        if (particle.x > w) particle.x = 0;
        if (particle.y < 0) particle.y = h;
        if (particle.y > h) particle.y = 0;

        if (chaos) {
          ctx.fillStyle = `hsla(${(particle.x / w) * 360 + t * 4000}, 90%, 65%, ${opacity * 2.4})`;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        if (opacity <= 0.004) continue;
        // A square of the same area as the dot: identical at 1-4 px, far cheaper than an arc.
        const s = particle.size * 1.77;
        paths[Math.min(BUCKETS - 1, Math.floor((opacity / maxOpacity) * BUCKETS))]!.rect(particle.x - s / 2, particle.y - s / 2, s, s);
      }
      if (!chaos) {
        for (let b = 0; b < BUCKETS; b++) {
          ctx.fillStyle = `rgba(${rgb}, ${(((b + 0.5) / BUCKETS) * maxOpacity).toFixed(3)})`;
          ctx.fill(paths[b]!);
        }
      }
    };
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (visible && !document.hidden && !pausedRef.current) step();
    };

    if (reduced) {
      // A still frame instead of motion.
      for (let i = 0; i < 40; i++) step();
    } else {
      animate();
    }

    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [particleCount, noiseIntensity, sizeMin, sizeMax, color, trail, interactive, intensity, fade]);

  return (
    <div className={cn("relative w-full h-screen overflow-hidden", "bg-white dark:bg-black", className)}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="relative z-10 w-full h-full flex items-center justify-center">{children}</div>
    </div>
  );
};
