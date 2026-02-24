// components/onboarding/spotlight/tourSteps.ts

export type StepPlacement = "top" | "bottom" | "left" | "right" | "center";

export type StepAction =
  | { type: "none" }
  | { type: "pulse-element"; selector: string }        // CSS outline pulse on element
  | { type: "open-chatbot" }                           // fires TourBridge.openChatbot()
  | { type: "open-quick-help" }                        // fires TourBridge.openQuickHelp()
  | { type: "click-element"; selector: string };       // actually clicks a DOM element

export interface TourStep {
  id: string;
  // CSS selector for the element to spotlight. null = centered modal.
  selector: string | null;
  // Extra padding around the spotlight cutout
  padding: number;
  // Which side to show the tooltip on (auto-falls back if no space)
  placement: StepPlacement;
  // Small badge text
  badge: string;
  // Accent colour for this step
  accentColor: string;
  // Headline text
  headline: string;
  // Body text
  body: string;
  // Whether to scroll the element into view before spotlighting
  scrollIntoView: boolean;
  // Optional action to perform when this step becomes active
  onEnter?: StepAction;
}

export type TourRole = "employee" | "admin" | "client";

// ─── EMPLOYEE TOUR ──────────────────────────────────────────────────────────

export function getEmployeeTourSteps(firstName: string): TourStep[] {
  return [
    // ── 0. Welcome ──────────────────────────────────────────────────────────
    {
      id: "welcome",
      selector: null,
      padding: 0,
      placement: "center",
      accentColor: "#6366f1",
      badge: "Welcome",
      headline: `Hey ${firstName}, welcome to Central Hub 👋`,
      body: "This 30-second tour will walk you through your dashboard so you know exactly where everything lives. Skip anytime with Escape.",
      scrollIntoView: false,
    },

    // ── 1. Stats cards ──────────────────────────────────────────────────────
    {
      id: "stats-cards",
      selector: '[data-tour="stats-cards"]',
      padding: 12,
      placement: "bottom",
      accentColor: "#0ea5e9",
      badge: "Live Stats",
      headline: "Your system health at a glance.",
      body: "These three cards show how many systems your department has, how many are active right now, and how many are offline.",
      scrollIntoView: true,
    },

    // ── 2. Favourites section ────────────────────────────────────────────────
    {
      id: "favorites",
      selector: '[data-tour="favorites-section"]',
      padding: 14,
      placement: "bottom",
      accentColor: "#f59e0b",
      badge: "Favourites",
      headline: "Pin your most-used tools here.",
      body: "Star any system card and it jumps up to this section. Your favourites always appear first so you're one click away from the tools you use daily.",
      scrollIntoView: true,
    },

    // ── 3. Spotlight the star button on the first system card ───────────────
    {
      id: "star-a-system",
      selector: '[data-tour="system-grid"] [data-tour="system-card"]:first-child [data-tour="star-btn"]',
      padding: 8,
      placement: "bottom",
      accentColor: "#f59e0b",
      badge: "Try It",
      headline: "Click the ★ to favourite a system.",
      body: "That yellow star button appears on hover for every card. Click it and the system pins to your Favourites section above.",
      scrollIntoView: true,
      onEnter: {
        type: "pulse-element",
        selector:
          '[data-tour="system-grid"] [data-tour="system-card"]:first-child [data-tour="star-btn"]',
      },
    },

    // ── 4. System grid ──────────────────────────────────────────────────────
    {
      id: "system-grid",
      selector: '[data-tour="system-grid"]',
      padding: 16,
      placement: "top",
      accentColor: "#0ea5e9",
      badge: "System Access",
      headline: "All your department's tools live here.",
      body: "Every system assigned to your department shows up in this grid. Click any card to open that system in a new tab. You can also switch to list view with the toggle above.",
      scrollIntoView: true,
    },

    // ── 5. Filters ───────────────────────────────────────────────────────────
    {
      id: "filters",
      selector: '[data-tour="system-filters"]',
      padding: 10,
      placement: "bottom",
      accentColor: "#8b5cf6",
      badge: "Filters",
      headline: "Find systems fast.",
      body: "These filter chips let you narrow down by department or category. Click any chip to filter the grid below it.",
      scrollIntoView: false,
    },

    // ── 6. Quick Help button ─────────────────────────────────────────────────
    {
      id: "quick-help",
      selector: '[data-tour="quick-help-btn"]',
      padding: 10,
      placement: "bottom",
      accentColor: "#10b981",
      badge: "Quick Help",
      headline: "Instant AI-powered prompts.",
      body: "Click this button for a menu of pre-written questions. Pick one and Microbot answers it immediately — no typing needed.",
      scrollIntoView: true,
      onEnter: {
        type: "pulse-element",
        selector: '[data-tour="quick-help-btn"]',
      },
    },

    // ── 7. Open Microbot ─────────────────────────────────────────────────────
    {
      id: "microbot",
      selector: '[data-tour="microbot-fab"]',
      padding: 14,
      placement: "top",
      accentColor: "#10b981",
      badge: "Microbot AI",
      headline: "Meet Microbot — your always-on assistant.",
      body: "This floating button opens your AI system assistant. Ask it anything: which systems your team uses, whether something is down, or how to get access to a tool.",
      scrollIntoView: false,
      onEnter: { type: "open-chatbot" },
    },

    // ── 8. Finish ────────────────────────────────────────────────────────────
    {
      id: "finish",
      selector: null,
      padding: 0,
      placement: "center",
      accentColor: "#6366f1",
      badge: "You're ready",
      headline: "Dashboard tour complete 🚀",
      body: "You know where everything lives. Star your favourites, use the filter chips to find systems fast, and open Microbot anytime you need help.",
      scrollIntoView: false,
    },
  ];
}

