// src/hooks/useOnboarding.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/src/contexts/AuthContext";

type OnboardingRole = "employee" | "admin" | "client";

const ONBOARDING_KEYS: Record<OnboardingRole, string> = {
  employee: "onboarding_employee_done",
  admin: "onboarding_admin_done",
  client: "onboarding_client_done",
};

interface UseOnboardingReturn {
  shouldShow: boolean;
  role: OnboardingRole | null;
  markComplete: () => void;
  dismiss: () => void;
  reset: () => void; // for dev/testing
}

export function useOnboarding(): UseOnboardingReturn {
  const { user, userRole, loading } = useAuth();
  const [shouldShow, setShouldShow] = useState(false);
  const [role, setRole] = useState<OnboardingRole | null>(null);

  useEffect(() => {
    if (loading || !user || !userRole) return;

    const validRoles: OnboardingRole[] = ["employee", "admin", "client"];
    const currentRole = validRoles.includes(userRole as OnboardingRole)
      ? (userRole as OnboardingRole)
      : null;

    if (!currentRole) return;

    const key = ONBOARDING_KEYS[currentRole];
    const isDone = localStorage.getItem(key) === "true";

    setRole(currentRole);
    setShouldShow(!isDone);
  }, [user, userRole, loading]);

  const markComplete = useCallback(() => {
    if (!role) return;
    localStorage.setItem(ONBOARDING_KEYS[role], "true");
    setShouldShow(false);
  }, [role]);

  const dismiss = useCallback(() => {
    markComplete();
  }, [markComplete]);

  const reset = useCallback(() => {
    if (!role) return;
    localStorage.removeItem(ONBOARDING_KEYS[role]);
    setShouldShow(true);
  }, [role]);

  return { shouldShow, role, markComplete, dismiss, reset };
}
