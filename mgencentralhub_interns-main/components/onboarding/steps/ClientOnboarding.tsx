// components/onboarding/steps/ClientOnboarding.tsx

import {
  Building2,
  FileSearch,
  MessageSquare,
  Rocket,
} from "lucide-react";
import { OnboardingStep } from "./EmployeeOnboarding";

export function getClientSteps(firstName: string): OnboardingStep[] {
  return [
    {
      id: "welcome",
      icon: <Building2 className="w-7 h-7" />,
      accentColor: "#0ea5e9",
      headline: `Welcome to Central Hub,\n${firstName}.`,
      subline: "Your client portal is ready.",
      body: "Central Hub is your dedicated portal for tracking requests, viewing updates, and staying connected with our team. Here's a quick overview.",
    },
    {
      id: "requests",
      icon: <FileSearch className="w-7 h-7" />,
      accentColor: "#6366f1",
      headline: "Track Your Requests",
      subline: "Full request visibility.",
      body: "Submit and monitor service requests in real time. Each request shows status, timeline, and who's working on it — so you're never left guessing.",
    },
    {
      id: "support",
      icon: <MessageSquare className="w-7 h-7" />,
      accentColor: "#10b981",
      headline: "Reach Us Anytime",
      subline: "Direct communication channel.",
      body: "Use the built-in messaging and support tools to contact our team directly. Ask questions, share documents, and get updates without switching tools.",
    },
    {
      id: "finish",
      icon: <Rocket className="w-7 h-7" />,
      accentColor: "#0ea5e9",
      headline: "You're Good to Go.",
      subline: "Everything you need is right here.",
      body: "Your portal is set up and ready. Browse your dashboard, submit a request, or reach out to our team — we're here to help.",
      isFinale: true,
    },
  ];
}
