"use client";

import * as React from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Component as DotFieldDrops } from "@/video/dot-field-drops/dot-field-drops";
import { defaults } from "@/video/dot-field-drops/dot-field-drops.schema";

/** "Dot Field Drops" from 21st.dev, in the site's Arctic Teal colours, with the name as its headline. */
const PROPS = {
  ...defaults,
  headline: "HARSHVARDHAN",
  fontFamily: "Bebas Neue",
  background: "#091216",
  color: "#e8f1f2",
  primary: "#6fe1e8",
  secondary: "#14424b",
  seed: 12,
  spacing: 1,
  grain: true,
};

const FPS = 30;
const DURATION = 180;
/** Half a second after the last drop lands and the name lifts: time to open the page. */
export const REVEAL_FRAME = 128;

type Props = {
  /** Start playback (the loader hands over). Until then the clip sits on its first frame. */
  playing: boolean;
  /** The clip and its headline font are loaded. */
  onReady: () => void;
  onReveal: () => void;
  onEnd: () => void;
};

/**
 * Plays the clip full screen at the viewport's own aspect (the block lays itself out for
 * 16:9, 1:1 and 9:16) and reports when it's ready, when to reveal the page and when it has ended.
 */
export default function IntroVideo({ playing, onReady, onReveal, onEnd }: Props) {
  const ref = React.useRef<PlayerRef>(null);
  const cb = React.useRef({ onReady, onReveal, onEnd });
  React.useEffect(() => {
    cb.current = { onReady, onReveal, onEnd };
  });

  // Ready once the headline face has arrived, so the name never pops in a fallback font.
  React.useEffect(() => {
    let live = true;
    const fontIn = document.fonts.load(`600 64px "${PROPS.fontFamily}"`).catch(() => []);
    const cap = new Promise((r) => setTimeout(r, 2500));
    void Promise.race([fontIn, cap]).then(() => live && cb.current.onReady());
    return () => {
      live = false;
    };
  }, []);

  // Play when the loader hands over. A watchdog ends the clip early only if it really stalls
  // (no new frame for 4 s, or the player errors), never just because it's running slowly.
  const lastFrameAt = React.useRef(0);
  const finished = React.useRef(false);
  React.useEffect(() => {
    if (!playing) return;
    const p = ref.current;
    p?.play();
    lastFrameAt.current = performance.now();
    const onError = () => {
      finished.current = true;
      cb.current.onEnd();
    };
    p?.addEventListener("error", onError);
    const id = window.setInterval(() => {
      if (finished.current) return;
      if (document.hidden) {
        lastFrameAt.current = performance.now();
        return;
      }
      if (p && !p.isPlaying()) p.play();
      if (performance.now() - lastFrameAt.current > 4000) {
        finished.current = true;
        cb.current.onEnd();
      }
    }, 1000);
    return () => {
      window.clearInterval(id);
      p?.removeEventListener("error", onError);
    };
  }, [playing]);
  // Loaded with ssr: false, so the window is there on first render.
  const [size] = React.useState(() => ({ w: Math.round(window.innerWidth), h: Math.round(window.innerHeight) }));

  React.useEffect(() => {
    const p = ref.current;
    if (!p) return;
    let revealed = false;
    const onFrame = (e: { detail: { frame: number } }) => {
      lastFrameAt.current = performance.now();
      if (!revealed && e.detail.frame >= REVEAL_FRAME) {
        revealed = true;
        cb.current.onReveal();
      }
    };
    const ended = () => {
      finished.current = true;
      cb.current.onEnd();
    };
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
      controls={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}
