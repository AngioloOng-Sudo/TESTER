// components/onboarding/steps/AdminOnboarding.tsx

import {
  ShieldCheck,
  Users,
  Settings2,
  BarChart3,
  Rocket,
} from "lucide-react";
import { OnboardingStep } from "./EmployeeOnboarding";

export function getAdminSteps(firstName: string): OnboardingStep[] {
  return [
    {
      id: "welcome",
      icon: <ShieldCheck className="w-7 h-7" />,
      accentColor: "#8b5cf6",
      headline: `Welcome back,\n${firstName}.`,
      subline: "Your admin console is ready.",
      body: "Central Hub gives you full visibility and control over every team, system, and access permission in your organisation. Let's orient you quickly.",
    },
    {
      id: "user-management",
      icon: <Users className="w-7 h-7" />,
      accentColor: "#0ea5e9",
      headline: "Manage Users & Departments",
      subline: "Full directory control.",
      body: "Add, edit, and deactivate users. Assign them to departments, set their roles, and control which systems they can access — all from the admin panel.",
    },
    {
      id: "system-management",
      icon: <Settings2 className="w-7 h-7" />,
      accentColor: "#f59e0b",
      headline: "Configure Systems",
      subline: "System lifecycle management.",
      body: "Create and manage the system cards employees see on their dashboards. Set maintenance windows, toggle availability, and attach documentation links.",
    },
    {
      id: "analytics",
      icon: <BarChart3 className="w-7 h-7" />,
      accentColor: "#10b981",
      headline: "Monitor Usage & Health",
      subline: "Data-driven oversight.",
      body: "Track system usage, monitor uptime, and review access logs. Get a bird's-eye view of how your organisation uses its tools.",
    },
    {
      id: "finish",
      icon: <Rocket className="w-7 h-7" />,
      accentColor: "#8b5cf6",
      headline: "Ready to Administrate.",
      subline: "Your organisation is in your hands.",
      body: "You have full access to every management tool Central Hub offers. Use the sidebar to navigate, or jump straight into Users or Systems to get started.",
      isFinale: true,
    },
  ];
}
