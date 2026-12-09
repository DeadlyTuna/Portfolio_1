"use client";

import * as React from "react";

// Whether the opening film has revealed the page. The hero waits on this so
// its entrance plays as the ripple uncovers it, not hidden behind the intro.
let revealed = false;
const listeners = new Set<() => void>();

export function markRevealed() {
  if (revealed) return;
  revealed = true;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Runs `cb` once the page is revealed (straight away if it already is). Returns an unsubscribe. */
export function whenRevealed(cb: () => void) {
  if (revealed) {
    cb();
    return () => {};
  }
  const l = () => {
    listeners.delete(l);
    cb();
  };
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useRevealed() {
  return React.useSyncExternalStore(subscribe, () => revealed, () => false);
}
