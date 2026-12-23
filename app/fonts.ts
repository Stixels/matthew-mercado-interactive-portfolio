import {
  Bagel_Fat_One,
  Bricolage_Grotesque,
  Caveat,
  IBM_Plex_Mono,
  Rethink_Sans,
} from "next/font/google";
import type { RoomFonts } from "@/lib/room/types";

export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-rajdhani",
});

export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
});

export const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-hand",
});

// Wicket's own typefaces. They're only drawn on the kiosk in the room, so
// they load with the 3D scene and never hold up the page.
const bagel = Bagel_Fat_One({
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

const rethink = Rethink_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  preload: false,
});

export const roomFonts: RoomFonts = {
  display: bricolage.style.fontFamily,
  hand: caveat.style.fontFamily,
  mono: ibmPlexMono.style.fontFamily,
  kioskSign: bagel.style.fontFamily,
  kioskText: rethink.style.fontFamily,
};
