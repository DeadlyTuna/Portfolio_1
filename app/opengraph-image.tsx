import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Harshvardhan Bhusari: electronics engineer, developer and photographer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Big Shoulders Black (SIL Open Font License), the site's display face, read at build time.
const fontData = readFile(join(process.cwd(), "assets/fonts/BigShoulders-Black.ttf"));

/** The card shown when the site link is shared: the name over the Arctic Teal background. */
export default async function Image() {
  const font = await fontData;
  const display = "Big Shoulders";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "#e8f1f2",
          background:
            "radial-gradient(90% 120% at 15% 0%, #1d6470 0%, rgba(20,66,75,0.6) 35%, transparent 70%), radial-gradient(70% 90% at 100% 100%, #14424b 0%, transparent 70%), #091216",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24, letterSpacing: 6, color: "#6fe1e8" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 32,
              border: "2px solid #6fe1e8",
              fontSize: 26,
              letterSpacing: 0,
              fontWeight: 700,
            }}
          >
            HB
          </div>
          SIGNAL &amp; EXPOSURE
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: display, fontSize: 168, fontWeight: 900, lineHeight: 0.86 }}>HARSHVARDHAN</div>
          <div style={{ fontFamily: display, fontSize: 168, fontWeight: 900, lineHeight: 0.86, color: "#6fe1e8" }}>BHUSARI</div>
          <div style={{ marginTop: 28, fontSize: 34, color: "rgba(232,241,242,0.8)" }}>
            Electronics engineer who writes software, and a photographer.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 3, color: "#93a7ac" }}>
          <span>B.TECH ECE · VIT VELLORE</span>
          <span>DEVELOPER · PHOTOGRAPHER</span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Big Shoulders", data: font, weight: 900, style: "normal" }] },
  );
}
