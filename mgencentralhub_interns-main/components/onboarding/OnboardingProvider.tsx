// components/onboarding/OnboardingProvider.tsx
"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useOnboarding } from "@/src/hooks/useOnboarding";
import { OnboardingOverlay } from "./OnboardingOverlay";
import { useAuth } from "@/src/contexts/AuthContext";

interface OnboardingContextType {
  isVisible: boolean;
  currentStep: number;
  totalSteps: number;
  goToNext: () => void;
  goToPrev: () => void;
  skip: () => void;
  finish: () => void;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined
);

export function useOnboardingContext() {
  const ctx = useContext(OnboardingContext);
  if (!ctx)
    throw new Error("useOnboardingContext must be used within OnboardingProvider");
  return ctx;
}

interface OnboardingProviderProps {
  children: ReactNode;
}

export function OnboardingProvider({ children }: OnboardingProviderProps) {
  const { shouldShow, role, markComplete, dismiss } = useOnboarding();
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Role-based step counts
  const stepCounts: Record<string, number> = {
    employee: 5,
    admin: 5,
    client: 4,
  };

  const totalSteps = role ? stepCounts[role] ?? 4 : 4;

  useEffect(() => {
    if (shouldShow) {
      // Small delay for dashboard to render behind overlay
      const t = setTimeout(() => setIsVisible(true), 600);
      return () => clearTimeout(t);
    } else {
      setIsVisible(false);
    }
  }, [shouldShow]);

  // Escape key support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isVisible) {
        dismiss();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isVisible, dismiss]);

  const goToNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      finish();
    }
  };

  const goToPrev = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const skip = () => {
    markComplete();
    setIsVisible(false);
    setCurrentStep(0);
  };

  const finish = () => {
    markComplete();
    setCurrentStep(0);
  };

  return (
    <OnboardingContext.Provider
      value={{ isVisible, currentStep, totalSteps, goToNext, goToPrev, skip, finish }}
    >
      {children}
      {role && (
        <OnboardingOverlay
          isVisible={isVisible}
          role={role}
          currentStep={currentStep}
          totalSteps={totalSteps}
          onNext={goToNext}
          onPrev={goToPrev}
          onSkip={skip}
          onFinish={finish}
          userName={user?.first_name ?? "there"}
        />
      )}
    </OnboardingContext.Provider>
  );
}
