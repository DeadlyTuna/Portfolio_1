"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { projects, shipLog } from "@/lib/data";
import { SectionHead } from "./section-head";

const LANG: Record<string, string> = {
  TypeScript: "var(--signal)",
  Python: "var(--safelight)",
  JavaScript: "#d9d3c6",
  HTML: "#a0607a",
  "": "var(--ink-3)",
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Month buckets from the first repo to the last.
function buckets() {
  const first = shipLog[0].started.slice(0, 7);
  const last = shipLog[shipLog.length - 1].started.slice(0, 7);
  const out: { key: string; label: string; year: string; repos: typeof shipLog }[] = [];
  let [y, m] = first.split("-").map(Number);
  for (;;) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    out.push({ key, label: MONTHS[m - 1], year: String(y), repos: shipLog.filter((r) => r.started.startsWith(key)) });
    if (key === last) break;
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
}

const byRepo = new Map(projects.map((p) => [p.repo.split("/").pop()!.toLowerCase(), p]));

/** A commit-graph of when each repo started: one block per repo, one column per month. */
export function ShipLog() {
  const months = React.useMemo(() => buckets(), []);
  const [hover, setHover] = React.useState(shipLog[shipLog.length - 1]);
  const busiest = months.reduce((a, b) => (b.repos.length > a.repos.length ? b : a));
  const langs = Object.entries(
    shipLog.reduce<Record<string, number>>((acc, r) => ((acc[r.lang || "Other"] = (acc[r.lang || "Other"] ?? 0) + 1), acc), {}),
  ).sort((a, b) => b[1] - a[1]);
  const proj = byRepo.get(hover.repo.toLowerCase());
  const d = new Date(hover.started + "T00:00:00Z");

  return (
    <section id="log" className="relative px-4 py-28 sm:px-8 lg:px-12" data-cursor="signal">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          label={`Ship log · ${shipLog.length} repos`}
          title="One block per start"
          aside="Every public repo, placed in the month it began. Hover or tap a block to read it."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="overflow-x-auto pb-2" data-lenis-prevent>
            <div className="flex min-w-[640px] items-end gap-2" style={{ height: 260 }} role="list" aria-label="Repositories by month started">
              {months.map((mo, mi) => (
                <div key={mo.key} className="flex h-full flex-1 flex-col justify-end" role="listitem" aria-label={`${mo.label} ${mo.year}: ${mo.repos.length} repos`}>
                  <div className="flex flex-col-reverse gap-1">
                    {mo.repos.map((r, k) => (
                      <motion.button
                        key={r.repo}
                        type="button"
                        initial={{ opacity: 0, y: -40, scale: 0.6 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 260, damping: 18, delay: mi * 0.05 + k * 0.06 }}
                        onPointerEnter={() => setHover(r)}
                        onFocus={() => setHover(r)}
                        aria-label={`${r.repo}, ${r.lang || "no language"}`}
                        className="h-5 w-full rounded-[3px] outline-none transition-[filter,transform] hover:scale-x-110 hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--paper)]"
                        style={{
                          background: LANG[r.lang] ?? LANG[""],
                          boxShadow: hover.repo === r.repo ? "0 0 0 2px var(--paper)" : undefined,
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 border-t border-[var(--line)] pt-2 text-center font-mono text-[10px] uppercase tracking-widest text-[var(--haze)]">
                    {mo.label}
                    {(mo.label === "Jan" || mi === 0) && <div className="text-[var(--paper)]">{mo.year.slice(2)}&apos;</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <motion.div key={hover.repo} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-[var(--line)] bg-[var(--ink-2)] p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--haze)]">
                Started {d.getUTCDate()} {MONTHS[d.getUTCMonth()]} {d.getUTCFullYear()}
              </div>
              <div className="mt-2 break-words font-display text-3xl font-black uppercase leading-none">{proj?.name ?? hover.repo.replace(/^-|-$/g, "").replace(/_/g, " ")}</div>
              {proj && <p className="mt-2 text-sm text-[var(--paper)]/75">{proj.tagline}</p>}
              <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-[var(--haze)]">
                <span className="size-2.5 rounded-sm" style={{ background: LANG[hover.lang] ?? LANG[""] }} />
                {hover.lang || "No language detected"}
              </div>
            </motion.div>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--line)] font-mono text-[11px]">
              <div className="bg-[var(--ink-2)] p-3">
                <dt className="uppercase tracking-widest text-[var(--haze)]">Busiest</dt>
                <dd className="mt-1 text-[var(--paper)]">
                  {busiest.label} {busiest.year} · {busiest.repos.length}
                </dd>
              </div>
              <div className="bg-[var(--ink-2)] p-3">
                <dt className="uppercase tracking-widest text-[var(--haze)]">Span</dt>
                <dd className="mt-1 text-[var(--paper)]">{months.length} months</dd>
              </div>
              {langs.slice(0, 4).map(([l, c]) => (
                <div key={l} className="flex items-center gap-2 bg-[var(--ink-2)] p-3 text-[var(--paper)]">
                  <span className="size-2.5 rounded-sm" style={{ background: LANG[l === "Other" ? "" : l] ?? LANG[""] }} />
                  {l} · {c}
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
