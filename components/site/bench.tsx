"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Play, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

type Wave = "sine" | "square" | "triangle" | "saw" | "noise";
const WAVES: Wave[] = ["sine", "square", "triangle", "saw", "noise"];

function sample(w: Wave, ph: number) {
  const t = ph / (Math.PI * 2) - Math.floor(ph / (Math.PI * 2)); // 0..1
  switch (w) {
    case "sine":
      return Math.sin(ph);
    case "square":
      return t < 0.5 ? 1 : -1;
    case "triangle":
      return 1 - 4 * Math.abs(t - 0.5);
    case "saw":
      return 2 * t - 1;
    case "noise":
      return Math.random() * 2 - 1;
  }
}

/** Harmonic n's relative amplitude: the real Fourier series of each waveform. */
function harmonic(w: Wave, n: number) {
  switch (w) {
    case "sine":
      return n === 1 ? 1 : 0;
    case "square":
      return n % 2 ? 1 / n : 0;
    case "triangle":
      return n % 2 ? 1 / (n * n) : 0;
    case "saw":
      return 1 / n;
    case "noise":
      return 0.25 + Math.random() * 0.35;
  }
}

// Knob geometry: 0 is straight up, angles run clockwise. Fixed decimals keep
// server and client markup identical (raw Math.cos output can differ by a ulp).
const SWEEP = 270;
const START = -135;
const pt = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(50 + r * Math.sin(a)).toFixed(2)} ${(50 - r * Math.cos(a)).toFixed(2)}`;
};
const arc = (from: number, to: number, r: number) =>
  `M ${pt(from, r)} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${pt(to, r)}`;

/** A machined rotary knob: drag up or down, use the arrow keys, double-click to reset. */
function Knob({
  label,
  value,
  onChange,
  display,
  defaultValue,
  dim,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  display: string;
  defaultValue: number;
  dim?: boolean;
}) {
  const drag = React.useRef<{ y: number; v: number } | null>(null);
  const [active, setActive] = React.useState(false);
  const angle = START + value * SWEEP;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const ticks = 11;
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  return (
    <div className={cn("flex flex-col items-center gap-2 transition-opacity", dim && "opacity-45")}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={display}
        data-cursor-label="Drag ↕"
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { y: e.clientY, v: value };
          setActive(true);
        }}
        onPointerMove={(e) => drag.current && onChange(clamp(drag.current.v + (drag.current.y - e.clientY) / 160))}
        onPointerUp={() => {
          drag.current = null;
          setActive(false);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setActive(false);
        }}
        onDoubleClick={() => onChange(defaultValue)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02;
          if (e.key === "ArrowUp" || e.key === "ArrowRight") onChange(clamp(value + step));
          if (e.key === "ArrowDown" || e.key === "ArrowLeft") onChange(clamp(value - step));
          if (e.key === "Home") onChange(0);
          if (e.key === "End") onChange(1);
          if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) e.preventDefault();
        }}
        className="group relative size-24 cursor-ns-resize touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--ink-2)]"
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 overflow-visible" aria-hidden>
          <defs>
            <radialGradient id={`${id}-body`} cx="0.38" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#2b3d45" />
              <stop offset="0.55" stopColor="#16242b" />
              <stop offset="1" stopColor="#0d171c" />
            </radialGradient>
            <linearGradient id={`${id}-cap`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1e3039" />
              <stop offset="1" stopColor="#16242b" />
            </linearGradient>
          </defs>

          {/* scale: ticks light up to the current value */}
          {Array.from({ length: ticks }, (_, k) => {
            const a = START + (k / (ticks - 1)) * SWEEP;
            const lit = k / (ticks - 1) <= value + 0.001;
            const major = k === 0 || k === ticks - 1 || k === (ticks - 1) / 2;
            return (
              <path
                key={k}
                d={`M ${pt(a, major ? 44 : 45.5)} L ${pt(a, 49)}`}
                stroke={lit ? "var(--signal)" : "rgba(232,241,242,0.18)"}
                strokeWidth={major ? 1.6 : 1.1}
                strokeLinecap="round"
              />
            );
          })}

          {/* value arc */}
          <path d={arc(START, START + SWEEP, 40)} fill="none" stroke="rgba(232,241,242,0.07)" strokeWidth="3" strokeLinecap="round" />
          {value > 0.004 && (
            <path
              d={arc(START, angle, 40)}
              fill="none"
              stroke="var(--signal)"
              strokeWidth="3"
              strokeLinecap="round"
              style={{ filter: active ? "drop-shadow(0 0 4px var(--signal))" : undefined }}
            />
          )}

          {/* body, with a knurled grip that turns with the knob */}
          <circle cx="50" cy="52" r="33" fill="#000" opacity="0.5" />
          <circle cx="50" cy="50" r="33" fill={`url(#${id}-body)`} stroke="rgba(232,241,242,0.12)" strokeWidth="0.8" />
          <g transform={`rotate(${angle.toFixed(2)} 50 50)`}>
            {Array.from({ length: 36 }, (_, k) => (
              <path key={k} d={`M ${pt(k * 10, 30)} L ${pt(k * 10, 33)}`} stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
            ))}
            <circle cx="50" cy="50" r="22" fill={`url(#${id}-cap)`} stroke="rgba(232,241,242,0.1)" strokeWidth="0.8" />
            <path d={`M 50 31 L 50 41`} stroke="var(--signal)" strokeWidth="3" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 3px var(--signal))" }} />
          </g>
          <circle cx="50" cy="50" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.6" className="transition-opacity group-hover:opacity-0" />
        </svg>
      </div>
      <div className="text-center font-mono text-[10px] uppercase tracking-widest">
        <div className="text-[var(--haze)]">{label}</div>
        <div className="mt-0.5 tabular-nums text-[var(--paper)]">{display}</div>
      </div>
    </div>
  );
}

