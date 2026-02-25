// components/onboarding/spotlight/SpotlightTourProvider.tsx
"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "@/src/contexts/AuthContext";
import { useOnboarding } from "@/src/hooks/useOnboarding";
import {
  SpotlightEngine,
  SpotlightRect,
  measureElement,
  scrollAndMeasure,
  pulseElement,
} from "./SpotlightEngine";
import { SpotlightTooltip } from "./SpotlightTooltip";
import { getTourSteps, TourRole, TourStep } from "./tourSteps";

// ─── Tour Bridge context ──────────────────────────────────────────────────────
interface TourBridgeCtx {
  registerChatbotOpener: (fn: (open: boolean) => void) => void;
  registerQuickHelpOpener: (fn: () => void) => void;
  restartTour: () => void;
}

const TourBridgeContext = createContext<TourBridgeCtx>({
  registerChatbotOpener: () => {},
  registerQuickHelpOpener: () => {},
  restartTour: () => {},
});

export const useTourBridge = () => useContext(TourBridgeContext);

// ─── Providers ────────────────────────────────────────────────────────────────
export function SpotlightTourProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { shouldShow, role, markComplete } = useOnboarding();

  // Action bridges
  const chatbotOpenerRef = useRef<((open: boolean) => void) | null>(null);
  const quickHelpOpenerRef = useRef<(() => void) | null>(null);

  const registerChatbotOpener = useCallback(
    (fn: (open: boolean) => void) => { chatbotOpenerRef.current = fn; }, []
  );
  const registerQuickHelpOpener = useCallback(
    (fn: () => void) => { quickHelpOpenerRef.current = fn; }, []
  );

  // Tour state
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const abortRef = useRef(false);
  const pulseCancelRef = useRef<(() => void) | null>(null);
  // RAF handle for live position tracking
  const trackingRafRef = useRef<number | null>(null);

  // Build steps
  useEffect(() => {
    if (!user || !role) return;
    const validRole = (
      ["employee", "admin", "client"].includes(role) ? role : "employee"
    ) as TourRole;
    setSteps(getTourSteps(validRole, user.first_name ?? "there"));
  }, [user, role]);

  // Auto-start
  useEffect(() => {
    if (!shouldShow || steps.length === 0 || isActive) return;
    const t = setTimeout(() => {
      setStepIdx(0);
      setIsActive(true);
    }, 750);
    return () => clearTimeout(t);
  }, [shouldShow, steps.length]);

  // Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isActive) endTour();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isActive]);

  // ── Live position tracker: re-measures element every frame so spotlight
  //    stays glued even if page reflows (e.g. sticky navbar changes height)
  const previousRectRef = useRef<SpotlightRect | null>(null);
  const isTrackingRef = useRef(false);

  const startTracking = useCallback((selector: string) => {
    // Prevent multiple tracking sessions
    if (isTrackingRef.current) {
      return;
    }
    isTrackingRef.current = true;
    
    const tick = () => {
      // Check if tracking should stop
      if (!isTrackingRef.current) {
        return;
      }
      
      const rect = measureElement(selector);
      // Only update if rect exists AND is different from previous
      if (rect) {
        const prev = previousRectRef.current;
        const rectChanged = !prev || 
          rect.top !== prev.top || 
          rect.left !== prev.left ||
          rect.width !== prev.width ||
          rect.height !== prev.height;
        
        if (rectChanged) {
          previousRectRef.current = rect;
          setTargetRect(rect);
        }
      }
      trackingRafRef.current = requestAnimationFrame(tick);
    };
    trackingRafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopTracking = useCallback(() => {
    isTrackingRef.current = false;
    if (trackingRafRef.current !== null) {
      cancelAnimationFrame(trackingRafRef.current);
      trackingRafRef.current = null;
    }
  }, []);

  // ── Run a step ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isActive || steps.length === 0) return;

    abortRef.current = false;
    setTooltipVisible(false);
    stopTracking();

    pulseCancelRef.current?.();
    pulseCancelRef.current = null;

    const step = steps[stepIdx];

    const run = async () => {
      let rect: SpotlightRect | null = null;

      if (step.selector) {
        // Try scroll+measure first
        rect = step.scrollIntoView
          ? await scrollAndMeasure(step.selector)
          : measureElement(step.selector);

        // BUG FIX: if element not found after scroll, try once more with a
        // longer wait — handles async-rendered sections like favorites
        if (!rect && step.selector) {
          await new Promise((r) => setTimeout(r, 400));
          rect = await scrollAndMeasure(step.selector);
        }
      }

      if (abortRef.current) return;

      // BUG FIX: if we still can't find the element, fall through gracefully
      // — show tooltip centered (no spotlight) rather than hanging on black screen
      setTargetRect(rect);

      // Start live tracking so spotlight follows any reflows
      if (rect && step.selector) {
        startTracking(step.selector);
      }

      // Perform step action
      if (step.onEnter) {
        const action = step.onEnter;
        if (action.type === "pulse-element") {
          setTimeout(() => {
            if (!abortRef.current) {
              pulseCancelRef.current = pulseElement(action.selector);
            }
          }, 400);
        } else if (action.type === "open-chatbot") {
          setTimeout(() => {
            if (!abortRef.current) chatbotOpenerRef.current?.(true);
          }, 500);
        } else if (action.type === "open-quick-help") {
          setTimeout(() => {
            if (!abortRef.current) quickHelpOpenerRef.current?.();
          }, 400);
        } else if (action.type === "click-element") {
          setTimeout(() => {
            if (!abortRef.current) {
              const el = document.querySelector(action.selector) as HTMLElement | null;
              el?.click();
            }
          }, 400);
        }
      }

      // Show tooltip — short delay lets spotlight spring animate first
      await new Promise((r) => setTimeout(r, rect ? 180 : 60));
      if (!abortRef.current) setTooltipVisible(true);
    };

    run();

    return () => {
      abortRef.current = true;
      stopTracking();
    };
  }, [isActive, stepIdx, steps]);

  // Navigation
  const goToStep = useCallback((idx: number) => {
    setTooltipVisible(false);
    stopTracking();
    abortRef.current = true;
    setTimeout(() => {
      abortRef.current = false;
      setStepIdx(idx);
    }, 180);
  }, [stopTracking]);

  const goNext = useCallback(() => {
    if (stepIdx < steps.length - 1) goToStep(stepIdx + 1);
    else endTour();
  }, [stepIdx, steps.length, goToStep]);

  const goPrev = useCallback(() => {
    if (stepIdx > 0) goToStep(stepIdx - 1);
  }, [stepIdx, goToStep]);

  const endTour = useCallback(() => {
    pulseCancelRef.current?.();
    stopTracking();
    setTooltipVisible(false);
    chatbotOpenerRef.current?.(false);
    setTimeout(() => {
      setIsActive(false);
      setStepIdx(0);
      setTargetRect(null);
      markComplete();
    }, 260);
  }, [markComplete, stopTracking]);

  const restartTour = useCallback(() => {
    setStepIdx(0);
    setIsActive(true);
  }, []);

  const currentStep = steps[stepIdx];

  return (
    <TourBridgeContext.Provider
      value={{ registerChatbotOpener, registerQuickHelpOpener, restartTour }}
    >
      {children}

      <SpotlightEngine
        targetRect={targetRect}
        padding={currentStep?.padding ?? 10}
        visible={isActive}
      />

      <AnimatePresence>
        {isActive && currentStep && (
          <SpotlightTooltip
            key={`tip-${stepIdx}`}
            step={currentStep}
            stepIndex={stepIdx}
            totalSteps={steps.length}
            targetRect={targetRect}
            isVisible={tooltipVisible}
            onNext={goNext}
            onPrev={goPrev}
            onSkip={endTour}
            onFinish={endTour}
          />
        )}
      </AnimatePresence>
    </TourBridgeContext.Provider>
  );
}
