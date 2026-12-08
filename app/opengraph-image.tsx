import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Harshvardhan Bhusari: electronics engineer, developer and photographer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Big Shoulders Black (SIL Open Font License), the site's display face, read at build time.
const fontData = readFile(join(process.cwd(), "assets/fonts/BigShoulders-Black.ttf"));

/** The card shown when the site link is shared: the name over the Forest background. */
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
          color: "#f1ede5",
          background:
            "radial-gradient(90% 120% at 15% 0%, #2c6b4f 0%, rgba(30,74,55,0.6) 35%, transparent 70%), radial-gradient(70% 90% at 100% 100%, #1e4a37 0%, transparent 70%), #0e1210",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24, letterSpacing: 6, color: "#5fe3a1" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 32,
              border: "2px solid #5fe3a1",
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
          <div style={{ fontFamily: display, fontSize: 168, fontWeight: 900, lineHeight: 0.86, color: "#5fe3a1" }}>BHUSARI</div>
          <div style={{ marginTop: 28, fontSize: 34, color: "rgba(241,237,229,0.8)" }}>
            Electronics engineer who writes software, and a photographer.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 3, color: "#9da497" }}>
          <span>B.TECH ECE · VIT VELLORE</span>
          <span>BS DATA SCIENCE · IIT MADRAS</span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Big Shoulders", data: font, weight: 900, style: "normal" }] },
  );
}
