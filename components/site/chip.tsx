"use client";

import * as React from "react";
import { motion } from "framer-motion";

export type Pin = { n: number; name: string; type: "IN" | "OUT" | "I/O" | "PWR"; use: string };

// Geometry, in SVG units. One drawing keeps legs, body and labels aligned at any size.
const W = 600;
const H = 400;
const BODY = { x: 220, y: 30, w: 160, h: 340 };
const PITCH = 40;
const FIRST = BODY.y + 30; // centre of pin 1 / 16
const LEG = 22;
const TRACE = 60;
const DIE = { x: 262, y: 120, w: 76, h: 160 };

/**
 * A DIP-16 in one SVG: legs on the body, bond wires to the die, and the active
 * pin's trace pulsing with signal. Pins are focusable buttons.
 */
export function Chip({ left, right, active, onSelect }: { left: Pin[]; right: Pin[]; active: Pin; onSelect: (p: Pin) => void }) {
  const row = (i: number) => FIRST + i * PITCH;

  const PinG = ({ pin, i, side }: { pin: Pin; i: number; side: "l" | "r" }) => {
    const on = active.n === pin.n;
    const y = row(i);
    const bodyEdge = side === "l" ? BODY.x : BODY.x + BODY.w;
    const legX = side === "l" ? bodyEdge - LEG : bodyEdge;
    const traceEnd = side === "l" ? legX : legX + LEG;
    const traceStart = side === "l" ? traceEnd - TRACE : traceEnd + TRACE;
    const labelX = side === "l" ? traceStart - 10 : traceStart + 10;
    const padX = side === "l" ? bodyEdge + 14 : bodyEdge - 14;
    const dieX = side === "l" ? DIE.x : DIE.x + DIE.w;
    const dieY = DIE.y + 10 + i * ((DIE.h - 20) / 7);
    const color = on ? "var(--signal)" : "rgba(241,237,229,0.35)";

    return (
      <g
        role="button"
        tabIndex={0}
        aria-pressed={on}
        aria-label={`Pin ${pin.n}, ${pin.name}`}
        onMouseEnter={() => onSelect(pin)}
        onFocus={() => onSelect(pin)}
        onClick={() => onSelect(pin)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(pin)}
        className="cursor-pointer outline-none [&:focus-visible_.hit]:stroke-[var(--signal)]"
      >
        <rect
          className="hit"
          x={side === "l" ? 0 : bodyEdge}
          y={y - PITCH / 2 + 2}
          width={side === "l" ? bodyEdge : W - bodyEdge}
          height={PITCH - 4}
          rx={6}
          fill="transparent"
          stroke="transparent"
        />
        {/* trace on the board */}
        <line x1={traceStart} y1={y} x2={traceEnd} y2={y} stroke={on ? "var(--signal)" : "rgba(241,237,229,0.14)"} strokeWidth={on ? 2 : 1.5} />
        <circle cx={traceStart} cy={y} r={3.5} fill={on ? "var(--signal)" : "var(--ink)"} stroke={color} strokeWidth={1.5} />
        {on && (
          <motion.circle
            r={3}
            cy={y}
            fill="#0e1210"
            initial={{ cx: traceStart }}
            animate={{ cx: [traceStart, padX, padX] }}
            transition={{ duration: 1.2, times: [0, 0.8, 1], repeat: Infinity, ease: "easeIn" }}
            style={{ filter: "drop-shadow(0 0 4px var(--signal))" }}
          />
        )}
        {/* the leg itself: tinned metal */}
        <rect x={legX} y={y - 6} width={LEG} height={12} rx={1.5} fill={on ? "var(--signal)" : "url(#tin)"} />
        {/* bond wire from the pad to the die */}
        <path
          d={`M ${padX} ${y} C ${(padX + dieX) / 2} ${y}, ${(padX + dieX) / 2} ${dieY}, ${dieX} ${dieY}`}
          fill="none"
          stroke={on ? "var(--signal)" : "rgba(95,227,161,0.2)"}
          strokeWidth={on ? 1.4 : 0.8}
        />
        <text
          x={side === "l" ? bodyEdge + 6 : bodyEdge - 6}
          y={y + 3.5}
          textAnchor={side === "l" ? "start" : "end"}
          className="font-mono"
          fontSize={10}
          fill={on ? "var(--signal)" : "rgba(157,164,151,0.9)"}
        >
          {pin.n}
        </text>
        <text
          x={labelX}
          y={y + 4.5}
          textAnchor={side === "l" ? "end" : "start"}
          className="font-mono uppercase"
          fontSize={13}
          letterSpacing={1}
          fill={on ? "var(--signal)" : "rgba(241,237,229,0.6)"}
        >
          {pin.name}
        </text>
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[640px]" role="group" aria-label="HB-01 pinout">
      <defs>
        <linearGradient id="tin" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ece9e2" />
          <stop offset="0.5" stopColor="#a9a69e" />
          <stop offset="1" stopColor="#605e58" />
        </linearGradient>
        <linearGradient id="epoxy" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#2e3631" />
          <stop offset="1" stopColor="#121614" />
        </linearGradient>
        <pattern id="die" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3h6M3 0v6" stroke="rgba(63,214,154,0.14)" strokeWidth="0.6" />
        </pattern>
      </defs>

      {/* shadow on the board */}
      <rect x={BODY.x + 8} y={BODY.y + 14} width={BODY.w} height={BODY.h} rx={10} fill="#000" opacity={0.45} filter="blur(6px)" />

      {left.map((p, i) => (
        <PinG key={p.n} pin={p} i={i} side="l" />
      ))}
      {right.map((p, i) => (
        <PinG key={p.n} pin={p} i={i} side="r" />
      ))}

      {/* package body, drawn over the leg roots */}
      <g pointerEvents="none">
        <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={8} fill="url(#epoxy)" stroke="rgba(241,237,229,0.16)" />
        <rect x={BODY.x + 3} y={BODY.y + 3} width={BODY.w - 6} height={BODY.h - 6} rx={6} fill="none" stroke="rgba(255,255,255,0.05)" />
        <path d={`M ${BODY.x + BODY.w / 2 - 14} ${BODY.y} a 14 14 0 0 0 28 0`} fill="var(--ink)" stroke="rgba(241,237,229,0.14)" />
        <circle cx={BODY.x + 22} cy={BODY.y + 22} r={5} fill="rgba(238,237,230,0.14)" />
        {/* die window */}
        <rect x={DIE.x} y={DIE.y} width={DIE.w} height={DIE.h} rx={3} fill="#121311" stroke="rgba(63,214,154,0.4)" />
        <rect x={DIE.x} y={DIE.y} width={DIE.w} height={DIE.h} rx={3} fill="url(#die)" />
        <text x={W / 2} y={BODY.y + 66} textAnchor="middle" className="font-display" fontWeight={900} fontSize={30} fill="#eeede6">
          HB-01
        </text>
        <text x={W / 2} y={BODY.y + 84} textAnchor="middle" className="font-mono" fontSize={9} letterSpacing={2.5} fill="#9a998f">
          VIT · IITM
        </text>
        <text x={W / 2} y={BODY.y + BODY.h - 22} textAnchor="middle" className="font-mono" fontSize={9} letterSpacing={1.5} fill="rgba(154,153,143,0.8)">
          2025 — PRESENT
        </text>
      </g>
    </svg>
  );
}
