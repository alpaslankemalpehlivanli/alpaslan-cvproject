import type { Metadata } from "next";
import { IBM_Plex_Mono, VT323 } from "next/font/google";
import { ControlRoom } from "@/components/control-room/control-room";

const vt = VT323({ variable: "--font-vt", subsets: ["latin", "latin-ext"], weight: "400" });
const plex = IBM_Plex_Mono({ variable: "--font-plex", subsets: ["latin", "latin-ext"], weight: ["400", "600"] });

export const metadata: Metadata = {
  description:
    "Game portfolio of Alpaslan Kemal Pehlivanlı as a wall of monitors: Demonologist, Trick or Admit, TUTSAK, MagTwin and Project Ilunia, plus experience at Clock Wizard Games and TigerOne Studios.",
};

export default function Home() {
  return (
    <div className={`${vt.variable} ${plex.variable}`}>
      <ControlRoom />
    </div>
  );
}
