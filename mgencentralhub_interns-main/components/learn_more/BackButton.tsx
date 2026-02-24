// ========== jerwin code - Updated BackButton to match Notifications/AllArticles style ==========
"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push("/")}
      className="h-10 w-10 flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      aria-label="Back to Home"
    >
      <ArrowLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
    </button>
  );
}
// ========== jerwin code end ==========