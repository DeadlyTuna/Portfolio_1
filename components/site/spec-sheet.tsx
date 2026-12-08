"use client";

import * as React from "react";
import { animate, motion, useInView } from "framer-motion";
import { projects } from "@/lib/data";
import { SectionHead } from "./section-head";
import { Chip, type Pin } from "./chip";


// Every pin is a real thing, used in a real repo.
const left: Pin[] = [
  { n: 1, name: "VCC", type: "PWR", use: "Curiosity. Forty public repos since May 2025." },
  { n: 2, name: "NEXT.JS", type: "OUT", use: "Vigil, Adaptive RAG, The Power Shift, Four Economies — most of what's live." },
  { n: 3, name: "THREE.JS", type: "OUT", use: "Vigil's 3D digital twin of an induction motor; the Analog bench." },
  { n: 4, name: "PYTHON", type: "I/O", use: "Motor-fault backend, password model, face attendance, Math Lens." },
  { n: 5, name: "PYTORCH", type: "IN", use: "Drone detection — baseline CNN vs ResNet vs EfficientNet, with ablations." },
  { n: 6, name: "OPENCV", type: "IN", use: "Face Recognition Attendance: real-time detection with a GUI." },
  { n: 7, name: "FASTAPI", type: "I/O", use: "Adaptive RAG's backend and Project ESA's controller service." },
  { n: 8, name: "GND", type: "PWR", use: "Keeping it grounded: Snake, Paddle and Tic-Tac-Toe, where it started." },
];
const right: Pin[] = [
  { n: 16, name: "SHIP", type: "OUT", use: "Client sites for a coach, an engineering firm and a Pilates studio." },
  { n: 15, name: "CAMERA", type: "IN", use: "Nine cameras since 2011: a Nikon D3100, a Sony α7R III, a D7500 for tigers, and phones. See the darkroom." },
  { n: 14, name: "SUPABASE", type: "I/O", use: "Realtime chat in Unified App; visit analytics on the masterclass page." },
  { n: 13, name: "WEBGL", type: "OUT", use: "The Power Shift's sunrise horizon, Vigil's twin, and the shader at the bottom of this page." },
  { n: 12, name: "ESP32", type: "IN", use: "Project ESA: DHT22 + soil sensor + servos, posting every 5 minutes." },
  { n: 11, name: "ARDUINO", type: "IN", use: "Analog: a 0.1 Ω shunt into an LM358 and a Sallen-Key filter, then the ADC." },
  { n: 10, name: "DSP", type: "I/O", use: "FFTs, spectrograms and fault signatures in Vigil and Analog." },
  { n: 9, name: "RTOS", type: "I/O", use: "Vigil's simulated MCU: ADC → DMA → RTOS tasks → classifier → alarms." },
];

function CountUp({ to, pad = 2 }: { to: number; pad?: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  React.useEffect(() => {
    if (!inView || !ref.current) return;
    const c = animate(0, to, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (v) => ref.current && (ref.current.textContent = String(Math.round(v)).padStart(pad, "0")),
    });
    return () => c.stop();
  }, [inView, to, pad]);
  return <span ref={ref}>{"0".padStart(pad, "0")}</span>;
}

export function SpecSheet() {
  const [active, setActive] = React.useState<Pin>(left[1]);
  const live = projects.filter((p) => p.live).length;
  const client = projects.filter((p) => p.tracks.includes("Client")).length;
  const ai = projects.filter((p) => p.tracks.includes("AI / ML")).length;

  return (
    <section id="spec" className="relative px-4 py-28 sm:px-8 lg:px-12" data-cursor="signal">
      <div className="scope-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(60%_60%_at_50%_50%,#000,transparent)]" />
      <div className="relative mx-auto max-w-7xl">
        <SectionHead
          label="Datasheet · HB-01"
          title={<>General-purpose<br />engineer</>}
          aside={
            <>
              I study electronics at VIT Vellore and data science at IIT Madras, at the same time. Most of what I build sits
              where those meet: hardware simulated in the browser, models wired to real signals, and websites for people who
              need one by Friday.
            </>
          }
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_minmax(0,360px)] lg:items-center">
          {/* The chip */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 90, damping: 18 }}
            className="flex items-center justify-center"
            data-chaos
          >
            <Chip left={left} right={right} active={active} onSelect={setActive} />
          </motion.div>

          {/* Pin readout + characteristics */}
          <div className="flex flex-col gap-6">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--ink-2)]/80 p-5 backdrop-blur">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--haze)]">
                <span>Pin {active.n}</span>
                <span className="rounded border border-[var(--signal)]/40 px-1.5 py-0.5 text-[var(--signal)]">{active.type}</span>
              </div>
              <motion.div key={active.n} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <div className="mt-3 font-display text-4xl font-black uppercase text-[var(--signal)]">{active.name}</div>
                <p className="mt-2 text-[var(--paper)]/80">{active.use}</p>
              </motion.div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-[var(--haze)]">Hover or tab through the pins</p>
            </div>

            <table className="w-full font-mono text-sm">
              <caption className="mb-2 text-left font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--haze)]">
                Electrical characteristics
              </caption>
              <tbody>
                {[
                  ["Public repositories", 40, ""],
                  ["Sites live right now", live, ""],
                  ["Client projects", client, ""],
                  ["Projects with a model inside", ai, ""],
                  ["Degrees in parallel", 2, ""],
                ].map(([k, v]) => (
                  <tr key={k as string} className="border-b border-[var(--line)]">
                    <td className="py-2.5 text-[var(--paper)]/70">{k}</td>
                    <td className="py-2.5 text-right font-display text-2xl font-black text-[var(--paper)]">
                      <CountUp to={v as number} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
