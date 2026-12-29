"use client";

import { useEffect, useRef } from "react";
import { CLOSING_RIBBON_PHOTOS, HERO_RIBBON_PHOTOS, type RibbonPhoto } from "./home-data";

type CubicSegment = [number, number, number, number, number, number, number, number];

type SampledPoint = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  s: number;
};

type CachedBitmap = {
  color: HTMLImageElement;
  teal: HTMLCanvasElement;
};

type PhotoRibbonProps = {
  variant?: "hero" | "closing";
  className?: string;
};

function cubicPoint(seg: CubicSegment, u: number): [number, number] {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = seg;
  const inv = 1 - u;
  const b0 = inv * inv * inv;
  const b1 = 3 * inv * inv * u;
  const b2 = 3 * inv * u * u;
  const b3 = u * u * u;
  return [b0 * x0 + b1 * x1 + b2 * x2 + b3 * x3, b0 * y0 + b1 * y1 + b2 * y2 + b3 * y3];
}

function buildLookup(segments: CubicSegment[], samplesPerSeg = 64): { pts: SampledPoint[]; totalLen: number } {
  const raw: { x: number; y: number }[] = [];
  for (let si = 0; si < segments.length; si++) {
    const start = si === 0 ? 0 : 1;
    for (let k = start; k <= samplesPerSeg; k++) {
      const [x, y] = cubicPoint(segments[si], k / samplesPerSeg);
      raw.push({ x, y });
    }
  }

  const pts: SampledPoint[] = [];
  let acc = 0;
  for (let i = 0; i < raw.length; i++) {
    if (i > 0) {
      acc += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
    }
    const prev = raw[Math.max(0, i - 1)];
    const next = raw[Math.min(raw.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    pts.push({ x: raw[i].x, y: raw[i].y, tx: dx / len, ty: dy / len, s: acc });
  }
  return { pts, totalLen: acc || 1 };
}

function sampleArc(lookup: { pts: SampledPoint[]; totalLen: number }, t: number): SampledPoint {
  const clamped = Math.max(0, Math.min(1, t));
  const target = clamped * lookup.totalLen;
  const { pts } = lookup;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].s < target) lo = mid;
    else hi = mid;
  }
  const a = pts[lo];
  const b = pts[hi];
  const span = b.s - a.s || 1;
  const f = (target - a.s) / span;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    tx: a.tx + (b.tx - a.tx) * f,
    ty: a.ty + (b.ty - a.ty) * f,
    s: target,
  };
}

/**
 * Pre-renders a clean, light brand-teal (#2EC4B6) duotone variant of each
 * thumbnail once on load: shadows map to original navy (#1A2332), midtones
 * to brand teal (#2EC4B6), and highlights stay bright white (#FFFFFF),
 * avoiding murky dark green while preserving the colour-to-teal transition.
 */
function createTealVariant(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.naturalWidth || 360;
  const h = img.naturalHeight || 260;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;

  // 3-stop luminous ramp: #1A2332 (navy) -> #2EC4B6 (brand teal) -> #F4FCFB (light tint)
  const s0 = [26, 35, 50];
  const s1 = [46, 196, 182];
  const s2 = [244, 252, 251];

  for (let i = 0; i < px.length; i += 4) {
    const lum = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
    // Slight brightness lift so the transition stays light and airy
    const t = Math.max(0, Math.min(1, lum * 0.92 + 0.1));
    if (t < 0.52) {
      const k = t / 0.52;
      px[i] = Math.round(s0[0] + (s1[0] - s0[0]) * k);
      px[i + 1] = Math.round(s0[1] + (s1[1] - s0[1]) * k);
      px[i + 2] = Math.round(s0[2] + (s1[2] - s0[2]) * k);
    } else {
      const k = (t - 0.52) / 0.48;
      px[i] = Math.round(s1[0] + (s2[0] - s1[0]) * k);
      px[i + 1] = Math.round(s1[1] + (s2[1] - s1[1]) * k);
      px[i + 2] = Math.round(s1[2] + (s2[2] - s1[2]) * k);
    }
  }
  ctx.putImageData(data, 0, 0);
  return off;
}

