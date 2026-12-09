// Re-records the intro videos in public/intro/ from the Remotion composition (video/root.tsx).
// Renders a near-lossless master, then encodes it for the web: full HD, x264 tuned for the grain,
// CRF 26, moov atom first. Run with `npm run render:intro`.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tmp = mkdtempSync(join(tmpdir(), "intro-"));
const run = (...args) => execFileSync("npx", ["remotion", ...args], { stdio: "inherit", shell: true });
try {
  for (const [id, out] of [["IntroLandscape", "landscape"], ["IntroPortrait", "portrait"]]) {
    const master = join(tmp, `${out}.mp4`);
    run("render", "video/root.tsx", id, master, "--codec=h264", "--crf=12", "--pixel-format=yuv420p");
    run("ffmpeg", "-y", "-loglevel", "error", "-i", master, "-c:v", "libx264", "-preset", "slow", "-tune", "grain",
      "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", `public/intro/${out}.mp4`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
