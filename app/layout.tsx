import { WavesShader } from "@/components/ui/waves-shader";
import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Fraunces, JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { Cursor } from "@/components/site/cursor";
import { PhosphorTrail } from "@/components/site/phosphor-trail";
import { CommandMenu } from "@/components/site/command-menu";
import { ChaosProvider } from "@/components/site/chaos";
import "./globals.css";

const display = Big_Shoulders({ subsets: ["latin"], variable: "--font-display-face", axes: ["opsz"] });
const body = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-face" });
const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif-face", style: ["italic", "normal"], axes: ["SOFT", "opsz"] });

const description =
  "ECE at VIT Vellore and Data Science at IIT Madras. I build simulated embedded systems, adaptive AI, client sites — and shoot photographs.";

export const metadata: Metadata = {
  title: "Harshvardhan Bhusari — engineer, developer, photographer",
  description,
  authors: [{ name: "Harshvardhan Bhusari", url: "https://github.com/DeadlyTuna" }],
  keywords: ["Harshvardhan Bhusari", "portfolio", "electronics engineer", "embedded systems", "Next.js", "photography", "VIT Vellore", "IIT Madras"],
  openGraph: {
    type: "website",
    title: "Harshvardhan Bhusari",
    description,
    siteName: "Harshvardhan Bhusari",
  },
  twitter: { card: "summary_large_image", title: "Harshvardhan Bhusari", description },
};

export const viewport: Viewport = { themeColor: "#0e1210" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${serif.variable} antialiased`}>
      <body className="min-h-full">
        <WavesShader className="pointer-events-none fixed inset-0 -z-10 h-screen w-screen" />
        {/* Tint over the shader so light text stays readable on its brightest bands. */}
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(180deg,rgba(9,14,11,0.7),rgba(9,14,11,0.5))]" />
        <ChaosProvider>
          <TooltipProvider>
            <SmoothScroll />
            {children}
            <PhosphorTrail />
            <Cursor />
            <CommandMenu />
            <div className="grain" aria-hidden />
            <Toaster position="bottom-center" />
          </TooltipProvider>
        </ChaosProvider>
      </body>
    </html>
  );
}
