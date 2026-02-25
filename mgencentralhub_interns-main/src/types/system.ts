import { LucideIcon } from "lucide-react";

export type SystemType = "internal" | "external";
export type AccessLevel = "private" | "public";
export type Availability = "now" | "scheduled";

export interface System {
  comingSoonDate: string;
  id: string;
  title: string;
  description: string;
  icon_name: string;
  color: string;
  is_favorite?: boolean;
  created_at?: string;
  updated_at?: string;
  system_icon_url?: string | null // Add this.
  system_icon_path?: string | null;  // Add this
  category?: string;
  app_name?: string;
  app_url?: string;

  // 🧩 frontend aliases (still allowed for forms)


  // Optional module fields (for SystemModule editing)
  moduleId?: number;
  moduleCode?: string;
  moduleType?: "core" | "feature" | "admin";
  clientRoute?: string;
  adminRoute?: string;
  apiPrefix?: string;

  url: string;
  availability: Availability;
  iconUrl: string;
  isActive: boolean;
  isUnderMaintenance: boolean;

  // optional custom category name
  customCategoryName?: string;
  // Backend sometimes returns `category_name` or `category`.
  category_name?: string;

  // Access lists: backend mappings normalize to arrays; keep non-optional
  // to avoid needing guards everywhere in the UI.
  accessRoles: string[];
  accessDepartments: string[];
  department_names: string[];

  status: string;
  status_custom_label: string;
  status_description?: string | null;
}



export interface SystemWithIcon extends System {
  icon: LucideIcon;
}

export type Category = string | number;

export type NewCategoryResponse = {
  id: number;
  name: string;
};

export const CATEGORIES: Record<Category, { label: string; color: string }> = {
  HR: { label: "HR", color: "bg-blue-500" },
  Finance: { label: "Finance", color: "bg-green-500" },
  IT: { label: "IT", color: "bg-blue-400" },
  Sales: { label: "Sales", color: "bg-orange-500" },
  Marketing: { label: "Marketing", color: "bg-pink-500" },
  // Keeping 'Custom' as a technical placeholder category
  Custom: { label: "Other Access", color: "bg-gray-500" },
};

export interface SearchResult {
  id: string;
  name: string;
  description: string;
  category: string;
  // We use React.FC<any> to allow passing Lucide icons directly in the UI components
  icon: React.FC<any> | null;
  color: string;
  score?: number;
}

// =======================
// AI ASSISTANT TYPES
// =======================

export type AIAssistantMessageType = "text" | "systems" | "status";

export interface AIAssistantResponse {
  reply: string;
  type: AIAssistantMessageType;
  systems?: System[];
  statusSystem?: System;
  intent?:
  | "system_finder"
  | "system_status"
  | "onboarding"
  | "general_help"
  | "out_of_scope"
  | "error";
}

export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  type?: AIAssistantMessageType;
  systems?: System[];
  statusSystem?: System;
}
