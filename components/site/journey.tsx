import Image from "next/image";
import type { Photo } from "./parts";
import { Rise } from "./rise";
import i from "./inner.module.css";
import j from "./journey.module.css";

/** Four steps, each taller than the one before. The last one stands on a photograph. */
export function Journey({ steps, photo, focus }: { steps: readonly { title: string; text: string }[]; photo: Photo; focus?: string }) {
  return (
    <Rise as="ol" className={j.journey}>
      {steps.map((x, k) => (
        <li key={x.title} className={j.step}>
          {k === steps.length - 1 && (
            <div className={j.photo}>
              <Image src={photo.src} alt="" fill sizes="(max-width: 960px) 100vw, 320px" style={{ objectPosition: focus }} />
            </div>
          )}
          <b aria-hidden="true">{k + 1}</b>
          <div>
            <h3 className={i.big}>{x.title}</h3>
            <p>{x.text}</p>
          </div>
        </li>
      ))}
    </Rise>
  );
}