/**
 * Builds the ribbon spline in canvas CSS pixel coordinates.
 *
 * Hero desktop/tablet: flows cleanly from right of "Biology," across the
 * upper-right arc, sweeps smoothly through the open center well clear of
 * "therefore" and the intro paragraph, and curves purposefully rightward into
 * "technology.".
 *
 * Hero mobile: dedicated compact S-ribbon inside its own band between
 * "Biology, therefore" above and "technology." below, with zero text overlap.
 *
 * Closing: lighter horizontal-to-diagonal echo ribbon flowing into the CTA.
 */
function getSpline(
  variant: "hero" | "closing",
  w: number,
  h: number,
): { lookup: { pts: SampledPoint[]; totalLen: number }; count: number; baseCardW: number } {
  if (variant === "closing") {
    const isMobile = w < 640;
    const segments: CubicSegment[] = isMobile
      ? [[w * 0.08, h * 0.64, w * 0.34, h * 0.16, w * 0.68, h * 0.86, w * 0.92, h * 0.34]]
      : [[w * 0.05, h * 0.72, w * 0.3, h * 0.12, w * 0.66, h * 0.9, w * 0.95, h * 0.24]];
    return {
      lookup: buildLookup(segments, 52),
      count: isMobile ? 10 : 18,
      baseCardW: isMobile ? Math.min(76, w * 0.185) : Math.min(138, w * 0.22),
    };
  }

  // Hero mobile: one clear, continuous S-curve from "Biology, therefore" down into "technology."
  if (w < 768) {
    const segments: CubicSegment[] = [
      [w * 0.14, h * 0.18, w * 0.54, h * 0.06, w * 0.88, h * 0.12, w * 0.84, h * 0.36],
      [w * 0.84, h * 0.36, w * 0.8, h * 0.56, w * 0.18, h * 0.44, w * 0.16, h * 0.68],
      [w * 0.16, h * 0.68, w * 0.15, h * 0.86, w * 0.52, h * 0.86, w * 0.82, h * 0.83],
    ];
    return {
      lookup: buildLookup(segments, 50),
      count: 16,
      baseCardW: Math.max(46, Math.min(62, w * 0.148)),
    };
  }

  // Hero desktop & tablet: scaled proportionally to both viewport width and height
  // so the ribbon and its photos stay crisp and well clear of headline + intro on
  // compact laptop windows (1280x640, 1470x800) as well as large displays (1920x1080).
  const sx = w / 1440;
  const sy = h / 800;
  const isTablet = w < 1120;

  const segments: CubicSegment[] = isTablet
    ? [
        [560 * sx, 152 * sy, 840 * sx, 108 * sy, 1265 * sx, 124 * sy, 1242 * sx, 268 * sy],
        [1242 * sx, 268 * sy, 1220 * sx, 396 * sy, 910 * sx, 384 * sy, 770 * sx, 446 * sy],
        [770 * sx, 446 * sy, 686 * sx, 488 * sy, 688 * sx, 566 * sy, 766 * sx, 588 * sy],
      ]
    : [
        [540 * sx, 148 * sy, 825 * sx, 104 * sy, 1265 * sx, 122 * sy, 1245 * sx, 270 * sy],
        [1245 * sx, 270 * sy, 1224 * sx, 404 * sy, 856 * sx, 392 * sy, 718 * sx, 464 * sy],
        [718 * sx, 464 * sy, 628 * sx, 514 * sy, 636 * sx, 584 * sy, 742 * sx, 600 * sy],
      ];

  const baseCardW = Math.max(60, Math.min(112, Math.min(w * 0.078, h * 0.132)));

  return {
    lookup: buildLookup(segments, 64),
    count: isTablet ? 30 : 40,
    baseCardW,
  };
}

