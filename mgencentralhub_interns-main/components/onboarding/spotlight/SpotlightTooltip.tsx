// components/onboarding/spotlight/SpotlightTooltip.tsx
"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle, X } from "lucide-react";
import type { SpotlightRect } from "./SpotlightEngine";
import type { TourStep } from "./tourSteps";

const W = 300;
const H_EST = 210;
const MARGIN = 16;
const ARROW = 10;

interface Pos {
  top: number;
  left: number;
  arrow: "top" | "bottom" | "left" | "right" | "none";
  arrowOffset: number;
}

function computePos(
  rect: SpotlightRect | null,
  placement: TourStep["placement"],
  padding: number
): Pos {
  const W2 = window.innerWidth;
  const H2 = window.innerHeight;

  if (!rect || placement === "center") {
    return {
      top: H2 / 2 - H_EST / 2,
      left: W2 / 2 - W / 2,
      arrow: "none",
      arrowOffset: 0,
    };
  }

  const pad = padding;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const spaceBelow = H2 - (rect.top + rect.height + pad);
  const spaceAbove = rect.top - pad;
  const spaceRight = W2 - (rect.left + rect.width + pad);
  const spaceLeft = rect.left - pad;

  let top = 0;
  let left = 0;
  let arrow: Pos["arrow"] = "none";
  let arrowOffset = W / 2;

  const clampLeft = (l: number) =>
    Math.max(MARGIN, Math.min(l, W2 - W - MARGIN));
  const clampTop = (t: number) =>
    Math.max(MARGIN, Math.min(t, H2 - H_EST - MARGIN));

  const tryPlacement = (p: string): boolean => {
    if (p === "bottom" && spaceBelow >= H_EST + MARGIN + ARROW) {
      top = rect.top + rect.height + pad + ARROW + 4;
      left = clampLeft(cx - W / 2);
      arrow = "top";
      arrowOffset = cx - left - ARROW;
      return true;
    }
    if (p === "top" && spaceAbove >= H_EST + MARGIN + ARROW) {
      top = rect.top - pad - H_EST - ARROW - 4;
      left = clampLeft(cx - W / 2);
      arrow = "bottom";
      arrowOffset = cx - left - ARROW;
      return true;
    }
    if (p === "right" && spaceRight >= W + MARGIN + ARROW) {
      left = rect.left + rect.width + pad + ARROW + 4;
      top = clampTop(cy - H_EST / 2);
      arrow = "left";
      arrowOffset = cy - top - ARROW;
      return true;
    }
    if (p === "left" && spaceLeft >= W + MARGIN + ARROW) {
      left = rect.left - pad - W - ARROW - 4;
      top = clampTop(cy - H_EST / 2);
      arrow = "right";
      arrowOffset = cy - top - ARROW;
      return true;
    }
    return false;
  };

  // Try preferred, then fallbacks
  const order = [placement, "bottom", "top", "right", "left"];
  for (const p of order) {
    if (tryPlacement(p)) break;
  }

  arrowOffset = Math.max(ARROW * 2, Math.min(arrowOffset, W - ARROW * 4));

  return { top, left, arrow, arrowOffset };
}

function Arrow({
  side,
  offset,
  color,
}: {
  side: Pos["arrow"];
  offset: number;
  color: string;
}) {
  if (side === "none") return null;
  const s: React.CSSProperties = { position: "absolute" };
  if (side === "top")
    return (
      <div
        style={{
          ...s,
          top: -ARROW,
          left: offset,
          borderLeft: `${ARROW}px solid transparent`,
          borderRight: `${ARROW}px solid transparent`,
          borderBottom: `${ARROW}px solid ${color}`,
        }}
      />
    );
  if (side === "bottom")
    return (
      <div
        style={{
          ...s,
          bottom: -ARROW,
          left: offset,
          borderLeft: `${ARROW}px solid transparent`,
          borderRight: `${ARROW}px solid transparent`,
          borderTop: `${ARROW}px solid ${color}`,
        }}
      />
    );
  if (side === "left")
    return (
      <div
        style={{
          ...s,
          left: -ARROW,
          top: offset,
          borderTop: `${ARROW}px solid transparent`,
          borderBottom: `${ARROW}px solid transparent`,
          borderRight: `${ARROW}px solid ${color}`,
        }}
      />
    );
  if (side === "right")
    return (
      <div
        style={{
          ...s,
          right: -ARROW,
          top: offset,
          borderTop: `${ARROW}px solid transparent`,
          borderBottom: `${ARROW}px solid transparent`,
          borderLeft: `${ARROW}px solid ${color}`,
        }}
      />
    );
  return null;
}