export function Bench() {
  const scope = React.useRef<HTMLCanvasElement>(null);
  const fft = React.useRef<HTMLCanvasElement>(null);
  const section = React.useRef<HTMLElement>(null);
  const [wave, setWave] = React.useState<Wave>("sine");
  const [freq, setFreq] = React.useState(0.35);
  const [amp, setAmp] = React.useState(0.7);
  const [ratio, setRatio] = React.useState(0.4);
  const [xy, setXy] = React.useState(false);
  const [sound, setSound] = React.useState(false);
  const params = React.useRef({ wave, freq, amp, ratio, xy });
  React.useEffect(() => {
    params.current = { wave, freq, amp, ratio, xy };
  }, [wave, freq, amp, ratio, xy]);

  const cycles = 1 + freq * 7; // cycles across the screen
  const hz = Math.round(110 * Math.pow(2, freq * 3)); // audible 110–880 Hz
  const lissa = [1, 2, 3, 4, 5][Math.round(ratio * 4)];

  // Scope + spectrum renderer.
  React.useEffect(() => {
    const c = scope.current;
    const f = fft.current;
    if (!c || !f) return;
    const ctx = c.getContext("2d")!;
    const fx = f.getContext("2d")!;
    const fit = (cv: HTMLCanvasElement, cx: CanvasRenderingContext2D) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(() => {
      fit(c, ctx);
      fit(f, fx);
    });
    ro.observe(c);
    fit(c, ctx);
    fit(f, fx);

    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);

    let raf = 0;
    let phase = 0;
    let last = performance.now();
    let frame = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const { wave, freq, amp, ratio, xy } = params.current;
      const W = c.clientWidth;
      const H = c.clientHeight;
      phase += dt * (1.2 + freq * 2);

      // Phosphor persistence: fade the last frame instead of clearing it.
      ctx.fillStyle = "rgba(7,14,18, 0.22)";
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#4fd2dc";
      ctx.shadowColor = "#4fd2dc";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      if (xy) {
        const a = 1;
        const b = [1, 2, 3, 4, 5][Math.round(ratio * 4)];
        const R = Math.min(W, H) * 0.42 * (0.3 + amp * 0.7);
        for (let i = 0; i <= 600; i++) {
          const t = (i / 600) * Math.PI * 2;
          const x = W / 2 + R * sample(wave === "noise" ? "sine" : wave, a * t + phase * 0.6)!;
          const y = H / 2 + R * Math.sin(b * t);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        const cyc = 1 + freq * 7;
        for (let x = 0; x <= W; x += 2) {
          const ph = (x / W) * cyc * Math.PI * 2 - phase * 4;
          const y = H / 2 - sample(wave, ph)! * amp * H * 0.38;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Spectrum, refreshed at ~15 fps so the bars read.
      if (frame++ % 4 === 0) {
        const FW = f.clientWidth;
        const FH = f.clientHeight;
        fx.clearRect(0, 0, FW, FH);
        const N = 24;
        const bw = FW / N;
        for (let n = 1; n <= N; n++) {
          const h = Math.min(1, harmonic(wave, n) * amp) * (FH - 4);
          fx.fillStyle = n === 1 ? "#4fd2dc" : "rgba(79,210,220,0.55)";
          fx.fillRect((n - 1) * bw + 2, FH - h, bw - 4, h);
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // Sound, only after the visitor asks for it.
  const audio = React.useRef<{ ctx: AudioContext; gain: GainNode; src: AudioScheduledSourceNode } | null>(null);
  const stopSound = React.useCallback(() => {
    const a = audio.current;
    if (!a) return;
    a.gain.gain.setTargetAtTime(0, a.ctx.currentTime, 0.03);
    setTimeout(() => {
      a.src.stop();
      void a.ctx.close();
    }, 150);
    audio.current = null;
  }, []);

  React.useEffect(() => {
    if (!sound) {
      stopSound();
      return;
    }
    stopSound();
    const ctx = new AudioContext();
    void ctx.resume();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    let src: AudioScheduledSourceNode;
    if (wave === "noise") {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = ctx.createBufferSource();
      n.buffer = buf;
      n.loop = true;
      src = n;
    } else {
      const o = ctx.createOscillator();
      o.type = wave === "saw" ? "sawtooth" : wave;
      o.frequency.value = hz;
      src = o;
    }
    src.connect(gain);
    src.start();
    gain.gain.setTargetAtTime((wave === "sine" || wave === "triangle" ? 0.12 : 0.06) * amp, ctx.currentTime, 0.05);
    audio.current = { ctx, gain, src };
    return stopSound;
  }, [sound, wave, hz, amp, stopSound]);

  // Silence when scrolled away.
  React.useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && setSound(false));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="bench" ref={section} className="relative px-4 py-28 sm:px-8 lg:px-12" data-cursor="signal">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          label="The bench · an instrument you can play"
          title="Play the signal"
          aside="An oscilloscope and a function generator: the two instruments on every electronics bench. The screen draws a signal over time; the bars underneath split it into the frequencies it's made of. My motor-fault projects read real currents exactly this way."
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
          className="theme-dark mt-12 grid gap-4 rounded-xl border border-[var(--line)] bg-[linear-gradient(160deg,#16242b,#0f1a20)] p-4 shadow-[0_60px_120px_-60px_rgba(0,0,0,0.9)] sm:p-6 lg:grid-cols-[1fr_320px]"
        >
          {/* Screen */}
          <div className="relative overflow-hidden rounded-2xl border border-black/60 bg-[#070d10] shadow-[inset_0_0_60px_rgba(79,210,220,0.08)]">
            <div className="scope-grid pointer-events-none absolute inset-0 opacity-70 [background-size:10%_12.5%]" />
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[var(--signal)]/25" />
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[var(--signal)]/25" />
            <canvas ref={scope} className="relative block aspect-[16/9] w-full" aria-label={`Oscilloscope showing a ${wave} wave`} role="img" />
            <div className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] uppercase tracking-widest text-[var(--signal)]/80">
              CH1 · {xy ? `XY 1:${lissa}` : `${(amp * 2).toFixed(1)} Vpp`} · {sound ? `${hz} Hz` : `${cycles.toFixed(1)} cyc`}
            </div>
            <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[var(--signal)]/80">
              <span className="size-1.5 animate-pulse rounded-full bg-[var(--signal)]" /> Run
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.18)_0_1px,transparent_1px_3px)] mix-blend-multiply" />
            <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_80px_rgba(0,0,0,0.85)]" />
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-5">
            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[var(--haze)]">Waveform</div>
              <div className="grid grid-cols-5 gap-1 rounded-xl bg-black/30 p-1" role="radiogroup" aria-label="Waveform">
                {WAVES.map((w) => (
                  <button
                    key={w}
                    type="button"
                    role="radio"
                    aria-checked={wave === w}
                    onClick={() => setWave(w)}
                    className={cn(
                      "rounded-lg py-2 font-mono text-[10px] uppercase transition-colors",
                      wave === w ? "bg-[var(--signal)] text-[var(--ink)]" : "text-[var(--paper)]/60 hover:text-[var(--paper)]",
                    )}
                  >
                    {w === "triangle" ? "tri" : w}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <Knob label="Pitch" value={freq} onChange={setFreq} defaultValue={0.35} display={`${hz} Hz`} />
              <Knob label="Level" value={amp} onChange={setAmp} defaultValue={0.7} display={`${(amp * 2).toFixed(1)} V`} />
              <Knob label="XY ratio" value={ratio} onChange={setRatio} defaultValue={0.4} display={`1:${lissa}`} dim={!xy} />
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setSound((v) => !v)}
                aria-pressed={sound}
                className={cn(
                  "flex items-center justify-center gap-3 rounded-lg py-3.5 text-base font-semibold transition-colors",
                  sound
                    ? "border border-[var(--signal)] bg-[var(--signal)]/10 text-[var(--signal)]"
                    : "bg-[var(--signal)] text-[var(--ink)] hover:bg-[var(--signal)]/85",
                )}
              >
                {sound ? <Square className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
                {sound ? "Stop sound" : "Play sound"}
                {sound && (
                  <span className="flex h-4 items-end gap-0.5" aria-hidden>
                    {[0, 1, 2, 3].map((k) => (
                      <motion.span
                        key={k}
                        className="w-[3px] rounded-full bg-current"
                        animate={{ height: ["30%", "100%", "45%", "80%", "30%"] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: k * 0.12 }}
                      />
                    ))}
                  </span>
                )}
              </button>
              <p className="text-center font-mono text-[10px] uppercase tracking-widest text-[var(--haze)]">
                {sound ? "Turn the pitch knob while it plays" : "Unmute your device first · it starts quiet"}
              </p>
              <button
                type="button"
                onClick={() => setXy((v) => !v)}
                aria-pressed={xy}
                className={cn(
                  "rounded-lg border py-2.5 font-mono text-[11px] uppercase tracking-widest transition-colors",
                  xy ? "border-[var(--signal)] text-[var(--signal)]" : "border-[var(--line)] text-[var(--paper)]/70 hover:text-[var(--paper)]",
                )}
              >
                {xy ? "Back to time view" : "XY mode · Lissajous"}
              </button>
            </div>

            <div className="rounded-xl bg-black/30 p-3">
              <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--haze)]">
                <span>Spectrum · harmonics 1–24</span>
                <span className="text-[var(--signal)]/80">{wave === "sine" ? "pure" : wave === "noise" ? "flat-ish" : wave === "saw" ? "1/n" : wave === "square" ? "odd 1/n" : "odd 1/n²"}</span>
              </div>
              <canvas ref={fft} className="block h-20 w-full" aria-hidden />
            </div>
          </div>
        </motion.div>

        <ol className="mt-6 grid gap-px overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--line)] md:grid-cols-3">
          {[
            ["Pick a waveform", "Sine is a pure tone. Square and saw buzz because they carry extra harmonics; watch the bars."],
            ["Turn a knob", "Drag it up or down, or click it and use the arrow keys. Double-click puts it back. Pitch, then Level."],
            ["Press Play sound", "Unmute your device and turn the volume up a little. Try XY mode and the ratio knob for looping figures."],
          ].map(([t, d], k) => (
            <li key={t} className="bg-[var(--ink-2)] p-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[var(--signal)]">{k + 1}</span>
                <span className="font-semibold text-[var(--paper)]">{t}</span>
              </div>
              <p className="mt-2 pl-6 text-sm text-[var(--haze)]">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
