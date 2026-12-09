"use client";

import * as React from "react";
import { toast } from "sonner";

type Chaos = { chaos: boolean; toggle: () => void };
const ChaosContext = React.createContext<Chaos>({ chaos: false, toggle: () => {} });
export const useChaos = () => React.useContext(ChaosContext);

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

/** The easter egg: Konami code, typing "chaos", or the command menu. */
export function ChaosProvider({ children }: { children: React.ReactNode }) {
  const [chaos, setChaos] = React.useState(false);

  const toggle = React.useCallback(() => {
    setChaos((c) => {
      const next = !c;
      document.documentElement.classList.toggle("chaos", next);
      toast(next ? "Chaos mode on. Everything is fine." : "Chaos mode off. Order restored.", {
        description: next ? "Press ↑↑↓↓←→←→BA again, or ⌘K → Chaos mode, to calm it down." : undefined,
      });
      return next;
    });
  }, []);

  React.useEffect(() => {
    let seq: string[] = [];
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, [contenteditable]")) return;
      seq = [...seq, e.key].slice(-KONAMI.length);
      if (seq.join() === KONAMI.join()) {
        seq = [];
        toggle();
      }
      typed = (typed + e.key.toLowerCase()).slice(-5);
      if (typed === "chaos") {
        typed = "";
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  return <ChaosContext.Provider value={{ chaos, toggle }}>{children}</ChaosContext.Provider>;
}
