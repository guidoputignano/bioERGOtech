"use client";

import { useEffect, useRef } from "react";
import { useStill } from "@/lib/motion-pref";

/*
 * The double helix that turns between the text of the hero and the photograph.
 * On a small screen it lies flat in a strip of its own. It is drawn to the proportions
 * of B-DNA: 10.5 base pairs per turn, a wide and a narrow groove, two hydrogen
 * bonds between A and T and three between G and C. The sequence is not random:
 * it spells "bioERGOtech", two bits of ASCII per base.
 */

const PAIRS_PER_TURN = 10.5;
const GROOVE = 2.25; // radians between the two strands: this is what makes one groove wider
const SPIN = 0.16; // radians per second
const TEAL = "#2EC4B6";
const SLATE = "#1A2332";
const REACH = 130; // how far from the cursor the particles move away, in px

const SEQUENCE = Array.from("bioERGOtech").flatMap((c) => {
  const code = c.charCodeAt(0);
  return [6, 4, 2, 0].map((shift) => "ACGT"[(code >> shift) & 3]);
});

/** A repeatable random number, so the drawing is the same at every visit. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

export function HelixField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const still = useStill();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let photo = 0; // where the photograph starts, from the grid of the hero
    let strip = false; // on a small screen the canvas is a strip between text and photograph
    let frame = 0;
    let last = 0;
    let clock = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const dot = (x: number, y: number, r: number, alpha: number, colour: string) => {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const d = Math.hypot(dx, dy);
      if (d < REACH && d > 0.01) {
        const push = (1 - d / REACH) ** 2 * 26;
        x += (dx / d) * push;
        y += (dy / d) * push;
      }
      // Nothing is drawn where the text is.
      const open = strip ? 1 : Math.min(1, Math.max(0, (x - photo + 168) / 36));
      if (!open) return;
      ctx.globalAlpha = Math.min(1, alpha * open);
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(x, y, strip ? r * 0.7 : r, 0, 6.2832);
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const strength = 0.9;

      // Loose molecules, very faint.
      const loose = strip ? 12 : 46;
      for (let i = 0; i < loose; i++) {
        const x = (noise(i) * w + clock * (3 + noise(i + 90) * 5)) % w;
        const y = noise(i + 40) * h + Math.sin(clock * 0.22 + i) * 14;
        dot(x, y, 0.8 + noise(i + 7) * 1.5, 0.05 + noise(i + 3) * 0.13, i % 3 ? SLATE : TEAL);
      }

      // The axis stands in the space between the text and the photograph, with a
      // slight lean. In the strip of a small screen it runs from edge to edge.
      const ax = strip ? -30 : photo - 92;
      const ay = strip ? h * 0.5 : h * 1.12;
      const bx = strip ? w + 30 : photo - 34;
      const by = strip ? h * 0.5 : -h * 0.14;
      const length = Math.hypot(bx - ax, by - ay);
      const ux = (bx - ax) / length;
      const uy = (by - ay) / length;
      const radius = strip ? h * 0.34 : Math.min(66, w * 0.048);
      const count = SEQUENCE.length;

      const at = (i: number, strand: 0 | 1) => {
        const turn = (i / PAIRS_PER_TURN) * 6.2832 + clock * SPIN + strand * GROOVE;
        const along = (i / (count - 1)) * length;
        const across = Math.sin(turn) * radius;
        const depth = Math.cos(turn);
        // The strands lean with the turn, as they do when seen slightly from above.
        const lean = depth * radius * 0.16;
        return { x: ax + ux * (along + lean) - uy * across, y: ay + uy * (along + lean) + ux * across, depth };
      };

      // The two backbones, as strings of particles.
      for (let i = 0; i < count - 1; i += 0.125) {
        for (const strand of [0, 1] as const) {
          const p = at(i, strand);
          const near = (p.depth + 1) / 2;
          const k = i * 16 + strand;
          dot(p.x + (noise(k) - 0.5) * 8, p.y + (noise(k + 500) - 0.5) * 8, 0.7 + near * 1.3 + noise(k + 900) * 0.7, (0.14 + near * 0.5) * strength, TEAL);
        }
      }

      // The base pairs: two half rungs and their hydrogen bonds.
      SEQUENCE.forEach((base, i) => {
        const a = at(i, 0);
        const b = at(i, 1);
        const near = ((a.depth + b.depth) / 2 + 1) / 2;
        const alpha = (0.16 + near * 0.36) * strength;
        const strong = base === "G" || base === "C";
        for (const t of [0.12, 0.22, 0.32, 0.68, 0.78, 0.88]) {
          dot(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1 + near * 0.8, alpha, SLATE);
        }
        for (const t of strong ? [0.44, 0.5, 0.56] : [0.47, 0.53]) {
          dot(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 0.8, alpha * 1.3, TEAL);
        }
      });
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      clock += dt;
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const run = () => {
      if (frame || still || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      w = box.width;
      h = box.height;
      strip = window.innerWidth < 961;
      const wide = Math.min(1328, w) - 48;
      photo = (w + wide) / 2 - ((wide - 64) * 11) / 24;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      // Coming back from outside, the field starts from the cursor, not from afar.
      if (pointer.tx < -999) {
        pointer.x = x;
        pointer.y = y;
      }
      pointer.tx = x;
      pointer.ty = y;
    };
    const leave = () => {
      pointer.x = pointer.y = pointer.tx = pointer.ty = -9999;
    };
    const visibility = () => (document.hidden ? stop() : run());

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) run();
      else stop();
    });
    sight.observe(canvas);
    const area = canvas.closest("header");
    area?.addEventListener("pointermove", move);
    area?.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);
    resize();
    run();

    return () => {
      stop();
      sizes.disconnect();
      sight.disconnect();
      area?.removeEventListener("pointermove", move);
      area?.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [still]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