// ─── ADMIN TOUR ──────────────────────────────────────────────────────────────

export function getAdminTourSteps(firstName: string): TourStep[] {
  return [
    {
      id: "welcome",
      selector: null,
      padding: 0,
      placement: "center",
      accentColor: "#8b5cf6",
      badge: "Welcome",
      headline: `Welcome back, ${firstName}.`,
      body: "Quick admin console orientation. Skip anytime with Escape.",
      scrollIntoView: false,
    },
    {
      id: "stats-cards",
      selector: '[data-tour="stats-cards"]',
      padding: 12,
      placement: "bottom",
      accentColor: "#0ea5e9",
      badge: "Analytics",
      headline: "Organisation-wide system health.",
      body: "Total systems, active count, and inactive count across your entire organisation — not just one department.",
      scrollIntoView: true,
    },
    {
      id: "system-grid",
      selector: '[data-tour="system-grid"]',
      padding: 16,
      placement: "top",
      accentColor: "#0ea5e9",
      badge: "System Management",
      headline: "All systems, all departments.",
      body: "As admin you see every system across all departments — active, inactive, and maintenance. Drag cards between sections to change their status.",
      scrollIntoView: true,
    },
    {
      id: "controls",
      selector: '[data-tour="system-controls"]',
      padding: 10,
      placement: "bottom",
      accentColor: "#f59e0b",
      badge: "Controls",
      headline: "Add and manage systems.",
      body: "Use the Add System button to create new entries, or toggle between grid and list view.",
      scrollIntoView: false,
    },
    {
      id: "filters",
      selector: '[data-tour="system-filters"]',
      padding: 10,
      placement: "bottom",
      accentColor: "#8b5cf6",
      badge: "Filters",
      headline: "Filter by department.",
      body: "Admin filter chips include every department so you can quickly view any team's system inventory.",
      scrollIntoView: false,
    },
    {
      id: "finish",
      selector: null,
      padding: 0,
      placement: "center",
      accentColor: "#8b5cf6",
      badge: "Let's go",
      headline: "Console tour done. 💪",
      body: "Full control is yours. Use the sidebar to navigate between Users, Systems, and Reports.",
      scrollIntoView: false,
    },
  ];
}

// ─── CLIENT TOUR ─────────────────────────────────────────────────────────────

export function getClientTourSteps(firstName: string): TourStep[] {
  return [
    {
      id: "welcome",
      selector: null,
      padding: 0,
      placement: "center",
      accentColor: "#0ea5e9",
      badge: "Welcome",
      headline: `Welcome, ${firstName}.`,
      body: "Let's take 30 seconds to show you around your client portal.",
      scrollIntoView: false,
    },
    {
      id: "system-grid",
      selector: '[data-tour="system-grid"]',
      padding: 16,
      placement: "top",
      accentColor: "#6366f1",
      badge: "Your Portal",
      headline: "Your services and tools.",
      body: "This grid shows every system and resource available to your account. Click any card to open it.",
      scrollIntoView: true,
    },
    {
      id: "microbot",
      selector: '[data-tour="microbot-fab"]',
      padding: 14,
      placement: "top",
      accentColor: "#10b981",
      badge: "Support",
      headline: "Get help instantly.",
      body: "Tap this button to open our AI assistant. Ask about your services, check status, or get help with access.",
      scrollIntoView: false,
      onEnter: { type: "open-chatbot" },
    },
    {
      id: "finish",
      selector: null,
      padding: 0,
      placement: "center",
      accentColor: "#0ea5e9",
      badge: "You're ready",
      headline: "Portal tour complete. ✓",
      body: "Everything you need is right here. Reach out to our team anytime via the support button.",
      scrollIntoView: false,
    },
  ];
}

export function getTourSteps(role: TourRole, firstName: string): TourStep[] {
  if (role === "admin") return getAdminTourSteps(firstName);
  if (role === "client") return getClientTourSteps(firstName);
  return getEmployeeTourSteps(firstName);
}
