// Self-hosted web fonts (downloaded at build time by next/font), so pages
// don't wait on a render-blocking stylesheet from fonts.googleapis.com.
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  display: "swap",
  variable: "--font-space-grotesk",
});

export const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const fontVariables = `${spaceGrotesk.variable} ${jetBrainsMono.variable}`;
