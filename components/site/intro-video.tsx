"use client";

import * as React from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Component as DotFieldDrops } from "@/video/dot-field-drops/dot-field-drops";
import { defaults } from "@/video/dot-field-drops/dot-field-drops.schema";

/** "Dot Field Drops" from 21st.dev, in the site's Forest colours, with the name as its headline. */
const PROPS = {
  ...defaults,
  headline: "HARSHVARDHAN",
  fontFamily: "Bebas Neue",
  background: "#0e1210",
  color: "#f1ede5",
  primary: "#5fe3a1",
  secondary: "#1e4a37",
  seed: 12,
  spacing: 1,
  grain: true,
};

const FPS = 30;
const DURATION = 180;
/** A beat after the last drop lands and the name lifts: time to open the page. */
export const REVEAL_FRAME = 136;

/**
 * Plays the clip full screen at the viewport's own aspect (the block lays itself out for
 * 16:9, 1:1 and 9:16) and reports when to reveal the page and when the clip has ended.
 */
export default function IntroVideo({ onReveal, onEnd }: { onReveal: () => void; onEnd: () => void }) {
  const ref = React.useRef<PlayerRef>(null);
  const cb = React.useRef({ onReveal, onEnd });
  React.useEffect(() => {
    cb.current = { onReveal, onEnd };
  });
  // Loaded with ssr: false, so the window is there on first render.
  const [size] = React.useState(() => ({ w: Math.round(window.innerWidth), h: Math.round(window.innerHeight) }));

  React.useEffect(() => {
    const p = ref.current;
    if (!p) return;
    let revealed = false;
    const onFrame = (e: { detail: { frame: number } }) => {
      if (!revealed && e.detail.frame >= REVEAL_FRAME) {
        revealed = true;
        cb.current.onReveal();
      }
    };
    const ended = () => cb.current.onEnd();
    p.addEventListener("frameupdate", onFrame);
    p.addEventListener("ended", ended);
    return () => {
      p.removeEventListener("frameupdate", onFrame);
      p.removeEventListener("ended", ended);
    };
  }, []);

  return (
    <Player
      ref={ref}
      component={DotFieldDrops}
      inputProps={PROPS}
      durationInFrames={DURATION}
      fps={FPS}
      compositionWidth={size.w}
      compositionHeight={size.h}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      autoPlay
      controls={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}
