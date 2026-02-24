"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import ProfileSettings from "@/components/profile/ProfileSettings";
import SecuritySettings from "@/components/profile/SecuritySettings";
import ProfileNotification from "@/components/profile/ProfileNotification";
import PreferencesSettings from "@/components/profile/PreferencesSettings";

export default function ProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Profile");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role="employee" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            className="p-2 h-auto text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
            onClick={() => router.push("/it_employee")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="py-4">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Profile & Settings
            </h2>
            <p className="text-muted-foreground text-gray-500 dark:text-gray-400">
              Manage your account preferences and security
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-white dark:bg-gray-950 rounded-lg shadow-sm p-1 mb-8 border border-gray-200 dark:border-gray-800 transition-colors">
          {["Profile", "Security", "Notifications", "Preferences"].map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? "default" : "ghost"}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 capitalize ${
                activeTab === tab
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              {tab}
            </Button>
          ))}
        </div>

        {/* Conditional Rendering of Components */}
        {activeTab === "Profile" && <ProfileSettings role="employee" />}
        {activeTab === "Security" && <SecuritySettings role="employee" />}
        {activeTab === "Notifications" && <ProfileNotification role="employee" />}
        {activeTab === "Preferences" && <PreferencesSettings role="employee" />}
    
      </main>
    </div>
  );
}