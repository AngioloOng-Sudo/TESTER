// components/onboarding/steps/EmployeeOnboarding.tsx

import {
  LayoutGrid,
  Star,
  Bot,
  Rocket,
  Sparkles,
} from "lucide-react";
import { ReactNode } from "react";

export interface OnboardingStep {
  id: string;
  icon: ReactNode;
  accentColor: string;
  headline: string;
  subline: string;
  body: string;
  illustration?: ReactNode;
  isFinale?: boolean;
}

export function getEmployeeSteps(firstName: string): OnboardingStep[] {
  return [
    {
      id: "welcome",
      icon: <Sparkles className="w-7 h-7" />,
      accentColor: "#6366f1",
      headline: `Welcome to Central Hub,\n${firstName}.`,
      subline: "Your command center is ready.",
      body: "Everything your team relies on — systems, tools, and support — lives in one place. Let's take a quick tour so you know exactly where to go.",
    },
    {
      id: "system-access",
      icon: <LayoutGrid className="w-7 h-7" />,
      accentColor: "#0ea5e9",
      headline: "Your Systems, At a Glance",
      subline: "The System Access grid.",
      body: "Your dashboard shows every system and tool assigned to your department. Click any card to open it directly. New systems appear here automatically as your team gets access.",
    },
    {
      id: "favorites",
      icon: <Star className="w-7 h-7" />,
      accentColor: "#f59e0b",
      headline: "Pin What Matters Most",
      subline: "Star systems to fast-track them.",
      body: "Hit the star icon on any system card to mark it as a favourite. Starred systems float to the top of your grid so the tools you use daily are always front and centre.",
    },
    {
      id: "microbot",
      icon: <Bot className="w-7 h-7" />,
      accentColor: "#10b981",
      headline: "Meet Microbot, Your AI Assistant",
      subline: "Instant answers, zero waiting.",
      body: "Tap 'Quick Help' anytime to open Microbot — your built-in AI assistant. Ask about system status, how to access tools, maintenance windows, or anything else about your tech stack.",
    },
    {
      id: "finish",
      icon: <Rocket className="w-7 h-7" />,
      accentColor: "#6366f1",
      headline: "You're All Set.",
      subline: "Time to get to work.",
      body: "Your dashboard is live and your systems are ready. Remember: star your favourites, use Microbot when you're stuck, and check back as new tools get added to your department.",
      isFinale: true,
    },
  ];
}
