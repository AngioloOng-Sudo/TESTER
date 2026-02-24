// components/onboarding/OnboardingOverlay.tsx
"use client";

import React, { useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowLeft, X, CheckCircle } from "lucide-react";
import { getEmployeeSteps } from "./steps/EmployeeOnboarding";
import { getAdminSteps } from "./steps/AdminOnboarding";
import { getClientSteps } from "./steps/ClientOnboarding";
import type { OnboardingStep } from "./steps/EmployeeOnboarding";

interface OnboardingOverlayProps {
  isVisible: boolean;
  role: "employee" | "admin" | "client";
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onFinish: () => void;
  userName: string;
}

function getSteps(role: string, name: string): OnboardingStep[] {
  if (role === "admin") return getAdminSteps(name);
  if (role === "client") return getClientSteps(name);
  return getEmployeeSteps(name);
}

// ─── Spotlight cursor effect ────────────────────────────────────────────────
function Spotlight() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 80, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 80, damping: 20 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-0 opacity-40"
      style={{
        background: useTransform(
          [springX, springY],
          ([x, y]) =>
            `radial-gradient(600px circle at ${x}px ${y}px, rgba(99,102,241,0.12), transparent 60%)`
        ),
      }}
    />
  );
}

// ─── Animated progress bar ───────────────────────────────────────────────────
function ProgressBar({
  current,
  total,
  accentColor,
}: {
  current: number;
  total: number;
  accentColor: string;
}) {
  const pct = ((current + 1) / total) * 100;
  return (
    <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: accentColor }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </div>
  );
}

// ─── Step dot indicators ─────────────────────────────────────────────────────
function StepDots({
  total,
  current,
  accentColor,
}: {
  total: number;
  current: number;
  accentColor: string;
}) {
  return (
    <div className="flex gap-2 items-center">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            width: i === current ? 20 : 6,
            opacity: i <= current ? 1 : 0.3,
          }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          style={{
            backgroundColor: i === current ? accentColor : "rgba(255,255,255,0.4)",
          }}
          className="h-1.5 rounded-full"
        />
      ))}
    </div>
  );
}

// ─── Content variants ────────────────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
  exit: {
    opacity: 0,
    transition: { staggerChildren: 0.04, staggerDirection: -1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 260, damping: 28 },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: "blur(4px)",
    transition: { duration: 0.2 },
  },
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.35, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.4, ease: "easeIn" },
  },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 40 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 200, damping: 26, delay: 0.1 },
  },
  exit: {
    opacity: 0,
    scale: 0.94,
    y: 20,
    transition: { duration: 0.3, ease: "easeIn" },
  },
};

// ─── Main component ──────────────────────────────────────────────────────────
export function OnboardingOverlay({
  isVisible,
  role,
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onSkip,
  onFinish,
  userName,
}: OnboardingOverlayProps) {
  const steps = getSteps(role, userName);
  const step = steps[currentStep];
  const isLastStep = currentStep === totalSteps - 1;

  if (!step) return null;

  const headlineLines = step.headline.split("\n");

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key="onboarding-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{
            backdropFilter: "blur(20px) saturate(180%)",
            WebkitBackdropFilter: "blur(20px) saturate(180%)",
            backgroundColor: "rgba(3, 7, 18, 0.75)",
          }}
        >
          <Spotlight />

          {/* Card */}
          <motion.div
            key="onboarding-card"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-lg"
            style={{
              background:
                "linear-gradient(135deg, rgba(15,23,42,0.95) 0%, rgba(9,14,31,0.97) 100%)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 24,
              boxShadow:
                "0 0 0 1px rgba(255,255,255,0.04), 0 32px 80px -12px rgba(0,0,0,0.8), 0 0 120px -30px " +
                step.accentColor + "40",
            }}
          >
            {/* Glow accent top bar */}
            <motion.div
              animate={{ backgroundColor: step.accentColor }}
              transition={{ duration: 0.5 }}
              className="absolute top-0 left-8 right-8 h-px opacity-60"
              style={{
                background: `linear-gradient(90deg, transparent, ${step.accentColor}, transparent)`,
              }}
            />

            {/* Header row */}
            <div className="flex items-center justify-between px-7 pt-6 pb-2">
              <ProgressBar
                current={currentStep}
                total={totalSteps}
                accentColor={step.accentColor}
              />
              <button
                onClick={onSkip}
                className="ml-4 text-white/30 hover:text-white/70 transition-colors shrink-0"
                aria-label="Skip onboarding"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step content — AnimatePresence for transitions */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`step-${currentStep}`}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="px-7 py-6"
              >
                {/* Icon badge */}
                <motion.div variants={itemVariants} className="mb-5">
                  <motion.div
                    animate={{
                      backgroundColor: step.accentColor + "22",
                      borderColor: step.accentColor + "44",
                    }}
                    transition={{ duration: 0.4 }}
                    className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border"
                    style={{ color: step.accentColor }}
                  >
                    {step.icon}
                  </motion.div>
                </motion.div>

                {/* Subline */}
                <motion.p
                  variants={itemVariants}
                  className="text-xs font-semibold uppercase tracking-widest mb-2"
                  style={{ color: step.accentColor }}
                >
                  {step.subline}
                </motion.p>

                {/* Headline */}
                <motion.div variants={itemVariants} className="mb-4">
                  {headlineLines.map((line, i) => (
                    <h2
                      key={i}
                      className={`font-bold leading-tight text-white ${
                        i === 0 ? "text-2xl sm:text-3xl" : "text-2xl sm:text-3xl opacity-60"
                      }`}
                    >
                      {line}
                    </h2>
                  ))}
                </motion.div>

                {/* Body */}
                <motion.p
                  variants={itemVariants}
                  className="text-sm leading-relaxed text-white/55 mb-7"
                >
                  {step.body}
                </motion.p>

                {/* Footer */}
                <motion.div
                  variants={itemVariants}
                  className="flex items-center justify-between gap-4"
                >
                  <StepDots
                    total={totalSteps}
                    current={currentStep}
                    accentColor={step.accentColor}
                  />

                  <div className="flex items-center gap-3">
                    {/* Back button */}
                    {currentStep > 0 && (
                      <button
                        onClick={onPrev}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm text-white/50 hover:text-white/80 border border-white/10 hover:border-white/20 transition-all"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back
                      </button>
                    )}

                    {/* Skip text */}
                    {!isLastStep && currentStep === 0 && (
                      <button
                        onClick={onSkip}
                        className="text-sm text-white/30 hover:text-white/60 transition-colors"
                      >
                        Skip tour
                      </button>
                    )}

                    {/* Next / Finish */}
                    <motion.button
                      onClick={isLastStep ? onFinish : onNext}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      animate={{ backgroundColor: step.accentColor }}
                      transition={{ duration: 0.4 }}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg transition-all"
                      style={{
                        boxShadow: `0 4px 20px ${step.accentColor}50`,
                      }}
                    >
                      {isLastStep ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Start Exploring
                        </>
                      ) : (
                        <>
                          Continue
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* Step counter bottom */}
            <div className="px-7 pb-5">
              <p className="text-[11px] text-white/20 text-right">
                {currentStep + 1} / {totalSteps}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
