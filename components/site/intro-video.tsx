"use client";

import * as React from "react";
import { INTRO_FPS, INTRO_REVEAL_FRAME, introDropPoint } from "@/video/intro-settings";

export type Point = { x: number; y: number };

type Props = {
  /** Start playback (the loader hands over). Until then the video sits, hidden, on its first frame. */
  playing: boolean;
  /** How much of the clip has downloaded, 0 to 1. */
  onProgress: (share: number) => void;
  /** The whole clip is in memory and its first frame is decoded: it will play without a hitch. */
  onReady: () => void;
  /** Time to open the page, from this point on screen (where the last drop lands). */
  onReveal: (from?: Point) => void;
  /** The video ended, stalled or failed: open the page if that hasn't started. */
  onEnd: (from?: Point) => void;
};

const REVEAL_AT = INTRO_REVEAL_FRAME / INTRO_FPS;
const PORTRAIT = "/intro/portrait.mp4";
const LANDSCAPE = "/intro/landscape.mp4";

/**
 * The intro, pre-recorded from the Remotion composition in video/ (`npm run render:intro`).
 * While the loader runs, the whole file downloads (with real progress) and its first frame decodes;
 * only then is it ready, so playback never waits on the network. The browser decodes video in
 * hardware, so playing it costs almost nothing and the loader's own animation stays smooth.
 */
export default function IntroVideo({ playing, onProgress, onReady, onReveal, onEnd }: Props) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const cb = React.useRef({ onProgress, onReady, onReveal, onEnd });
  React.useEffect(() => {
    cb.current = { onProgress, onReady, onReveal, onEnd };
  });
  const finished = React.useRef(false);

  // Where the drop lands, on screen: the video's own point, through object-fit: cover.
  const dropOnScreen = React.useCallback((): Point | undefined => {
    const v = ref.current;
    if (!v || !v.videoWidth) return undefined;
    const r = v.getBoundingClientRect();
    const scale = Math.max(r.width / v.videoWidth, r.height / v.videoHeight);
    const p = introDropPoint(v.videoWidth, v.videoHeight);
    return {
      x: r.left + (r.width - v.videoWidth * scale) / 2 + p.x * scale,
      y: r.top + (r.height - v.videoHeight * scale) / 2 + p.y * scale,
    };
  }, []);

  // Download the whole clip, hand it to the video element, and say ready once it can play through.
  React.useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const src = window.matchMedia("(max-aspect-ratio: 5/6)").matches ? PORTRAIT : LANDSCAPE;
    const abort = new AbortController();
    let url = "";
    let told = false;

    const ready = () => {
      if (told || v.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA) return;
      told = true;
      cb.current.onProgress(1);
      cb.current.onReady();
    };
    const failed = () => {
      if (abort.signal.aborted) return;
      finished.current = true;
      cb.current.onEnd();
    };
    v.addEventListener("canplaythrough", ready);
    v.addEventListener("loadeddata", ready);
    v.addEventListener("error", failed);

    const load = async () => {
      try {
        const res = await fetch(src, { signal: abort.signal });
        if (!res.ok || !res.body) throw new Error(String(res.status));
        const total = Number(res.headers.get("content-length")) || 0;
        const reader = res.body.getReader();
        const parts: BlobPart[] = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          parts.push(value);
          got += value.byteLength;
          if (total) cb.current.onProgress(Math.min(0.98, got / total));
        }
        url = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
        v.src = url;
      } catch {
        if (abort.signal.aborted) return;
        // Couldn't fetch it whole (old browser, odd proxy): let the element stream it instead.
        v.src = src;
      }
      v.load();
    };
    void load();

    return () => {
      abort.abort();
      v.removeEventListener("canplaythrough", ready);
      v.removeEventListener("loadeddata", ready);
      v.removeEventListener("error", failed);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // Play, watch for the reveal moment, and end early only on a real stall (no progress for 4 s).
  React.useEffect(() => {
    const v = ref.current;
    if (!v || !playing) return;
    let revealed = false;
    let raf = 0;
    const end = () => {
      if (finished.current) return;
      finished.current = true;
      cb.current.onEnd(dropOnScreen());
    };
    const watch = () => {
      if (!revealed && v.currentTime >= REVEAL_AT) {
        revealed = true;
        cb.current.onReveal(dropOnScreen());
        return;
      }
      raf = requestAnimationFrame(watch);
    };
    v.play().then(() => (raf = requestAnimationFrame(watch)), end);
    v.addEventListener("ended", end);

    let lastTime = -1;
    let lastMoved = performance.now();
    const id = window.setInterval(() => {
      if (finished.current) return;
      if (document.hidden || v.currentTime !== lastTime) {
        lastTime = v.currentTime;
        lastMoved = performance.now();
        return;
      }
      if (performance.now() - lastMoved > 4000) end();
    }, 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
      v.removeEventListener("ended", end);
    };
  }, [playing, dropOnScreen]);

  return (
    <video
      ref={ref}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden
      tabIndex={-1}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
