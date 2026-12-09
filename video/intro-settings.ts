// Shared by the render entry (video/root.tsx) and the site's intro player (components/site/intro-video.tsx).
// Change these, then run `npm run render:intro` to re-record the videos in public/intro/.

/** "Dot Field Drops" in the site's Arctic Teal colours, with the name as its headline. */
export const INTRO_PROPS = {
  headline: "HARSHVARDHAN",
  fontFamily: "Bebas Neue",
  background: "#091216",
  color: "#e8f1f2",
  primary: "#6fe1e8",
  secondary: "#14424b",
  seed: 12,
  spacing: 1.2,
  grain: true,
};

export const INTRO_FPS = 30;
export const INTRO_FRAMES = 180;
/** Half a second after the last drop lands and the name lifts: time to open the page. */
export const INTRO_REVEAL_FRAME = 128;

export const INTRO_LANDSCAPE = { width: 1920, height: 1080 } as const;
export const INTRO_PORTRAIT = { width: 1080, height: 1920 } as const;

/**
 * Where the last drop lands, in the video's own pixels (from the block's layout: the headline sits at
 * 39% of the height, 37% in portrait, and the drop lands 10-13 units under it; 1 unit = 1% of the
 * shorter side). The site opens the page from this point.
 */
export function introDropPoint(width: number, height: number) {
  const portrait = height > width;
  const unit = Math.min(width, height) / 100;
  const headlineY = height * (portrait ? 0.37 : 0.4);
  return { x: width / 2, y: Math.min(height * 0.8, headlineY + unit * (portrait ? 17 : 14)) };
}
