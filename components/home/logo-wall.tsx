import Image from "next/image";
import type { CSSProperties } from "react";
import { LOGOS } from "@/lib/home/copia";
import h from "./home.module.css";

/** Members and partners: one line, five marks of the same weight, in colour when pointed at. */
export function LogoWall() {
  return (
    <section className={h.logos} aria-labelledby="logos-title">
      <div className={h.logosRow}>
        <h2 id="logos-title">Members and partners who work with the Foundation.</h2>
        <ul>
          {LOGOS.map((l) => (
            <li
              key={l.name}
              className="grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition duration-300"
              style={{ "--w": `${l.width}px`, "--file": `${Math.round(l.width / l.ink)}px` } as CSSProperties}
            >
              <Image src={l.src} alt={l.name} width={l.file[0]} height={l.file[1]} sizes="320px" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
