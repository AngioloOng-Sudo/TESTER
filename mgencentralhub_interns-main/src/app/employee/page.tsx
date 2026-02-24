// app/employee/page.tsx
"use client";

import { useState, useEffect } from "react";
import { EmployeeRoute } from "../../components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import SystemAccess from "@/components/system-access/SystemAccess";
import EmployeeBreadcrumb from "@/components/employee/EmployeeBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import { useAuth } from "../../contexts/AuthContext";
import { useTourBridge } from "@/components/onboarding/spotlight/SpotlightTourProvider";
import {
  Info,
  MessageSquare,
  Bot,
  Wrench,
  CheckCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmployeeChatbotWidget } from "@/components/ai/EmployeeChatbotWidget";
import type { System } from "@/src/types/system";
import api from "@/src/lib/api";

interface Employee {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  department?: {
    id: number;
    name: string;
    slug: string;
  };
  role?: string;
}

interface HelpPrompt {
  id: string;
  text: string;
  category: "quick" | "maintenance" | "onboarding";
}

function EmployeeDashboardContent() {
  useBreadcrumb("Dashboard");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { user } = useAuth();
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState<string>("");

  // ── Tour bridge: register chatbot + quick-help openers ──────────────────
  const { registerChatbotOpener, registerQuickHelpOpener } = useTourBridge();

  useEffect(() => {
    // Lets the tour programmatically open/close Microbot
    registerChatbotOpener(setIsChatbotOpen);
  }, [registerChatbotOpener]);

  useEffect(() => {
    // Lets the tour open the Quick Help dropdown
    registerQuickHelpOpener(() => setIsDropdownOpen(true));
  }, [registerQuickHelpOpener]);
  // ────────────────────────────────────────────────────────────────────────

  const employee = user as Employee | null;

  const helpPrompts: HelpPrompt[] = [
    { id: "q1", text: "What systems does my department use?", category: "quick" },
    { id: "q2", text: "Show me systems for [your role]", category: "quick" },
    { id: "q3", text: "Is [system name] working?", category: "quick" },
    { id: "m1", text: "What systems are under maintenance?", category: "maintenance" },
    { id: "m2", text: "Is [system] available?", category: "maintenance" },
    { id: "m3", text: "Show me all active systems", category: "maintenance" },
    { id: "o1", text: "What systems should I use?", category: "onboarding" },
    { id: "o2", text: "How do I access [system]?", category: "onboarding" },
    { id: "o3", text: "What does [department] use?", category: "onboarding" },
  ];

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    console.log("ℹ️ Employee: SystemAccess handles favorite toggle internally");
  };

  const handlePromptClick = (promptText: string) => {
    setInitialPrompt(promptText);
    setIsDropdownOpen(false);
    setIsChatbotOpen(true);
    setTimeout(() => setInitialPrompt(""), 100);
  };

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getUserDisplayName = () => {
    const userAny = user as any;
    if (userAny?.first_name) return userAny.first_name;
    if (employee?.firstName) return employee.firstName;
    if (employee?.fullName) return employee.fullName.split(" ")[0];
    return "Employee";
  };

  const getUserDepartmentSlug = () => {
    const userAny = user as any;
    if (userAny?.department?.slug) return userAny.department.slug;
    if (userAny?.department_slug) return userAny.department_slug;
    if (employee?.department?.slug) return employee.department.slug;
    return undefined;
  };

  const testApiConnection = async () => {
    console.log("🧪 Testing API connection...");
    const token = localStorage.getItem("accessToken");
    console.log("Token exists:", !!token);
    try {
      const response = await api.get("/auth/me/");
      console.log("✅ Auth check successful:", response.data);
    } catch (error) {
      console.error("❌ Auth check failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role="employee" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <EmployeeBreadcrumb className="mb-4" />

        {/* Welcome Message */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 items-center text-center sm:text-left">
            <div className="flex items-center gap-3 flex-col sm:flex-row">
              <div className="flex flex-col items-center sm:items-start">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {getWelcomeMessage()}, {getUserDisplayName()}!
                  </h1>
                  <div className="hidden sm:flex relative group items-center">
                    <Info className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-help transition-colors" />
                    <div className="absolute left-full ml-2 w-max px-3 py-1.5 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                      Access your assigned systems and applications
                      <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-800"></div>
                    </div>
                  </div>
                </div>
                {employee?.department && (
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="department" className="text-xs">
                      {employee.department.name} Department
                    </Badge>
                    {employee?.role && (
                      <Badge variant="secondary" className="text-xs">
                        {employee.role}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Help Dropdown
                ── data-tour="quick-help-btn" is what the tour spotlights ── */}
            <div className="relative w-full sm:w-auto flex justify-center sm:justify-end">
              <Button
                data-tour="quick-help-btn"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                variant="confirm"
              >
                <Bot className="h-4 w-4" />
                Quick Help
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
                />
              </Button>

              {isDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-screen max-w-md sm:w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 max-h-[70vh] sm:max-h-96 overflow-y-auto">
                  <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                      Quick Help Prompts
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Click any prompt to ask Microbot
                    </p>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    <div className="px-3 py-2">
                      <div className="flex items-center gap-2 mb-2">
                        <Info className="h-4 w-4 text-blue-500" />
                        <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                          Quick Help
                        </h4>
                      </div>
                      {helpPrompts
                        .filter((p) => p.category === "quick")
                        .map((prompt) => (
                          <button
                            key={prompt.id}
                            onClick={() => handlePromptClick(prompt.text)}
                            className="w-full text-left px-3 py-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors mb-1 group"
                          >
                            <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                              • {prompt.text}
                            </span>
                          </button>
                        ))}
                    </div>

                    <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Wrench className="h-4 w-4 text-amber-500" />
                        <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                          Maintenance Status
                        </h4>
                      </div>
                      {helpPrompts
                        .filter((p) => p.category === "maintenance")
                        .map((prompt) => (
                          <button
                            key={prompt.id}
                            onClick={() => handlePromptClick(prompt.text)}
                            className="w-full text-left px-3 py-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors mb-1 group"
                          >
                            <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                              • {prompt.text}
                            </span>
                          </button>
                        ))}
                    </div>

                    <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                          Onboarding Help
                        </h4>
                      </div>
                      {helpPrompts
                        .filter((p) => p.category === "onboarding")
                        .map((prompt) => (
                          <button
                            key={prompt.id}
                            onClick={() => handlePromptClick(prompt.text)}
                            className="w-full text-left px-3 py-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors mb-1 group"
                          >
                            <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                              • {prompt.text}
                            </span>
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Systems Section */}
        <div className="mb-8">
          <SystemAccess
            role="employee"
            currentUserId={Number(employee?.id)}
            userDepartment={getUserDepartmentSlug()}
            onToggleFavorite={handleToggleFavorite}
            refreshTrigger={refreshTrigger}
            onOpenAddModal={() => {}}
          />
        </div>
      </main>

      {/* Microbot — the outer wrapper gets data-tour="microbot-fab" 
          so the tour can spotlight the floating button */}
      <EmployeeChatbotWidget
        isOpen={isChatbotOpen}
        onToggle={setIsChatbotOpen}
        initialInput={initialPrompt}
      />
    </div>
  );
}

export default function EmployeePage() {
  return (
    <EmployeeRoute>
      <EmployeeDashboardContent />
    </EmployeeRoute>
  );
}