function Dots({
  total,
  current,
  color,
}: {
  total: number;
  current: number;
  color: string;
}) {
  return (
    <div className="flex gap-1.5 items-center">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            width: i === current ? 18 : 5,
            opacity: i <= current ? 1 : 0.22,
            backgroundColor:
              i === current ? color : "rgba(255,255,255,0.35)",
          }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="h-1.5 rounded-full"
        />
      ))}
    </div>
  );
}

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
  exit: { opacity: 0 },
};
const item = {
  hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 300, damping: 26 },
  },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

const BG = "rgba(10,15,35,0.97)";

interface Props {
  step: TourStep;
  stepIndex: number;
  totalSteps: number;
  targetRect: SpotlightRect | null;
  isVisible: boolean;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onFinish: () => void;
}

export function SpotlightTooltip({
  step,
  stepIndex,
  totalSteps,
  targetRect,
  isVisible,
  onNext,
  onPrev,
  onSkip,
  onFinish,
}: Props) {
  const [pos, setPos] = useState<Pos>({
    top: 0,
    left: 0,
    arrow: "none",
    arrowOffset: 0,
  });

  useEffect(() => {
    const calc = () =>
      setPos(computePos(targetRect, step.placement, step.padding));
    calc();
    window.addEventListener("resize", calc);
    window.addEventListener("scroll", calc, true);
    return () => {
      window.removeEventListener("resize", calc);
      window.removeEventListener("scroll", calc, true);
    };
  }, [targetRect, step]);

  const isLast = stepIndex === totalSteps - 1;

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key={`tip-${step.id}`}
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            width: W,
            zIndex: 10000,
            background: BG,
            borderRadius: 18,
            border: "1px solid rgba(255,255,255,0.07)",
            boxShadow: `0 0 0 1px rgba(255,255,255,0.03),
              0 20px 50px rgba(0,0,0,0.75),
              0 0 70px -20px ${step.accentColor}60`,
          }}
        >
          {/* Top accent line */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 16,
              right: 16,
              height: 1,
              background: `linear-gradient(90deg,transparent,${step.accentColor},transparent)`,
              opacity: 0.8,
              borderRadius: 1,
            }}
          />

          <Arrow side={pos.arrow} offset={pos.arrowOffset} color={BG} />

          <AnimatePresence mode="wait">
            <motion.div
              key={step.id}
              variants={stagger}
              initial="hidden"
              animate="show"
              exit="exit"
              className="p-5"
            >
              {/* Badge row */}
              <motion.div
                variants={item}
                className="flex items-center justify-between mb-3"
              >
                <span
                  className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                  style={{
                    color: step.accentColor,
                    background: step.accentColor + "1a",
                    border: `1px solid ${step.accentColor}30`,
                  }}
                >
                  {step.badge}
                </span>
                <button
                  onClick={onSkip}
                  className="text-white/25 hover:text-white/60 transition-colors"
                  aria-label="Skip tour"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>

              {/* Headline */}
              <motion.h3
                variants={item}
                className="font-bold text-white text-[15px] leading-snug mb-2"
              >
                {step.headline}
              </motion.h3>

              {/* Body */}
              <motion.p
                variants={item}
                className="text-white/52 text-[13px] leading-relaxed mb-5"
              >
                {step.body}
              </motion.p>

              {/* Footer */}
              <motion.div
                variants={item}
                className="flex items-center justify-between gap-3"
              >
                <Dots
                  total={totalSteps}
                  current={stepIndex}
                  color={step.accentColor}
                />

                <div className="flex items-center gap-2">
                  {stepIndex > 0 && (
                    <button
                      onClick={onPrev}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs text-white/40 hover:text-white/75 border border-white/10 hover:border-white/22 transition-all"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      Back
                    </button>
                  )}
                  {stepIndex === 0 && (
                    <button
                      onClick={onSkip}
                      className="text-xs text-white/25 hover:text-white/55 transition-colors"
                    >
                      Skip
                    </button>
                  )}
                  <motion.button
                    onClick={isLast ? onFinish : onNext}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    animate={{ backgroundColor: step.accentColor }}
                    transition={{ duration: 0.35 }}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold text-white"
                    style={{ boxShadow: `0 4px 14px ${step.accentColor}45` }}
                  >
                    {isLast ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" />
                        Done
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