export function PhotoRibbon({ variant = "hero", className }: PhotoRibbonProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const photoList: RibbonPhoto[] =
      variant === "closing" ? CLOSING_RIBBON_PHOTOS : HERO_RIBBON_PHOTOS;

    let cancelled = false;
    let rafId = 0;
    let inView = true;
    let pageVisible = !document.hidden;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const bitmaps: (CachedBitmap | null)[] = new Array(photoList.length).fill(null);
    let loadedCount = 0;

    // Runtime animation state
    let width = 0;
    let height = 0;
    let dpr = 1;
    let spline = getSpline(variant, 1440, 900);

    const startTime = performance.now();
    const pointer = { x: -9999, y: -9999, active: false, sx: -9999, sy: -9999, strength: 0 };
    let scrollTarget = 0;
    let scrollCurrent = 0;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      spline = getSpline(variant, width, height);
    };

    const drawFrame = (now: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const elapsed = (now - startTime) / 1000;
      const drawInDuration = variant === "hero" ? 1.35 : 0.9;
      const rawProgress = reducedMotion ? 1 : Math.min(1, elapsed / drawInDuration);
      // Cubic ease-out for load draw-in
      const drawProgress = 1 - Math.pow(1 - rawProgress, 3);

      // Smooth pointer tracking
      const targetStrength = pointer.active && !reducedMotion ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.08;
      if (pointer.active) {
        if (pointer.sx < -5000) {
          pointer.sx = pointer.x;
          pointer.sy = pointer.y;
        } else {
          pointer.sx += (pointer.x - pointer.sx) * 0.12;
          pointer.sy += (pointer.y - pointer.sy) * 0.12;
        }
      }

      // Smooth scroll-linked flow
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.08;

      const { lookup, count, baseCardW } = spline;
      // Continuous subtle stream advance: gentle drift + scroll travel
      const gentleDrift = reducedMotion ? 0 : elapsed * (variant === "hero" ? 0.011 : 0.008);
      const streamPhase = gentleDrift + (reducedMotion ? 0 : scrollCurrent * 0.24);
      const step = 1 / Math.max(1, count - 1);

      // How many slots are revealed during load draw-in
      const maxReveal = drawProgress * count;

      for (let i = 0; i < count; i++) {
        // Compute local card reveal (0..1)
        const cardReveal = reducedMotion ? 1 : Math.max(0, Math.min(1, (maxReveal - i * 0.88) / 2.2));
        if (cardReveal <= 0.01) continue;

        // Each card smoothly marches along the ribbon and wraps around seamlessly
        // while keeping index i's back-to-front painter order along the path.
        const fracShift = ((streamPhase % step) + step) % step;
        const shiftSlots = Math.floor(streamPhase / step);
        const t = Math.min(1, Math.max(0, i * step + fracShift));

        // Stable photo assignment that rides along with the stream
        const photoIdx =
          (((i - shiftSlots) * 7) % photoList.length + photoList.length) % photoList.length;
        const bmp = bitmaps[photoIdx];
        if (!bmp) continue;

        const pt = sampleArc(lookup, t);

        // Organic micro-wave perpendicular to tangent (subtle living breath)
        const normalX = -pt.ty;
        const normalY = pt.tx;
        const wave = reducedMotion
          ? 0
          : Math.sin(elapsed * 1.15 + t * 5.2) * (width < 768 ? 3.5 : 6.5) * Math.sin(Math.PI * t);

        let x = pt.x + normalX * wave;
        let y = pt.y + normalY * wave;

        // Subtle cursor bend with smooth Gaussian falloff
        if (pointer.strength > 0.005 && width >= 768) {
          const dxp = x - pointer.sx;
          const dyp = y - pointer.sy;
          const distSq = dxp * dxp + dyp * dyp;
          const radius = 250;
          const influence = Math.exp(-distSq / (2 * radius * radius)) * pointer.strength;
          if (influence > 0.002) {
            const dist = Math.sqrt(distSq) || 1;
            const push = 34 * influence;
            x += (dxp / dist) * push;
            y += (dyp / dist) * push;
          }
        }

        // Depth scaling along the path (matches concept: larger through the middle sweep)
        const depth =
          variant === "closing"
            ? 0.72 + 0.42 * Math.sin(Math.PI * t)
            : 0.6 + 0.84 * Math.pow(Math.sin(Math.PI * t), 0.9);

        const revealScale = 0.76 + 0.24 * cardReveal;
        const cardW = baseCardW * depth * revealScale;
        const cardH = cardW * 0.72;

        // Edge fade so wrapping cards enter/exit effortlessly without popping
        const edgeFade =
          t < 0.04 ? t / 0.04 : t > 0.96 ? (1 - t) / 0.04 : 1;
        const alpha = cardReveal * Math.min(1, 0.35 + 0.65 * edgeFade);

        // Perspective tilt derived from path tangent (matching concept's rotateY / rotateX)
        const rotYRad = (-pt.tx * 22 * Math.PI) / 180;
        const foreshorten = Math.max(0.74, Math.cos(rotYRad));
        const shearY = pt.ty * 0.14;
        const subtleTilt = pt.ty * 0.06;

        // Smooth natural-colour to light #2EC4B6 shift along the trailing half
        const tealMix =
          variant === "closing"
            ? Math.max(0, (t - 0.42) / 0.58) * 0.56
            : Math.max(0, (t - 0.48) / 0.52) * 0.62;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.transform(foreshorten, shearY + subtleTilt, 0, 1, 0, 0);

        // Clean neutral navy shadow
        ctx.shadowColor = "rgba(26, 35, 50, 0.26)";
        ctx.shadowBlur = width < 768 ? 10 : 16;
        ctx.shadowOffsetX = -4;
        ctx.shadowOffsetY = 7;

        ctx.drawImage(bmp.color, -cardW / 2, -cardH / 2, cardW, cardH);

        // Overlay pre-baked teal bitmap without doubling the shadow
        if (tealMix > 0.01) {
          ctx.shadowColor = "transparent";
          ctx.globalAlpha = alpha * tealMix;
          ctx.drawImage(bmp.teal, -cardW / 2, -cardH / 2, cardW, cardH);
        }

        ctx.restore();
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (cancelled || !inView || !pageVisible) return;
      drawFrame(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureRunning = () => {
      if (cancelled || !inView || !pageVisible) return;
      if (reducedMotion) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Load optimised thumbnails and pre-compute teal bitmaps
    photoList.forEach((photo, idx) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        bitmaps[idx] = { color: img, teal: createTealVariant(img) };
        loadedCount += 1;
        if (loadedCount === 1 || reducedMotion) {
          ensureRunning();
        }
      };
      img.src = photo.src;
    });

    // Resize observer keeps DPR & responsive spline crisp
    updateSize();
    const ro = new ResizeObserver(() => {
      updateSize();
      if (reducedMotion) drawFrame(performance.now());
    });
    ro.observe(canvas);

    // Pause completely when offscreen
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = Boolean(entry?.isIntersecting);
        if (inView) ensureRunning();
        else stopLoop();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(canvas);

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible && inView) ensureRunning();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onScroll = () => {
      const rect = canvas.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      scrollTarget = Math.max(-0.5, Math.min(2.5, progress));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Listen on parent section so cursor bends smoothly even over empty space
    const parentEl = canvas.parentElement;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px >= -80 && px <= rect.width + 80 && py >= -80 && py <= rect.height + 80) {
        pointer.x = px;
        pointer.y = py;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    parentEl?.addEventListener("pointermove", onPointerMove, { passive: true });
    parentEl?.addEventListener("pointerleave", onPointerLeave, { passive: true });

    ensureRunning();

    return () => {
      cancelled = true;
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      parentEl?.removeEventListener("pointermove", onPointerMove);
      parentEl?.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [variant]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
