"use client";

import { motion } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import { EASE, useHidden } from "@/components/home/reveal";
import s from "./editorial.module.css";

type Piece = { text: string; em: boolean };

/** "The *life sciences*, first" becomes words, each made of plain and emphasised pieces. */
function words(source: string): Piece[][] {
  const out: Piece[][] = [[]];
  let em = false;
  for (const ch of source) {
    if (ch === "*") {
      em = !em;
    } else if (ch === " ") {
      out.push([]);
    } else {
      const word = out[out.length - 1];
      const last = word[word.length - 1];
      if (last && last.em === em) last.text += ch;
      else word.push({ text: ch, em });
    }
  }
  return out.filter((w) => w.length);
}

const TAGS = { h1: motion.h1, h2: motion.h2, p: motion.p, blockquote: motion.blockquote };

/**
 * A serif headline whose words rise into place one after the other. The words
 * between asterisks are set in the emerald italic of the Foundation.
 *
 * With `entrance` it plays once as the page opens, in CSS, so it does not wait
 * for JavaScript. Otherwise it plays when it scrolls into view.
 */
export function Display({
  text,
  as = "h2",
  className = s.h2,
  entrance = false,
  style,
}: {
  text: string;
  as?: keyof typeof TAGS;
  className?: string;
  entrance?: boolean;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const hidden = useHidden(ref);
  const Tag = TAGS[as] as typeof motion.h2;
  const list = words(text);

  return (
    <Tag ref={ref} className={className} style={style} initial={false} animate={hidden ? "off" : "on"}>
      {list.map((word, i) => (
        <span key={i}>
          <span className={s.word}>
            <motion.span
              className={entrance ? `${s.wordInner} ${s.wordEnter}` : s.wordInner}
              style={{ "--i": i } as CSSProperties}
              variants={
                entrance
                  ? undefined
                  : {
                      off: { y: "115%", transition: { duration: 0 } },
                      on: { y: "0%", transition: { duration: 0.8, delay: Math.min(i, 14) * 0.045, ease: EASE } },
                    }
              }
            >
              {word.map((p, k) => (p.em ? <em key={k}>{p.text}</em> : <span key={k}>{p.text}</span>))}
            </motion.span>
          </span>
          {i < list.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
