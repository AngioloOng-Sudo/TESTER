"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import SystemAccess from "@/components/SystemAccess";
import { systemsStore } from "@/src/lib/systemsStore";
import { useAuth } from "@/src/contexts/AuthContext";

export default function HREmployeePage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const router = useRouter();
  const { user } = useAuth();

  // jerwin code - SystemAccess handles favorite toggling internally
  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    // SystemAccess already handles everything internally with optimistic updates
    console.log("ℹ️ HR Employee: SystemAccess handles favorite toggle internally");
  };
  // jerwin code end

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role="hr_employee" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        {/* jerwin code */}
        {/* REMOVED:
        <FavoriteSystems
          role="hr_employee"
          onToggleFavorite={handleToggleFavorite}
          refreshTrigger={refreshTrigger}
        />
        */}
        {/* jerwin code end */}

        <SystemAccess
          role="hr_employee"
          currentUserId={Number(user?.id)}
          userDepartment={(user as any)?.department?.name}
          onToggleFavorite={handleToggleFavorite}
          refreshTrigger={refreshTrigger}
          onOpenAddModal={() => { }}
        />
      </main>
    </div>
  );
}
