"use client";

import { LayoutGrid, List, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SystemAccessRole } from "@/src/hooks/useSystemAccess";

interface SystemAccessControlsProps {
  role: SystemAccessRole;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  onAddSystem: () => void;
  onAddPersonalSystem: () => void;
}

export function SystemAccessControls({
  role,
  viewMode,
  onViewModeChange,
  onAddSystem,
  onAddPersonalSystem,
}: SystemAccessControlsProps) {
  const showAdminControls = role === "admin";

  return (
    <div
      className={`flex flex-row gap-3 w-full sm:w-auto items-center ${
        !showAdminControls ? "justify-center sm:justify-start" : ""
      }`}
    >
      {/* View mode toggle */}
      <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-md p-1 shrink-0">
        <button
          onClick={() => onViewModeChange("grid")}
          className={`flex items-center justify-center px-3 py-1.5 sm:p-2 rounded text-sm font-medium transition-all ${
            viewMode === "grid"
              ? "bg-white shadow dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
          title="Card View"
        >
          <LayoutGrid size={16} />
        </button>
        <button
          onClick={() => onViewModeChange("list")}
          className={`flex items-center justify-center px-3 py-1.5 sm:p-2 rounded text-sm font-medium transition-all ${
            viewMode === "list"
              ? "bg-white shadow dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
          title="List View"
        >
          <List size={16} />
        </button>
      </div>

      {/* Add buttons (role-specific) */}
      {role === "admin" && (
        <Button
          className="bg-blue-500 hover:bg-blue-600 text-white flex-1 sm:w-auto"
          onClick={onAddSystem}
        >
          <Plus className="h-4 w-4 mr-2" /> Add System
        </Button>
      )}

      {role === "employee" && (
        <Button
          className="bg-blue-600 hover:bg-blue-700 text-white flex-1 sm:w-auto"
          onClick={onAddPersonalSystem}
        >
          <Plus className="h-4 w-4 mr-2" /> Add Personal System
        </Button>
      )}
    </div>
  );
}
