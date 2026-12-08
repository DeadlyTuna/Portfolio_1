"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Section title: a mono label, a display headline revealed line by line, and an optional aside. */
export function SectionHead({
  label,
  title,
  aside,
  tone = "signal",
  className,
}: {
  label: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  tone?: "signal" | "safelight";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", className)}>
      <div>
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em]"
          style={{ color: tone === "signal" ? "var(--signal)" : "var(--safelight)" }}
        >
          <span className="h-px w-8" style={{ background: "currentColor" }} />
          {label}
        </motion.div>
        {/* The trigger sits on the h2: the clipped span itself never intersects the viewport. */}
        <motion.h2
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, margin: "-60px" }}
          className="overflow-hidden pb-[0.06em] font-display text-[clamp(2.8rem,7vw,6.5rem)] font-black uppercase leading-[0.85] tracking-[-0.01em]"
        >
          <motion.span
            className="block"
            variants={{ hidden: { y: "105%" }, shown: { y: "0%" } }}
            transition={{ type: "spring", stiffness: 90, damping: 18 }}
          >
            {title}
          </motion.span>
        </motion.h2>
      </div>
      {aside && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="max-w-sm text-[var(--paper)]/70"
        >
          {aside}
        </motion.div>
      )}
    </div>
  );
}
