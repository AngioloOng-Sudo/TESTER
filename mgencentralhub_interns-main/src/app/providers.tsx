// app/providers.tsx
"use client";

import { ThemeProvider } from "../../components/ThemeContext";
import { AuthProvider } from "../contexts/AuthContext";
import { BreadcrumbProvider } from "../contexts/BreadcrumbContext";
import { Toaster } from "@/components/ui/sonner";
import { useTheme } from "@/components/useTheme";
import { useScrollCompensation } from "@/src/hooks/useScrollCompensation";
import { SpotlightTourProvider } from "@/components/onboarding/spotlight/SpotlightTourProvider";

// Helper component to access the theme hook for the Toaster
function ToasterWithTheme() {
  const { theme } = useTheme();
  return (
    <Toaster 
      position="top-right" 
      richColors 
      theme={theme === "dark" ? "dark" : "light"}
      closeButton={true}
    />
  );
}

// Component to handle scroll compensation
function ScrollCompensator() {
  useScrollCompensation();
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <BreadcrumbProvider>
        <ThemeProvider>
          <SpotlightTourProvider>
            <ScrollCompensator />
            <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
              {children}
              <ToasterWithTheme />
            </div>
          </SpotlightTourProvider>
        </ThemeProvider>
      </BreadcrumbProvider>
    </AuthProvider>
  );
}
