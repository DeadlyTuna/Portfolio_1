"use client";

import { useIST } from "./use-ist";

/** The ticking IST time on its own, so only these few characters re-render each second. */
export function ISTClock() {
  return <>{useIST()}</>;
}
