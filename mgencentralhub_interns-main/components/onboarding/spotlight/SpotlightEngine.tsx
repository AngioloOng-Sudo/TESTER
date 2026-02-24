// components/onboarding/spotlight/SpotlightEngine.tsx
"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  borderRadius?: number;
}

interface SpotlightEngineProps {
  targetRect: SpotlightRect | null;
  padding?: number;
  visible: boolean;
}

export function SpotlightEngine({
  targetRect,
  padding = 10,
  visible,
}: SpotlightEngineProps) {
  const [vp, setVp] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const update = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  if (!vp.w || !visible) return null;

  const pad = padding;
  const hasTarget = !!targetRect;

  const cut = hasTarget
    ? {
        x: targetRect!.left - pad,
        y: targetRect!.top - pad,
        w: targetRect!.width + pad * 2,
        h: targetRect!.height + pad * 2,
        r: Math.min((targetRect!.borderRadius ?? 12) + pad, 24),
      }
    : { x: vp.w / 2, y: vp.h / 2, w: 0, h: 0, r: 0 };

  return (
    <svg
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: 9990, width: "100vw", height: "100vh" }}
      viewBox={`0 0 ${vp.w} ${vp.h}`}
      preserveAspectRatio="none"
    >
      <defs>
        <mask id="tour-spotlight-mask">
          <rect width={vp.w} height={vp.h} fill="white" />
          {hasTarget && (
            <motion.rect
              animate={{
                x: cut.x,
                y: cut.y,
                width: cut.w,
                height: cut.h,
                rx: cut.r,
                ry: cut.r,
              }}
              transition={{ type: "spring", stiffness: 200, damping: 28 }}
              fill="black"
            />
          )}
        </mask>
      </defs>

      {/* Dark overlay with hole */}
      <rect
        width={vp.w}
        height={vp.h}
        fill="rgba(3,7,18,0.80)"
        mask="url(#tour-spotlight-mask)"
      />

      {/* Animated dashed ring */}
      {hasTarget && (
        <motion.rect
          animate={{
            x: cut.x - 3,
            y: cut.y - 3,
            width: cut.w + 6,
            height: cut.h + 6,
            rx: cut.r + 3,
            ry: cut.r + 3,
          }}
          transition={{ type: "spring", stiffness: 200, damping: 28 }}
          fill="none"
          stroke="rgba(99,102,241,0.65)"
          strokeWidth={1.5}
          strokeDasharray="6 4"
        >
          <animate
            attributeName="stroke-dashoffset"
            values="0;-20"
            dur="1s"
            repeatCount="indefinite"
          />
        </motion.rect>
      )}

      {/* Inner glow */}
      {hasTarget && (
        <motion.rect
          animate={{
            x: cut.x,
            y: cut.y,
            width: cut.w,
            height: cut.h,
            rx: cut.r,
            ry: cut.r,
          }}
          transition={{ type: "spring", stiffness: 200, damping: 28 }}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1}
        />
      )}
    </svg>
  );
}

// ─── Utilities ────────────────────────────────────────────────────────────────

/**
 * BUG FIX: Use raw viewport coords — NO scrollY/scrollX addition.
 * SpotlightEngine is position:fixed so SVG coordinates are viewport-relative.
 * Adding scrollY caused the spotlight to render below the actual element.
 */
export function measureElement(selector: string): SpotlightRect | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  // Reject zero-size or off-screen elements
  if (r.width === 0 && r.height === 0) return null;
  if (r.bottom < 0 || r.top > window.innerHeight) return null;
  const br = parseInt(getComputedStyle(el).borderRadius, 10) || 0;
  return {
    top: r.top,       // viewport-relative, matches fixed SVG
    left: r.left,     // viewport-relative, matches fixed SVG
    width: r.width,
    height: r.height,
    borderRadius: br,
  };
}

/**
 * Scroll element into view, wait for scroll to settle, then measure.
 * Retries up to 3 times with 200ms gaps for async-rendered elements.
 */
export async function scrollAndMeasure(
  selector: string
): Promise<SpotlightRect | null> {
  const el = document.querySelector(selector);
  if (!el) return null;

  const rect = el.getBoundingClientRect();
  const buffer = 120;
  const inView =
    rect.top >= buffer && rect.bottom <= window.innerHeight - buffer;

  if (!inView) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    // Wait for smooth scroll to settle fully
    await new Promise((r) => setTimeout(r, 650));
  }

  // Retry loop — element may need a repaint tick after scroll
  for (let attempt = 0; attempt < 3; attempt++) {
    const measured = measureElement(selector);
    if (measured) return measured;
    await new Promise((r) => setTimeout(r, 200));
  }
  return null;
}

export function pulseElement(selector: string): () => void {
  const el = document.querySelector(selector) as HTMLElement | null;
  if (!el) return () => {};

  const prev = el.style.outline;
  const prevTrans = el.style.transition;
  const prevBorderRadius = el.style.borderRadius;

  el.style.transition = "outline 0.2s ease";
  el.style.outline = "3px solid #f59e0b";
  el.style.borderRadius = "8px";

  let frame = 0;
  let on = true;

  const interval = setInterval(() => {
    on = !on;
    el.style.outline = on ? "3px solid #f59e0b" : "3px solid transparent";
    frame++;
    if (frame >= 6) {
      clearInterval(interval);
      el.style.outline = prev;
      el.style.transition = prevTrans;
      el.style.borderRadius = prevBorderRadius;
    }
  }, 350);

  return () => {
    clearInterval(interval);
    el.style.outline = prev;
    el.style.transition = prevTrans;
    el.style.borderRadius = prevBorderRadius;
  };
}
