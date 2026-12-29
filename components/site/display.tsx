import type { CSSProperties } from "react";
import s from "./editorial.module.css";

type Piece = { text: string; em: boolean };

/** "Advancing the *life sciences*." becomes words, each made of plain and emphasised pieces. */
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

/**
 * The h1 of a page. Its words rise into place once, as the page opens, in CSS,
 * so it does not wait for JavaScript. The words between asterisks are set in
 * upright teal: once per page, and never in the headlines below.
 */
export function Display({ text, className }: { text: string; className: string }) {
  const list = words(text);
  return (
    <h1 className={className}>
      {list.map((word, i) => (
        <span key={i}>
          <span className={s.word}>
            <span className={s.wordEnter} style={{ "--i": i } as CSSProperties}>
              {word.map((p, k) => (p.em ? <em key={k}>{p.text}</em> : <span key={k}>{p.text}</span>))}
            </span>
          </span>
          {i < list.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}
