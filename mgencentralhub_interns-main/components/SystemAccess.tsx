"use client";

import { createPortal } from "react-dom";
import { useEffect, useMemo, useState, useRef, useCallback, useLayoutEffect } from "react";
import {
  Plus,
  LayoutGrid,
  List,
  Layers,
  Star,
  Move,
  ArrowDownToLine,
  FolderOpen,
  CalendarClock,
  Hammer,
  Code,
  Shield,
  MessageSquare,
  Briefcase,
  Users,
  CreditCard,
  Server,
  ShoppingCart,
  Megaphone,
  Edit,
  Trash2,
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, Variants, PanInfo } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/src/hooks/use-toast";
import SystemCard from "@/components/SystemCard";
import ComingSoonCard from "@/components/ComingSoonCard";
import SystemStatsCards from "@/components/SystemStatsCards";
import { ICON_MAP } from "@/src/lib/icons";
import { System, Category, CATEGORIES } from "@/src/types/system";
import { Employee } from "@/src/types/employee";
import api from "@/src/lib/api";
import type { PersonalSystemSubmitData }
  from "@/components/employee/AddPersonalSystemModal";
import EditModuleModal, { ModuleUpdateData }
  from "@/components/admin/EditModuleModal";

// Import modals
import AddSystemModal from "@/components/admin/AddSystemModal";
import AddPersonalSystemModal from "@/components/employee/AddPersonalSystemModal";
import EditSystemModal from "@/components/admin/EditSystemModal";
import EditPersonalSystemModal, {
  PersonalSystemUpdateData
} from "@/components/employee/EditPersonalSystemModal";

// --- CONFIGURATION ---
const DROP_BUFFER = 60;
const SCROLL_THRESHOLD = 150;
const SCROLL_SPEED = 10;

// -- FOR PAGINATION -- //
const LIST_PAGE_SIZE = 5;
const MOBILE_GRID_PAGE_SIZE = 2;

// --- CONSTANTS ---
const SCROLLBAR_STYLES =
  "[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:black/50 [&::-webkit-scrollbar-thumb]:rounded-full";

// --- TYPE DEFINITION ---
interface ExtendedSystem extends Omit<System, "comingSoonDate" | "iconUrl"> {
  rawStatus: "active" | "inactive" | "maintenance" | "scheduled";
  comingSoonDate: string;
  iconUrl: string;
  isUnderMaintenance: boolean;
  moduleId?: number;
  moduleCode?: string;
  moduleType?: "core" | "feature" | "admin";
  clientRoute?: string;
  adminRoute?: string;
  apiPrefix?: string;
  // 🔒 OWNERSHIP FIELDS
  is_personal?: boolean;
  owner_employee_id?: number;
}

interface SystemAccessProps {
  role: "admin" | "employee" | "it_employee" | "hr_employee";
  currentUserId?: number;
  userDepartment?: string | null;
  onEditSystem?: (system: System) => void;
  onDeleteSystem?: (id: string) => void;
  refreshTrigger?: number;
  onToggleFavorite?: (id: string, isFavorite: boolean) => void;
  onModuleToggle?: (moduleCode: string, isActive: boolean) => void;
  onOpenAddModal: () => void;
}


// --- PAGINATION HOOK ---
function usePagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [items.length, totalPages, page]);

  const paginatedItems = items.slice((page - 1) * pageSize, page * pageSize);
  return { page, setPage, totalPages, paginatedItems };
}

// --- DOTTED PAGINATION CONTROLS (GRID VIEW) ---
function DottedPaginationControls({
  page,
  totalPages,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-6 pt-4 pb-2 md:hidden">
      <button
        onClick={onPrev}
        disabled={page === 1}
        className="flex items-center justify-center w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <ChevronLeft size={18} />
      </button>

      <div className="flex items-center gap-2">
        {Array.from({ length: totalPages }).map((_, i) => (
          <span
            key={i}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              page === i + 1
                ? "w-6 bg-blue-600"
                : "w-2.5 bg-gray-300 dark:bg-gray-600"
            }`}
          />
        ))}
      </div>

      <button
        onClick={onNext}
        disabled={page === totalPages}
        className="flex items-center justify-center w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

// --- LIST PAGINATION CONTROLS (LIST VIEW) ---
function PaginationControls({
  page, totalPages, onPrev, onNext, totalItems, pageSize,
}: {
  page: number; totalPages: number; onPrev: () => void;
  onNext: () => void; totalItems: number; pageSize: number;
}) {
  if (totalItems === 0 || totalPages <= 1) return null; // Hide if no items or only 1 page

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
      <span className="text-xs text-gray-500 dark:text-gray-400">
        {start}–{end} of {totalItems}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={onPrev}
          disabled={page === 1 || totalPages <= 1}
          className="flex items-center justify-center w-7 h-7 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronLeft size={14} />
        </button>

        {getPageNumbers().map((p, i) =>
          p === "..." ? (
            <span
              key={`ellipsis-${i}`}
              className="flex items-center justify-center w-7 h-7 text-xs text-gray-400"
            >
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => {
                const diff = (p as number) - page;
                if (diff > 0) for (let x = 0; x < diff; x++) onNext();
                else if (diff < 0) for (let x = 0; x < -diff; x++) onPrev();
              }}
              className={`flex items-center justify-center w-7 h-7 rounded-md border text-xs font-medium transition-colors ${p === page
                ? "bg-blue-600 border-blue-600 text-white"
                : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={onNext}
          disabled={page === totalPages || totalPages <= 1}
          className="flex items-center justify-center w-7 h-7 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

const SKELETON_STYLE = { animationDuration: "5s" };

// --- SKELETONS ---
const SkeletonCard = () => (
  <div className="flex flex-col border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-gray-900/50 shadow-sm h-full">
    <div className="flex items-start justify-between mb-4">
      <div
        className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-800 animate-pulse"
        style={SKELETON_STYLE}
      />
      <div
        className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse"
        style={SKELETON_STYLE}
      />
    </div>
    <div className="space-y-3 mb-6 flex-grow">
      <div
        className="h-5 w-3/4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
        style={SKELETON_STYLE}
      />
      <div
        className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
        style={SKELETON_STYLE}
      />
      <div
        className="h-4 w-2/3 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
        style={SKELETON_STYLE}
      />
    </div>
    <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-auto flex justify-between">
      <div
        className="h-6 w-20 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse"
        style={SKELETON_STYLE}
      />
      <div
        className="h-6 w-16 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
        style={SKELETON_STYLE}
      />
    </div>
  </div>
);

const SkeletonListRow = () => (
  <div className="border-b border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between">
    <div className="flex items-center gap-4 w-1/3">
      <div
        className="w-8 h-8 rounded bg-gray-200 dark:bg-gray-800 animate-pulse"
        style={SKELETON_STYLE}
      />
      <div
        className="h-4 w-3/4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
        style={SKELETON_STYLE}
      />
    </div>
    <div
      className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
      style={SKELETON_STYLE}
    />
    <div
      className="h-6 w-20 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse"
      style={SKELETON_STYLE}
    />
    <div
      className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
      style={SKELETON_STYLE}
    />
    <div
      className="w-6 h-6 rounded bg-gray-200 dark:bg-gray-800 animate-pulse"
      style={SKELETON_STYLE}
    />
  </div>
);

const SkeletonFilterPill = () => (
  <div
    className="h-8 w-24 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse"
    style={SKELETON_STYLE}
  />
);

const formatStatusText = (status: string): string => {
  if (!status) return "";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

// FAST DRAG CONFIGURATION
const DRAG_TRANSITION = { bounceStiffness: 600, bounceDamping: 20 };

// Helper function to check if user can edit/delete a system
const canEditSystem = (
  system: ExtendedSystem,
  currentUserId: number | undefined,
  role: "admin" | "employee" | "it_employee" | "hr_employee"
): boolean => {
  if (role === "admin") return true;
  if (system.is_personal && system.owner_employee_id === currentUserId) {
    return true;
  }
  return false;
};

export default function SystemAccess({
  role,
  currentUserId,
  userDepartment,
  refreshTrigger,
  onToggleFavorite: onToggleFavoriteCallback,
  onOpenAddModal,
  onModuleToggle,
}: SystemAccessProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [showExtraFilters, setShowExtraFilters] = useState(false);
  const [maxExtraVisible, setMaxExtraVisible] = useState<number>(Infinity);
  const [allSystems, setAllSystems] = useState<ExtendedSystem[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Array<{ id: number; name: string; slug: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ExtendedSystem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [optimisticUpdates, setOptimisticUpdates] = useState<
    Record<string, boolean>
  >({});

  // Modal states
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showPersonalModal, setShowPersonalModal] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<ExtendedSystem | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);


  const favoritesContainerRef = useRef<HTMLDivElement>(null);
  const favoritesDropZoneRef = useRef<HTMLDivElement>(null);
  const mainListRef = useRef<HTMLDivElement>(null);
  const maintenanceSectionRef = useRef<HTMLDivElement>(null);
  const inactiveSectionRef = useRef<HTMLDivElement>(null);
  const filtersRowRef = useRef<HTMLDivElement>(null);
  const filtersMeasureRef = useRef<HTMLDivElement>(null);



  const scrollFrameRef = useRef<number | null>(null);
  const isFetchingRef = useRef(false);
  const isFetchingFavoritesRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [draggingSource, setDraggingSource] = useState<
    "list" | "favorites" | "maintenance" | "scheduled" | "inactive" | null
  >(null);

  const [isOverFavorites, setIsOverFavorites] = useState(false);
  const [isOverMainList, setIsOverMainList] = useState(false);
  const [isOverMaintenance, setIsOverMaintenance] = useState(false);
  const [isOverInactive, setIsOverInactive] = useState(false);

  const { toast } = useToast();

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await api.get("/auth/departments/");
      setDepartments(response.data);
    } catch (error) {
      console.error("❌ Failed to fetch departments:", error);
    }
  }, []);

  const fetchAllSystems = useCallback(async (silent = false) => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;

    try {
      if (!silent) {
        setIsLoading(true);
      }
      const [appsResponse, modulesResponse] = await Promise.all([
        api.get("/inventory/apps/"),
        api.get("/inventory/modules/").catch(() => ({ data: [] })),
      ]);

      const appsMappedData: ExtendedSystem[] = appsResponse.data
        .map((app: any) => {
          const isLive = app.status === "active";
          let rawStatus: "active" | "inactive" | "maintenance" | "scheduled";

          if (app.status === "maintenance" || app.is_under_maintenance) {
            rawStatus = "maintenance";
          } else if (app.status === "scheduled" && app.scheduled_at) {
            rawStatus = "scheduled";
          } else {
            rawStatus = app.status == "others" ? app.status_custom_label : app.status;
          }

          return {
            id: app.id.toString(),
            title: app.app_name,
            description: app.description,
            category: app.category_name,
            icon_name: app.icon_name,
            color: app.color,
            url: app.app_url,
            is_favorite: false,
            systemType: "internal",
            accessLevel: "private",
            availability: rawStatus === "active" ? "now" : "scheduled",
            iconUrl: app.system_icon_url || app.system_logo || "",
            isActive: rawStatus === "active",
            created_at: app.created_at,
            updated_at: app.updated_at,
            isUnderMaintenance: app.is_under_maintenance || rawStatus === "maintenance",
            rawStatus: rawStatus,
            accessDepartments: app.allowed_departments ?? [],
            department_names: app.department_names ?? [],
            comingSoonDate: app.scheduled_at
              ? new Date(app.scheduled_at).toLocaleDateString()
              : "",
            is_personal: app.is_personal || false,
            owner_employee_id: app.owner_employee_id || null,
            status: app.status,
            status_custom_label: app.status_custom_label,
            status_description: app.status_description ?? "",
          };
        });

      const modulesMappedData: ExtendedSystem[] = (modulesResponse.data || [])
        .filter((module: any) => role === "admin")
        .map((module: any) => ({
          id: `module_${module.code}`,
          moduleId: module.id,
          moduleCode: module.code,
          moduleType: module.module_type,
          title: module.name,
          description: module.description,
          category: module.category || "System Modules",
          icon_name: module.icon_name || "Package",
          color: module.color,
          url: "",
          is_favorite: false,
          systemType: "internal",
          accessLevel: "private",
          availability: module.is_active ? "now" : "scheduled",
          system_icon_url: module.system_icon_url || "",
          system_icon_path: module.system_icon_path || null,
          iconUrl: module.system_icon_url || "",
          isActive: module.is_active,
          created_at: module.created_at,
          updated_at: module.updated_at,
          isUnderMaintenance: !module.is_active,
          rawStatus: module.is_active ? "active" : "maintenance",
          comingSoonDate: "",
          clientRoute: module.client_route || "",
          adminRoute: module.admin_route || "",
          apiPrefix: module.api_prefix || "",
          is_personal: false,
          owner_employee_id: null,
          status: module.status,
          status_custom_label: module.status_custom_label,
          status_description: module.status_description ?? "",
        }));

      const mappedData = [...appsMappedData, ...modulesMappedData];
      setAllSystems(mappedData);
    } catch (error) {
      console.error("❌ Failed to fetch systems:", error);
    } finally {
      isFetchingRef.current = false;
      if (!silent) {
        setTimeout(() => setIsLoading(false), 500);
      }
    }
  }, [role]);

const handleEditPersonalSystem = async (
  id: string,
  data: PersonalSystemUpdateData
) => {
  try {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    const payload = {
      app_name: data.title,
      app_url: data.url,
      description: data.description,
      icon_name: data.icon_name,
      color: data.color,
      system_icon_url: data.system_icon_url ?? null,
      system_icon_path: data.system_icon_path ?? null,
      isActive: data.isActive,
      isUnderMaintenance: data.isUnderMaintenance,
    };

    await api.patch(`/inventory/apps/${id}/`, payload);

      toast({
        title: "Success",
        description: "Personal system updated successfully.",
      });

      await fetchAllSystems();

      setIsEditModalOpen(false);
      setSelectedSystem(null);
    } catch (err: any) {
      console.error("❌ Failed to update personal system:", err?.response?.data || err);
      toast({
        title: "Error",
        description: "Failed to update personal system.",
        variant: "destructive",
      });
      throw err;
    }
  };

  const handleDeletePersonalSystem = async (id: string) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      await api.delete(`/inventory/apps/${id}/`);

      toast({
        title: "Success",
        description: "Personal system deleted successfully.",
      });

      await fetchAllSystems();
    } catch (err: any) {
      console.error("❌ Failed to delete personal system:", err?.response?.data || err);
      toast({
        title: "Error",
        description: "Failed to delete personal system.",
        variant: "destructive",
      });
      throw err;
    }
  };

  const handleEditModule = async (
    module: ExtendedSystem,
    data: ModuleUpdateData
  ) => {
    try {
      await api.patch(
        `/inventory/modules/${module.moduleId}/`,
        data
      );

      toast({
        title: "Success",
        description: "Module updated successfully.",
      });

      await fetchAllSystems();
      setIsEditModalOpen(false);
      setSelectedSystem(null);
    } catch (err: any) {
      console.error("❌ Failed to update module:", err?.response?.data || err);
      toast({
        title: "Error",
        description: "Failed to update module.",
        variant: "destructive",
      });
      throw err;
    }
  };

  const handleEditSystem = (system: System) => {
    const extendedSystem = system as ExtendedSystem;
    setSelectedSystem(extendedSystem);
    setIsEditModalOpen(true);
  };

  const handleDeleteSystem = async (id: string, title: string) => {
    try {
      await api.delete(`/inventory/apps/${id}/`);
      await api.post("/notifications/broadcast/", {
        message: `Deleted system: ${title}`,
      });

      toast({
        title: "Success",
        description: `System "${title}" deleted successfully.`,
      });

      setAllSystems((prev) => prev.filter((sys) => sys.id !== id));
      await fetchAllSystems();
    } catch (err) {
      console.error("Failed to delete system:", err);
      toast({
        title: "Error",
        description: "Failed to delete system.",
        variant: "destructive",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const system = allSystems.find((s) => String(s.id) === String(id));
      const systemTitle = system?.title ?? id;

      if (id.startsWith("module_")) {
        const moduleCode = id.replace("module_", "");
        const isActive = newStatus === "active";

        await api.post(
          `/inventory/modules/toggle-by-code/`,
          { code: moduleCode, is_active: isActive }
        );

        toast({
          title: "Success",
          description: `Module ${systemTitle} ${isActive ? "enabled" : "disabled"}.`,
        });

        try {
          await api.post("/notifications/broadcast/", {
            message: `Module ${systemTitle} ${isActive ? "enabled" : "disabled"}.`,
          });
        } catch (e) {
          console.error("Failed to post module notification", e);
        }

        if (onModuleToggle) {
          onModuleToggle(moduleCode, isActive);
        }
      } else {
        const payload: any = {};
        if (newStatus === "active") {
          payload.status = "active";
          payload.is_active = true;
          payload.scheduled_at = null;
        } else if (newStatus === "maintenance") {
          payload.status = "maintenance";
          payload.is_active = false;
          payload.scheduled_at = null;
        } else if (newStatus === "scheduled") {
          payload.status = "scheduled";
          payload.is_active = false;
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          payload.scheduled_at = tomorrow.toISOString().split("T")[0];
        } else if (newStatus === "inactive") {
          payload.status = "inactive";
          payload.is_active = false;
          payload.scheduled_at = null;
        }

        await api.patch(`/inventory/apps/${id}/`, payload);
        try {
          await api.post("/notifications/broadcast/", {
            message: `System "${systemTitle}" updated to ${newStatus} status`,
          });
        } catch (e) {
          console.error("Failed to post system notification", e);
        }

        const statusMessage = {
          active: `System "${systemTitle}" is now active.`,
          maintenance: `System "${systemTitle}" moved to maintenance.`,
          scheduled: `System "${systemTitle}" scheduled for later activation.`,
          inactive: `System "${systemTitle}" has been deactivated.`,
        };

        toast({
          title: "Success",
          description: statusMessage[newStatus as keyof typeof statusMessage] ||
            `System "${systemTitle}" status updated to ${newStatus}.`,
        });
      }

      await fetchAllSystems();
    } catch (err: any) {
      console.error(
        "❌ Failed to update status:",
        err?.response?.data || err.message
      );
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    }
  };

  const fetchUserFavorites = useCallback(async () => {
    if (isFetchingFavoritesRef.current) {
      return;
    }

    isFetchingFavoritesRef.current = true;

    try {
      const response = await api.get("/inventory/favorites/");
      const data = response.data.results || response.data;

      if (!Array.isArray(data)) return;

      const ids: string[] = data
        .map((item: any) => {
          if (item.app_id || item.app?.id) {
            const appId = item.app_id ?? item.app?.id;
            return appId != null ? String(appId) : null;
          }

          if (item.module?.code) {
            return `module_${item.module.code}`;
          }

          return null;
        })
        .filter((id): id is string => id !== null);

      setFavoriteIds(ids);

    } catch (error) {
      console.error("❌ Failed to fetch user favorites:", error);
    } finally {
      isFetchingFavoritesRef.current = false;
    }
  }, [allSystems]);

  const fetchEmployees = async () => {
    setEmployees([]);
  };

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    const targetId = String(id);

    setOptimisticUpdates((prev) => ({
      ...prev,
      [targetId]: isFavorite,
    }));

    try {
      if (targetId.startsWith("module_")) {
        const system = allSystems.find((s) => s.id === targetId);
        if (!system?.moduleId) return;

        await api.post("/inventory/favorites/toggle/", {
          module_id: system.moduleId,
        });
      } else {
        await api.post("/inventory/favorites/toggle/", {
          app_id: Number(targetId),
        });
      }

      setFavoriteIds((prev) =>
        isFavorite
          ? [...new Set([...prev, targetId])]
          : prev.filter((id) => id !== targetId)
      );
    } catch (err) {
      console.error("Failed to toggle favorite", err);
    } finally {
      setOptimisticUpdates((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
    }
  };

  const handleCreateSystem = async (data: any) => {
    try {
      const payload = {
        app_name: data.system.title,
        app_url: data.system.url,
        description: data.system.description,
        icon_name: data.system.icon_name,
        color: data.system.color,
        system_icon_url: data.system.system_icon_url ?? null,
        system_icon_path: data.system.system_icon_path ?? null,
        allowed_departments: data.system.accessDepartments || [],
        status: data.system.status || "active",
        status_custom_label: data.system.status_custom_label ?? "",
        status_description: data.system.status_description ?? "",
        is_active: data.system.isActive,
        ...(data.newCategoryName && {
          new_category_name: data.newCategoryName,
        }),
      };

      await api.post("/inventory/apps/", payload);

      toast({
        title: "Success",
        description: "System created successfully.",
      });

      await fetchAllSystems();
      setShowAdminModal(false);

    } catch (err: any) {
      console.error("❌ Failed to create system:", err?.response?.data || err);
      toast({
        title: "Error",
        description: "Failed to create system.",
        variant: "destructive",
      });
    }
  };


  const handleCreatePersonalSystem = async (data: PersonalSystemSubmitData) => {
    try {
      const token = localStorage.getItem("accessToken");
      await api.post("/inventory/apps/", data);

      toast({
        title: "Success",
        description: "Personal system created",
      });

      await fetchAllSystems();
      setShowPersonalModal(false);
    } catch (err: any) {
      console.error("❌ Failed to create personal system:", err?.response?.data || err);
      throw err;
    }
  };

  // --- AUTO SCROLL HELPERS ---
  const stopAutoScroll = () => {
    if (scrollFrameRef.current) {
      cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    }
  };

  const startAutoScroll = (direction: "up" | "down") => {
    if (scrollFrameRef.current) return;

    const scrollStep = () => {
      const scrollAmount = direction === "up" ? -SCROLL_SPEED : SCROLL_SPEED;
      window.scrollBy(0, scrollAmount);
      scrollFrameRef.current = requestAnimationFrame(scrollStep);
    };

    scrollFrameRef.current = requestAnimationFrame(scrollStep);
  };

  const checkCollision = (rect: DOMRect, point: { x: number; y: number }) => {
    return (
      point.x >= rect.left - DROP_BUFFER &&
      point.x <= rect.right + DROP_BUFFER &&
      point.y >= rect.top &&
      point.y <= rect.bottom
    );
  };

  const handleDrag = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const point = {
      x:
        "clientX" in event
          ? (event as MouseEvent).clientX
          : "touches" in event && (event as TouchEvent).touches[0]
            ? (event as TouchEvent).touches[0].clientX
            : info.point.x,
      y:
        "clientY" in event
          ? (event as MouseEvent).clientY
          : "touches" in event && (event as TouchEvent).touches[0]
            ? (event as TouchEvent).touches[0].clientY
            : info.point.y,
    };

    // --- AUTO SCROLL LOGIC ---
    if (point.y < SCROLL_THRESHOLD) {
      startAutoScroll("up");
    } else if (point.y > window.innerHeight - SCROLL_THRESHOLD) {
      startAutoScroll("down");
    } else {
      stopAutoScroll();
    }

    // --- COLLISION LOGIC ---
    const zones = [];

    if (favoritesDropZoneRef.current) {
      const rect = favoritesDropZoneRef.current.getBoundingClientRect();
      zones.push({
        name: "favorites",
        isOver: checkCollision(rect, point),
        rect,
      });
    }

    if (mainListRef.current) {
      const rect = mainListRef.current.getBoundingClientRect();
      zones.push({
        name: "mainList",
        isOver: checkCollision(rect, point),
        rect,
      });
    }

    if (maintenanceSectionRef.current) {
      const rect = maintenanceSectionRef.current.getBoundingClientRect();
      zones.push({
        name: "maintenance",
        isOver: checkCollision(rect, point),
        rect,
      });
    }

    if (inactiveSectionRef.current) {
      const rect = inactiveSectionRef.current.getBoundingClientRect();
      zones.push({
        name: "inactive",
        isOver: checkCollision(rect, point),
        rect,
      });
    }

    const collidingZones = zones.filter((z) => z.isOver);
    const closestZone = collidingZones.length > 0
      ? collidingZones.reduce((closest, current) =>
        Math.abs(current.rect.top - point.y) < Math.abs(closest.rect.top - point.y)
          ? current
          : closest
      )
      : null;

    setIsOverFavorites(closestZone?.name === "favorites");
    setIsOverMainList(closestZone?.name === "mainList");
    setIsOverMaintenance(closestZone?.name === "maintenance");
    setIsOverInactive(closestZone?.name === "inactive");
  };

  const handleDragEnd = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
    systemId: string,
    source: "list" | "favorites" | "maintenance" | "scheduled" | "inactive"
  ) => {
    stopAutoScroll();

    if (source === "list" && isOverFavorites) {
      handleToggleFavorite(systemId, true);
    } else if (source === "favorites" && isOverMainList) {
      handleToggleFavorite(systemId, false);
    }

    if (role === "admin") {
      if (source === "list") {
        if (isOverInactive) {
          handleUpdateStatus(systemId, "inactive");
        } else if (isOverMaintenance) {
          handleUpdateStatus(systemId, "maintenance");
        }
      }
      else if (source === "inactive") {
        if (isOverMainList) {
          handleUpdateStatus(systemId, "active");
        } else if (isOverMaintenance) {
          handleUpdateStatus(systemId, "maintenance");
        }
      }
      else if (source === "maintenance" || source === "scheduled") {
        if (isOverMainList) {
          handleUpdateStatus(systemId, "active");
        } else if (isOverInactive) {
          handleUpdateStatus(systemId, "inactive");
        }
      }
    }

    setTimeout(() => {
      setIsDragging(false);
      setDraggingSource(null);
      setIsOverFavorites(false);
      setIsOverMainList(false);
      setIsOverMaintenance(false);
      setIsOverInactive(false);
    }, 150);
  };

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    fetchDepartments();
    fetchAllSystems();
    fetchEmployees();
  }, [refreshTrigger, fetchDepartments, fetchAllSystems]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchAllSystems(true);
      fetchUserFavorites();
    }, 3000);

    return () => clearInterval(intervalId);
  }, [fetchAllSystems, fetchUserFavorites]);

  useEffect(() => {
    if (allSystems.length > 0) {
      fetchUserFavorites();
    }
  }, [allSystems, fetchUserFavorites]);

  useEffect(() => {
    if (deleteTarget) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [deleteTarget]);

  useEffect(() => {
    return () => stopAutoScroll();
  }, []);

  const systemsWithFavorites = useMemo(() => {
    return allSystems.map((sys) => {
      const id = String(sys.id);

      if (id in optimisticUpdates) {
        return { ...sys, is_favorite: optimisticUpdates[id] };
      }

      return {
        ...sys,
        is_favorite: favoriteIds.includes(id),
      };
    });
  }, [allSystems, favoriteIds, optimisticUpdates]);

  const analytics = useMemo(() => {
    const total = allSystems.length;
    const active = allSystems.filter((s) => s.rawStatus === "active").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [allSystems]);

  const dynamicFilters = useMemo(() => {
    const deptSlugToName = new Map<string, string>();

    departments.forEach(dept => {
      if (dept.slug) {
        deptSlugToName.set(dept.slug, dept.name);
      }
    });

    systemsWithFavorites.forEach((s) => {
      if (s.accessDepartments && s.department_names &&
        s.accessDepartments.length === s.department_names.length) {
        s.accessDepartments.forEach((slug, idx) => {
          if (!deptSlugToName.has(slug)) {
            deptSlugToName.set(slug, s.department_names![idx]);
          }
        });
      }
    });

    const departmentsSet = new Set<string>();
    systemsWithFavorites.forEach((s) => {
      if (s.accessDepartments && Array.isArray(s.accessDepartments)) {
        s.accessDepartments.forEach((dept: string) => departmentsSet.add(dept));
      }
    });

    const departmentSlugs = Array.from(departmentsSet).sort();

    const generated = departmentSlugs.map((deptSlug) => {
      return {
        id: deptSlug,
        label: deptSlugToName.get(deptSlug) || deptSlug,
        color: "bg-blue-500",
      };
    });

    const filters = [{ id: "All", label: "All", color: "bg-slate-600" }, ...generated];
    if (role !== "admin") {
      filters.push({ id: "Personal", label: "Personal Systems", color: "bg-purple-500" });
    }

    return filters;
  }, [systemsWithFavorites, role, userDepartment, departments]);

  const mainFilterIds = useMemo(() => {
    const ids = new Set<string>(["All"]);
    if (role !== "admin") {
      ids.add("Personal");
    }
    if (userDepartment) {
      ids.add(userDepartment);
    }
    return ids;
  }, [userDepartment]);

  const filtersForDisplay = useMemo(() => {
    const main = dynamicFilters.filter((f) => mainFilterIds.has(f.id));
    const extra = dynamicFilters.filter((f) => !mainFilterIds.has(f.id));
    const activeIsMain = mainFilterIds.has(activeFilter);
    const activeFilterObj = dynamicFilters.find((f) => f.id === activeFilter);

    const visible = [...main];
    if (!activeIsMain && activeFilterObj && !visible.some((f) => f.id === activeFilterObj.id) && !showExtraFilters) {
      const activeIndexInExtra = extra.findIndex((f) => f.id === activeFilter);
      const willBeShownInExtra = activeIndexInExtra >= 0 && activeIndexInExtra < maxExtraVisible;

      if (!willBeShownInExtra) {
        visible.push(activeFilterObj);
      }
    }

    return { visible, extra };
  }, [dynamicFilters, mainFilterIds, activeFilter, maxExtraVisible, showExtraFilters]);

  useLayoutEffect(() => {
    const container = filtersRowRef.current;
    const measure = filtersMeasureRef.current;
    if (!container || !measure) return;

    const calculate = () => {
      if (role != "admin") {
        setMaxExtraVisible(0);
        return;
      }


      const containerWidth = container.getBoundingClientRect().width;
      if (!containerWidth) return;

      const style = getComputedStyle(container);
      const gapValue = style.columnGap || style.gap || "0px";
      const gap = parseFloat(gapValue) || 0;

      const children = Array.from(measure.children) as HTMLElement[];
      const mainEls = children.filter((el) => el.dataset.role === "main");
      const toggleEl = children.find((el) => el.dataset.role === "toggle");
      const extraEls = children.filter((el) => el.dataset.role === "extra");

      let used = 0;
      let count = 0;
      const addWidth = (w: number) => {
        if (count > 0) used += gap;
        used += w;
        count += 1;
      };

      mainEls.forEach((el) => addWidth(el.getBoundingClientRect().width));
      if (toggleEl) {
        addWidth(toggleEl.getBoundingClientRect().width);
      }

      let extraVisibleCount = 0;
      for (const el of extraEls) {
        const w = el.getBoundingClientRect().width;
        const nextUsed = used + (count > 0 ? gap : 0) + w;
        if (nextUsed <= containerWidth) {
          addWidth(w);
          extraVisibleCount += 1;
        } else {
          break;
        }
      }

      setMaxExtraVisible(extraVisibleCount);
    };

    calculate();

    const observer = new ResizeObserver(() => calculate());
    observer.observe(container);

    return () => observer.disconnect();
  }, [filtersForDisplay.visible, filtersForDisplay.extra]);

  const filteredSystems = useMemo(() => {
    let result = allSystems;

    if (activeFilter === "Personal") {
      result = result.filter((sys) => sys.is_personal && sys.owner_employee_id === currentUserId);
    } else if (activeFilter !== "All") {
      result = result.filter((sys) =>
        !sys.accessDepartments ||
        sys.accessDepartments.length === 0 ||
        (Array.isArray(sys.accessDepartments) && sys.accessDepartments.includes(activeFilter))
      );
    }

    return result.filter(
      (sys) =>
        !favoriteIds.includes(String(sys.id)) &&
        optimisticUpdates[String(sys.id)] !== true
    );
  }, [allSystems, activeFilter, favoriteIds, optimisticUpdates, currentUserId]);

  useEffect(() => {
    if (
      dynamicFilters.length > 0 &&
      !dynamicFilters.some((f) => f.id === activeFilter)
    ) {
      setActiveFilter("All");
    }
  }, [dynamicFilters, activeFilter]);

  const activeSystems = filteredSystems.filter((s) => s.rawStatus === "active");
  const scheduledSystems = filteredSystems.filter(
    (s) => s.rawStatus === "scheduled"
  );
  const maintenanceSystems = filteredSystems.filter(
    (s) => s.status == "others" || s.rawStatus === "maintenance"
  );
  const inactiveSystems = filteredSystems.filter((s) => s.rawStatus === "inactive");

  const favoriteSystems = systemsWithFavorites.filter((s) => s.is_favorite);
  const hasOptimisticAdds = Object.values(optimisticUpdates).some(
    (v) => v === true
  );
  const shouldShowFavorites =
    isLoading ||
    favoriteSystems.length > 0 ||
    hasOptimisticAdds ||
    (isDragging && draggingSource === "list");
  const showAdminControls = role === "admin";

  // --- DYNAMIC PAGE SIZE CALCULATION ---
  const getPageSize = useCallback((totalItems: number) => {
    if (viewMode === "list") return LIST_PAGE_SIZE;
    if (isMobile) return MOBILE_GRID_PAGE_SIZE;
    return totalItems > 0 ? totalItems : 1; // Unpaginated in web grid view
  }, [viewMode, isMobile]);

  // --- RESPONSIVE PAGINATION STATES ---
  const favPageSize = getPageSize(favoriteSystems.length);
  const favPage = usePagination(favoriteSystems, favPageSize);

  const activePageSize = getPageSize(activeSystems.length);
  const activePage = usePagination(activeSystems, activePageSize);

  const inactivePageSize = getPageSize(inactiveSystems.length);
  const inactivePage = usePagination(inactiveSystems, inactivePageSize);

  const unavailableSystems = useMemo(() => [...maintenanceSystems, ...scheduledSystems], [maintenanceSystems, scheduledSystems]);
  const unavailablePageSize = getPageSize(unavailableSystems.length);
  const unavailablePage = usePagination(unavailableSystems, unavailablePageSize);

  const getContainerClass = (
    isDragTarget: boolean,
    dragSourceCheck: boolean
  ) => {
    if (viewMode === "list") return "mt-4";
    return `
      grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-0
      p-4 sm:p-8 border-2 rounded-lg transition-all duration-300 min-h-[150px] relative
      ${isDragTarget && dragSourceCheck
        ? "border-green-500 bg-green-50 dark:bg-green-900/20 scale-[1.02] shadow-xl ring-2 ring-green-400  "
        : isDragging && dragSourceCheck
          ? "border-blue-400 bg-blue-50/50 dark:bg-blue-900/10  "
          : "  border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50"
      }
    `;
  };

  return (
    <>
      <motion.section
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.div variants={sectionVariants}>
          <SystemStatsCards analytics={analytics} isLoading={isLoading} />
        </motion.div>

        {/* --- FAVORITES SECTION --- */}
        <motion.div
          className={`mb-12 relative ${!shouldShowFavorites ? "hidden" : ""}`}
          variants={sectionVariants}
        >
          <h3 className="text-xl font-semibold mb-4 text-yellow-600 dark:text-yellow-500 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
            <Star className="h-6 w-6" fill="currentColor" />
            Favorite Systems
          </h3>

          <div
            ref={favoritesContainerRef}
            className={getContainerClass(
              isOverFavorites,
              draggingSource === "list"
            )}
          >
            {viewMode === "grid" &&
              isDragging &&
              draggingSource === "list" &&
              !isOverFavorites &&
              favoriteSystems.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 opacity-60">
                  <p className="text-blue-500 font-medium flex items-center gap-2">
                    <Move className="animate-bounce" /> Drag here to add
                  </p>
                </div>
              )}

            {viewMode === "grid" &&
              isOverFavorites &&
              draggingSource === "list" && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                  <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
                    <ArrowDownToLine className="animate-bounce" /> Release to
                    Add!
                  </p>
                </div>
              )}

            {viewMode === "grid" ? (
              <>
                <div
                  ref={favoritesDropZoneRef}
                  className={`
                    contents
                    ${isDragging && draggingSource === "list"
                      ? isOverFavorites
                        ? "ring-4 ring-green-400 ring-opacity-50 bg-green-50/30 dark:bg-green-900/10 rounded-lg p-2 -m-2"
                        : "ring-2 ring-blue-300 ring-opacity-30 rounded-lg p-2 -m-2"
                      : ""
                    }`}
                >
                  {isLoading
                    ? [...Array(isMobile ? 2 : 4)].map((_, i) => (
                      <div key={i} className="h-full">
                        <SkeletonCard />
                      </div>
                    ))
                    : favPage.paginatedItems.map((system) => (
                      <motion.div
                        key={`fav-${system.id}`}
                        layout
                        drag={!isMobile}
                        dragSnapToOrigin={true}
                        dragElastic={0}
                        dragMomentum={false}
                        dragTransition={DRAG_TRANSITION}
                        whileDrag={{
                          scale: 1.05,
                          zIndex: 100,
                          opacity: 0.9,
                          cursor: "grabbing",
                        }}
                        whileHover={{ scale: 1.02, cursor: "grab" }}
                        onDragStart={() => {
                          setIsDragging(true);
                          setDraggingSource("favorites");
                        }}
                        onDrag={(e, info) => handleDrag(e, info)}
                        onDragEnd={(e, info) =>
                          handleDragEnd(e, info, system.id, "favorites")
                        }
                        onClickCapture={(e) => {
                          if (isDragging) {
                            e.preventDefault();
                            e.stopPropagation();
                          }
                        }}
                        className="h-full relative"
                      >
                        <div className="h-full pointer-events-auto">
                          <SystemCard
                            system={system}
                            onEdit={
                              canEditSystem(system, currentUserId, role)
                                ? () => handleEditSystem(system as System)
                                : undefined
                            }
                            onDelete={
                              canEditSystem(system, currentUserId, role) && !system.id.toString().startsWith("module_")
                                ? () => setDeleteTarget(system)
                                : undefined
                            }
                            onToggleFavorite={handleToggleFavorite}
                            showActions={showAdminControls || canEditSystem(system, currentUserId, role)}
                          />
                        </div>
                      </motion.div>
                    ))}
                </div>
                {isMobile && !isLoading && (
                  <div className="col-span-full mt-2">
                    <DottedPaginationControls
                      page={favPage.page}
                      totalPages={favPage.totalPages}
                      onPrev={() => favPage.setPage((p) => p - 1)}
                      onNext={() => favPage.setPage((p) => p + 1)}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
                  <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                    <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                      <tr className="align-middle">
                        <th className="px-6 py-3">App Name</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">URL</th>
                        <th className="px-6 py-3 text-center">Favorite</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {favPage.paginatedItems.map((system) => (
                        <tr
                          key={`fav-list-${system.id}`}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800/50 align-middle"
                        >
                          <td className="px-6 py-4 font-medium text-gray-900 dark:text-white align-middle whitespace-nowrap">
                            {system.title}
                          </td>
                          <td className="px-6 py-4 align-middle whitespace-nowrap">
                            <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300">
                              {formatStatusText(system.rawStatus)}
                            </span>
                          </td>
                          <td className="px-6 py-4 align-middle whitespace-nowrap">
                            <a>

                              href={system.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline"
                              {system.url}
                            </a>
                          </td>
                          <td className="px-6 py-4 text-center align-middle whitespace-nowrap">
                            <button
                              onClick={() => handleToggleFavorite(system.id, false)}
                              className="text-yellow-500"
                            >
                              <Star size={16} fill="currentColor" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={favPage.page}
                  totalPages={favPage.totalPages}
                  onPrev={() => favPage.setPage((p) => p - 1)}
                  onNext={() => favPage.setPage((p) => p + 1)}
                  totalItems={favoriteSystems.length}
                  pageSize={favPageSize}
                />
              </div>
            )}
          </div>
        </motion.div>

        {/* --- CONTROLS --- */}
        <motion.div
          className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4 sm:gap-0"
          variants={sectionVariants}
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 text-center sm:text-left">
            System Access
          </h2>

          <div className={`flex flex-row gap-3 w-full sm:w-auto items-center ${!showAdminControls ? "justify-center sm:justify-start" : ""}`}>
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-md p-1 shrink-0">
              <button
                onClick={() => setViewMode("grid")}
                className={`flex items-center justify-center px-3 py-1.5 sm:p-2 rounded text-sm font-medium transition-all ${viewMode === "grid"
                  ? "bg-white shadow dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                title="Card View"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center justify-center px-3 py-1.5 sm:p-2 rounded text-sm font-medium transition-all ${viewMode === "list"
                  ? "bg-white shadow dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                title="List View"
              >
                <List size={16} />
              </button>
            </div>

            {/* 🟦 Different buttons for admin vs employee */}
            {role === "admin" && (
              <Button
                className="bg-blue-500 hover:bg-blue-600 text-white flex-1 sm:w-auto"
                onClick={() => setShowAdminModal(true)}
              >
                <Plus className="h-4 w-4 mr-2" /> Add System
              </Button>
            )}

            {role === "employee" && (
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white flex-1 sm:w-auto"
                onClick={() => setShowPersonalModal(true)}
              >
                <Plus className="h-4 w-4 mr-2" /> Add Personal System
              </Button>
            )}
          </div>
        </motion.div>

        {/* --- DEPARTMENT FILTERS --- */}
        <motion.div
          ref={filtersRowRef}
          className="relative flex flex-wrap gap-3 mb-8 justify-center sm:justify-start"
          variants={sectionVariants}
        >
          {isLoading
            ? [...Array(6)].map((_, i) => <SkeletonFilterPill key={i} />)
            : (
              <>
                {filtersForDisplay.visible.map((filter) => {
                  const isActive = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      onClick={() => setActiveFilter(filter.id)}
                      className={`group flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-300 ease-in-out ${isActive
                        ? "bg-blue-600 border-blue-600 text-white shadow-md ring-2 ring-blue-200 dark:ring-blue-900"
                        : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700"
                        }`}
                    >
                      <span
                        className={`text-sm font-medium ${isActive ? "text-white" : ""
                          }`}
                      >
                        {String(filter.label)}
                      </span>
                    </button>
                  );
                })}

                {(showExtraFilters
                  ? filtersForDisplay.extra
                  : filtersForDisplay.extra.slice(0, maxExtraVisible)
                ).map((filter) => {
                  const isActive = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      onClick={() => setActiveFilter(filter.id)}
                      className={`group flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-300 ease-in-out ${isActive
                        ? "bg-blue-600 border-blue-600 text-white shadow-md ring-2 ring-blue-200 dark:ring-blue-900"
                        : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700"
                        }`}
                    >
                      <span
                        className={`text-sm font-medium ${isActive ? "text-white" : ""
                          }`}
                      >
                        {String(filter.label)}
                      </span>
                    </button>
                  );
                })}
                {Math.max(filtersForDisplay.extra.length - maxExtraVisible, 0) > 0 && (
                  <button
                    onClick={() => setShowExtraFilters((prev) => !prev)}
                    className={`group flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 ease-in-out ${showExtraFilters
                      ? "bg-gray-900 text-white border-gray-900 dark:bg-gray-100 dark:text-gray-900 dark:border-gray-100"
                      : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700"
                      }`}
                    aria-expanded={showExtraFilters}
                    aria-label="Toggle extra filters"
                  >
                    <span className="text-sm font-medium">
                      {showExtraFilters
                        ? "Hide"
                        : `+${Math.max(filtersForDisplay.extra.length - maxExtraVisible, 0)}`}
                    </span>
                  </button>
                )}
                <div
                  ref={filtersMeasureRef}
                  className="absolute left-[-9999px] top-0 invisible pointer-events-none whitespace-nowrap"
                >
                  {filtersForDisplay.visible.map((filter) => (
                    <button
                      key={`measure-main-${filter.id}`}
                      data-role="main"
                      className="group flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-300 ease-in-out"
                    >
                      <span className="text-sm font-medium">
                        {String(filter.label)}
                      </span>
                    </button>
                  ))}
                  {filtersForDisplay.extra.length > 0 && (
                    <button
                      data-role="toggle"
                      className="group flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 ease-in-out"
                    >
                      <span className="text-sm font-medium">
                        +{filtersForDisplay.extra.length}
                      </span>
                    </button>
                  )}
                  {filtersForDisplay.extra.map((filter) => (
                    <button
                      key={`measure-extra-${filter.id}`}
                      data-role="extra"
                      className="group flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-300 ease-in-out"
                    >
                      <span className="text-sm font-medium">
                        {String(filter.label)}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
        </motion.div>

        {/* --- ACTIVE SYSTEMS LIST --- */}
        <div className="mb-12">
          <motion.div className="" variants={sectionVariants}>
            {viewMode === "list" ? (
              <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
                  {isLoading ? (
                    <div className="p-4 space-y-2">
                      {[...Array(5)].map((_, i) => <SkeletonListRow key={i} />)}
                    </div>
                  ) : (
                    <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                      <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                        <tr className="align-middle">
                          <th className="px-6 py-3">App Name</th>
                          <th className="px-6 py-3">Status</th>
                          <th className="px-6 py-3">URL</th>
                          <th className="px-6 py-3 text-center">Favorite</th>
                          {(showAdminControls || role === "employee") && (
                            <th className="px-6 py-3 text-center">Actions</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                        {activeSystems.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-6 py-8 text-center italic align-middle"
                            >
                              No active systems found in this category.
                            </td>
                          </tr>
                        ) : (
                          activePage.paginatedItems.map((system) => {
                            const canEdit = canEditSystem(system, currentUserId, role);
                            return (
                              <tr
                                key={system.id}
                                className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors align-middle"
                              >
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white align-middle whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    {system.title}
                                    {system.is_personal && (
                                      <span className="text-xs px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                                        Personal
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 align-middle whitespace-nowrap">
                                  <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300">
                                    {formatStatusText(system.rawStatus)}
                                  </span>
                                </td>
                                <td className="px-6 py-4 align-middle whitespace-nowrap">
                                  <a>
                                    href={system.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"

                                    {system.url}
                                  </a>
                                </td>
                                <td className="px-6 py-4 text-center align-middle whitespace-nowrap">
                                  <button
                                    onClick={() =>
                                      handleToggleFavorite(
                                        system.id,
                                        !system.is_favorite
                                      )
                                    }
                                    className={
                                      system.is_favorite
                                        ? "text-yellow-500"
                                        : "text-gray-400 hover:text-gray-600 dark:text-gray-600 dark:hover:text-gray-400"
                                    }
                                  >
                                    <Star
                                      size={16}
                                      fill={
                                        system.is_favorite ? "currentColor" : "none"
                                      }
                                    />
                                  </button>
                                </td>
                                {(showAdminControls || canEdit) && (
                                  <td className="px-6 py-4 align-middle whitespace-nowrap">
                                    <div className="flex items-center justify-center gap-2">
                                      <button
                                        onClick={() => handleEditSystem(system as System)}
                                        className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors"
                                        title="Edit System"
                                        style={{ width: "36px", height: "36px" }}
                                      >
                                        <Edit size={18} />
                                      </button>
                                      {!system.id.toString().startsWith("module_") && (
                                        <button
                                          onClick={() => setDeleteTarget(system)}
                                          className="flex items-center justify-center p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                                          title="Delete System"
                                          style={{ width: "36px", height: "36px" }}
                                        >
                                          <Trash2 size={18} />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                )}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
                <PaginationControls
                  page={activePage.page}
                  totalPages={activePage.totalPages}
                  onPrev={() => activePage.setPage((p) => p - 1)}
                  onNext={() => activePage.setPage((p) => p + 1)}
                  totalItems={activeSystems.length}
                  pageSize={activePageSize}
                />
              </div>
            ) : (
              <div>
                {isLoading ? (
                  <div className="p-4 sm:p-8 border-2    border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                  </div>
                ) : activeSystems.length === 0 && !isDragging ? (
                  <div className="flex flex-col items-center justify-center py-12 border-2 z border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                    <FolderOpen className="h-10 w-10 text-gray-400 mb-3" />
                    <p className="text-gray-500 dark:text-gray-400 text-sm italic">
                      No available systems in this category.
                    </p>
                  </div>
                ) : (
                  <div
                    ref={mainListRef}
                    className={`
                    p-4 sm:p-8 border-2 rounded-lg transition-all duration-300 min-h-[300px] relative
                    ${isOverMainList &&
                        (draggingSource === "favorites" ||
                          draggingSource === "maintenance" ||
                          draggingSource === "scheduled" ||
                          draggingSource === "inactive")
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20 scale-[1.01] shadow-xl ring-2 ring-green-400  "
                        : isDragging &&
                          (draggingSource === "favorites" ||
                            draggingSource === "maintenance" ||
                            draggingSource === "scheduled" ||
                            draggingSource === "inactive")
                          ? "border-blue-400 bg-blue-50/50 dark:bg-blue-900/10  "
                          : "  border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50"
                      }
                  `}
                  >
                    {isOverMainList &&
                      (draggingSource === "maintenance" ||
                        draggingSource === "scheduled") && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                          <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
                            <ArrowDownToLine className="animate-bounce" /> Release
                            to Activate!
                          </p>
                        </div>
                      )}

                    {isOverMainList && draggingSource === "favorites" && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
                          <ArrowDownToLine className="animate-bounce" /> Release
                          to Remove!
                        </p>
                      </div>
                    )}

                    {isOverMainList && draggingSource === "inactive" && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
                          <ArrowDownToLine className="animate-bounce" /> Release to Activate!
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-0">
                      {activePage.paginatedItems.map((system) => (
                        <motion.div
                          key={system.id}
                          layout
                          drag={!isMobile}
                          dragSnapToOrigin={true}
                          dragElastic={0}
                          dragMomentum={false}
                          dragTransition={DRAG_TRANSITION}
                          whileDrag={{
                            scale: 1.05,
                            zIndex: 100,
                            opacity: 0.9,
                            cursor: "grabbing",
                          }}
                          whileHover={{ scale: 1.02, cursor: "grab" }}
                          onDragStart={() => {
                            setIsDragging(true);
                            setDraggingSource("list");
                          }}
                          onDrag={(e, info) => handleDrag(e, info)}
                          onDragEnd={(e, info) =>
                            handleDragEnd(e, info, system.id, "list")
                          }
                          onClickCapture={(e) => {
                            if (isDragging) {
                              e.preventDefault();
                              e.stopPropagation();
                            }
                          }}
                          className="h-full relative"
                        >
                          <div className="h-full pointer-events-auto">
                            <SystemCard
                              system={system}
                              onEdit={
                                canEditSystem(system, currentUserId, role)
                                  ? () => handleEditSystem(system as System)
                                  : undefined
                              }
                              onDelete={
                                canEditSystem(system, currentUserId, role) && !system.id.toString().startsWith("module_")
                                  ? () => setDeleteTarget(system)
                                  : undefined
                              }
                              onToggleFavorite={handleToggleFavorite}
                              showActions={showAdminControls || canEditSystem(system, currentUserId, role)}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    {isMobile && activeSystems.length > 0 && (
                      <div className="mt-2">
                        <DottedPaginationControls
                          page={activePage.page}
                          totalPages={activePage.totalPages}
                          onPrev={() => activePage.setPage((p) => p - 1)}
                          onNext={() => activePage.setPage((p) => p + 1)}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </motion.div>

        </div>



        {/* --- INACTIVE SYSTEMS SECTION --- */}
        <div className="mb-12">
          {role === "admin" && (
            <motion.div
              ref={inactiveSectionRef}
              className="w-full"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={sectionVariants}
            >
              <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
                Inactive Systems
              </h3>

              <div
                className={`
  border-2 rounded-lg transition-all duration-300 min-h-[200px] relative
  ${viewMode === "list" ? "p-0 border-0 bg-transparent" : "p-4 sm:p-8"}
  ${isOverInactive &&
                    (draggingSource === "list" ||
                      draggingSource === "maintenance" ||
                      draggingSource === "scheduled") &&
                    role === "admin"
                    ? "border-red-600 bg-red-50/70 dark:bg-red-950/30 scale-[1.02] shadow-2xl ring-2 ring-red-400  "
                    : isDragging &&
                      (draggingSource === "list" ||
                        draggingSource === "maintenance" ||
                        draggingSource === "scheduled")
                      ? "  border-red-400 dark:border-red-600 bg-red-50/30 dark:bg-red-900/20"
                      : "  border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40"
                  }
      `}
              >
                {isOverInactive &&
                  (draggingSource === "maintenance" || draggingSource === "scheduled") &&
                  role === "admin" &&
                  viewMode === "grid" && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                      <p className="text-red-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-red-200">
                        <ArrowDownToLine className="animate-bounce" /> Release to Deactivate!
                      </p>
                    </div>
                  )}
                {isOverInactive &&
                  draggingSource === "list" &&
                  role === "admin" &&
                  viewMode === "grid" && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                      <p className="text-gray-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-gray-200">
                        <ArrowDownToLine className="animate-bounce" /> Release to Mark as Inactive!
                      </p>
                    </div>
                  )}

                {/* No systems message */}
                {inactiveSystems.length === 0 && !isLoading && !isDragging && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <FolderOpen className="h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 text-base font-medium">
                      No inactive systems yet
                    </p>
                    <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
                      Drag systems here to deactivate them
                    </p>
                  </div>
                )}

                {viewMode === "grid" ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-0">
                      {inactivePage.paginatedItems.map((system) => {
                        const IconComponent = ICON_MAP[system.icon_name] || ICON_MAP["Headphones"];

                        return (
                          <div key={system.id} className="h-full">
                            {role !== "admin" ? (
                              <ComingSoonCard
                                icon={<IconComponent className="w-6 h-6" />}
                                iconBg="bg-gray-400"
                                title={system.title}
                                description={system.description}
                                scheduledDate="Inactive"
                                badgeText="Inactive"
                                isAdmin={false}
                                iconUrl={system.iconUrl}
                              />
                            ) : (
                              <motion.div
                                className="relative group h-full"
                                drag={role === "admin" && !isMobile}
                                dragSnapToOrigin={true}
                                dragElastic={0}
                                dragMomentum={false}
                                dragTransition={DRAG_TRANSITION}
                                whileDrag={{
                                  scale: 1.05,
                                  zIndex: 100,
                                  opacity: 0.9,
                                  cursor: "grabbing",
                                }}
                                whileHover={{ scale: 1.02, cursor: "grab" }}
                                onDragStart={() => {
                                  setIsDragging(true);
                                  setDraggingSource("inactive");
                                }}
                                onDrag={(e, info) => handleDrag(e, info)}
                                onDragEnd={(e, info) =>
                                  handleDragEnd(e, info, system.id, "inactive")
                                }
                                onClickCapture={(e) => {
                                  if (isDragging) {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }
                                }}
                              >
                                <ComingSoonCard
                                  icon={<IconComponent className="w-6 h-6" />}
                                  iconBg="bg-gray-400"
                                  title={system.title}
                                  description={system.description}
                                  scheduledDate="Inactive"
                                  badgeText="Inactive"
                                  isAdmin={true}
                                  iconUrl={system.iconUrl}
                                />

                                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-1 z-20">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditSystem(system as System);
                                    }}
                                    className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors shadow-sm cursor-pointer z-30"
                                    title="Edit System"
                                    style={{ width: "36px", height: "36px" }}
                                  >
                                    <Edit size={18} />
                                  </button>
                                  {!system.id.toString().startsWith("module_") && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDeleteTarget(system);
                                      }}
                                      className="flex items-center justify-center p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors shadow-sm cursor-pointer z-30"
                                      title="Delete System"
                                      style={{ width: "36px", height: "36px" }}
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    {isMobile && inactiveSystems.length > 0 && (
                      <div className="mt-2">
                        <DottedPaginationControls
                          page={inactivePage.page}
                          totalPages={inactivePage.totalPages}
                          onPrev={() => inactivePage.setPage((p) => p - 1)}
                          onNext={() => inactivePage.setPage((p) => p + 1)}
                        />
                      </div>
                    )}
                  </>
                ) : (

                  <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
                    <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
                      <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                        <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                          <tr className="align-middle">
                            <th className="px-6 py-3">App Name</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Info</th>
                            <th className="px-6 py-3">Description</th>
                            {role === "admin" && (
                              <th className="px-6 py-3 text-center">Actions</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                          {inactivePage.paginatedItems.map((system) => (
                            <tr
                              key={system.id}
                              className="hover:bg-gray-50 dark:hover:bg-gray-800/50 align-middle"
                            >
                              <td className="px-6 py-4 font-medium text-gray-900 dark:text-white align-middle">
                                <div className="flex items-center gap-2">
                                  {system.title}
                                  {system.is_personal && (
                                    <span className="text-xs px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                                      Personal
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 align-middle">
                                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                  Inactive
                                </span>
                              </td>
                              <td className="px-6 py-4 align-middle text-gray-500">
                                System Inactive
                              </td>
                              <td className="px-6 py-4 truncate max-w-xs align-middle">
                                {system.description}
                              </td>
                              {role === "admin" && (
                                <td className="px-6 py-4 text-center align-middle">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      onClick={() => handleEditSystem(system as System)}
                                      className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors"
                                      title="Edit System"
                                      style={{ width: "36px", height: "36px" }}
                                    >
                                      <Edit size={18} />
                                    </button>
                                    {!system.id.toString().startsWith("module_") && (
                                      <button
                                        onClick={() => setDeleteTarget(system)}
                                        className="flex items-center justify-center p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                                        title="Delete System"
                                        style={{ width: "36px", height: "36px" }}
                                      >
                                        <Trash2 size={18} />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <PaginationControls
                      page={inactivePage.page}
                      totalPages={inactivePage.totalPages}
                      onPrev={() => inactivePage.setPage((p) => p - 1)}
                      onNext={() => inactivePage.setPage((p) => p + 1)}
                      totalItems={inactiveSystems.length}
                      pageSize={inactivePageSize}
                    />
                  </div>
                )}

              </div>
            </motion.div>
          )}
        </div>

        {/* --- UNDER MAINTENANCE & COMING SOON SECTION --- */}
        <div className="mb-12">
          <motion.div
            ref={maintenanceSectionRef}
            className="w-full"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
          >
            <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
              Unavailable Systems
            </h3>

            <div
              className={`
border-2 rounded-lg transition-all duration-300 min-h-[200px] relative
${viewMode === "list" ? "p-0 border-0 bg-transparent" : "p-4 sm:p-8"}
${isOverMaintenance &&
                  (draggingSource === "list" || draggingSource === "inactive") &&
                  role === "admin"
                  ? "border-orange-600 bg-orange-50/70 dark:bg-orange-950/30 scale-[1.02] shadow-2xl ring-2 ring-orange-400  "
                  : isDragging && (draggingSource === "list" || draggingSource === "inactive")
                    ? "  border-orange-400 dark:border-orange-600 bg-orange-50/30 dark:bg-orange-900/20"
                    : "  border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40"
                }
            `}
            >
              {isOverMaintenance &&
                draggingSource === "inactive" &&
                role === "admin" &&
                viewMode === "grid" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <p className="text-orange-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-orange-200">
                      <ArrowDownToLine className="animate-bounce" /> Release to Move to Maintenance!
                    </p>
                  </div>
                )}
              {isOverMaintenance &&
                draggingSource === "list" &&
                role === "admin" &&
                viewMode === "grid" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <p className="text-red-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-red-200">
                      <ArrowDownToLine className="animate-bounce" /> Release to
                      Mark as Maintenance!
                    </p>
                  </div>
                )}

              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : maintenanceSystems.length > 0 || scheduledSystems.length > 0 ? (
                viewMode === "grid" ? (
                  // --- COMBINED GRID VIEW ---
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-0">
                      {/* Maintenance Systems */}
                      {unavailablePage.paginatedItems.map((system) => {
                        const IconComponent =
                          ICON_MAP[system.icon_name] || ICON_MAP["Headphones"];

                        return (
                          <div key={system.id} className="h-full">
                            {role !== "admin" ? (
                              <ComingSoonCard
                                icon={<IconComponent className="w-6 h-6" />}
                                iconBg="bg-gray-400"
                                title={system.title}
                                description={system.description}
                                scheduledDate={system.rawStatus === "scheduled" ? system.comingSoonDate || "TBA" : "Temporarily Unavailable"}
                                badgeText={system.rawStatus === "scheduled" ? "Coming Soon" : (system.status_custom_label || "Unavailable")}
                                isAdmin={false}
                                iconUrl={system.iconUrl}
                                statusCustomLabel={system.status_custom_label || ""}
                                statusDescription={system.status_description || ""}
                              />
                            ) : (
                              <motion.div
                                className={`relative group h-full ${role === "admin" ? "cursor-pointer" : "cursor-not-allowed"}`}
                                drag={role === "admin" && !isMobile}
                                dragSnapToOrigin={true}
                                dragElastic={0}
                                dragMomentum={false}
                                dragTransition={DRAG_TRANSITION}
                                whileDrag={{
                                  scale: 1.05,
                                  zIndex: 100,
                                  opacity: 0.9,
                                  cursor: "grabbing",
                                }}
                                onDragStart={() => {
                                  setIsDragging(true);
                                  setDraggingSource(system.rawStatus === "scheduled" ? "scheduled" : "maintenance");
                                }}
                                onDrag={(e, info) => handleDrag(e, info)}
                                onDragEnd={(e, info) =>
                                  handleDragEnd(e, info, system.id, system.rawStatus === "scheduled" ? "scheduled" : "maintenance")
                                }
                                onClickCapture={(e) => {
                                  if (isDragging) {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }
                                }}
                              >
                                <ComingSoonCard
                                  icon={<IconComponent className="w-6 h-6" />}
                                  iconBg={system.rawStatus === "scheduled" ? system.color : "bg-gray-400"}
                                  title={system.title}
                                  description={system.description}
                                  scheduledDate={system.rawStatus === "scheduled" ? system.comingSoonDate || "TBA" : "Temporarily Unavailable"}
                                  badgeText={system.rawStatus === "scheduled" ? "Coming Soon" : (system.status_custom_label || "Unavailable")}
                                  isAdmin={true}
                                  iconUrl={system.iconUrl}
                                  statusCustomLabel={system.status_custom_label || ""}
                                  statusDescription={system.status_description || ""}
                                />

                                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-1 z-20">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditSystem(system as System);
                                    }}
                                    className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors shadow-sm cursor-pointer z-30"
                                    title="Edit Status"
                                    style={{ width: "36px", height: "36px" }}
                                  >
                                    <Edit size={18} />
                                  </button>
                                  {!system.id.toString().startsWith("module_") && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDeleteTarget(system);
                                      }}
                                      className="flex items-center justify-center p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors shadow-sm cursor-pointer z-30"
                                      title="Delete System"
                                      style={{ width: "36px", height: "36px" }}
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    {isMobile && [...maintenanceSystems, ...scheduledSystems].length > 0 && (
                      <div className="mt-2">
                        <DottedPaginationControls
                          page={unavailablePage.page}
                          totalPages={unavailablePage.totalPages}
                          onPrev={() => unavailablePage.setPage((p) => p - 1)}
                          onNext={() => unavailablePage.setPage((p) => p + 1)}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  // --- COMBINED LIST VIEW ---
                  <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
                    <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
                      <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                        <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                          <tr className="align-middle">
                            <th className="px-6 py-3">App Name</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Date/Info</th>
                            <th className="px-6 py-3">Description</th>
                            {role === "admin" && (
                              <th className="px-6 py-3 text-center">Actions</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                          {unavailablePage.paginatedItems.map((system) => {
                            const isMaintenance = system.rawStatus === "maintenance" || system.status === "others";
                            return (
                              <tr
                                key={system.id}
                                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 align-middle"
                              >
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white align-middle">
                                  <div className="flex items-center gap-2">
                                    {system.title}
                                    {system.is_personal && (
                                      <span className="text-xs px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                                        Personal
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 align-middle">
                                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${isMaintenance
                                    ? "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                                    }`}>
                                    {isMaintenance ? "Maintenance" : "Coming Soon"}
                                  </span>
                                </td>
                                <td className="px-6 py-4 align-middle text-gray-500">
                                  {isMaintenance ? (
                                    "Temporarily Unavailable"
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <CalendarClock size={16} className="text-blue-500" />
                                      {system.comingSoonDate || "TBA"}
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-4 truncate max-w-xs align-middle">
                                  {system.description}
                                </td>
                                {role === "admin" && (
                                  <td className="px-6 py-4 text-center align-middle">
                                    <div className="flex items-center justify-center gap-2">
                                      <button
                                        onClick={() => handleEditSystem(system as System)}
                                        className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors"
                                        title="Edit System"
                                        style={{ width: "36px", height: "36px" }}
                                      >
                                        <Edit size={18} />
                                      </button>
                                      {!system.id.toString().startsWith("module_") && (
                                        <button
                                          onClick={() => setDeleteTarget(system)}
                                          className="flex items-center justify-center p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                                          title="Delete System"
                                          style={{ width: "36px", height: "36px" }}
                                        >
                                          <Trash2 size={18} />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <PaginationControls
                      page={unavailablePage.page}
                      totalPages={unavailablePage.totalPages}
                      onPrev={() => unavailablePage.setPage((p) => p - 1)}
                      onNext={() => unavailablePage.setPage((p) => p + 1)}
                      totalItems={[...maintenanceSystems, ...scheduledSystems].length}
                      pageSize={unavailablePageSize}
                    />
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <CalendarClock className="h-10 w-10 text-gray-400 mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 text-sm italic">
                    No systems under maintenance...
                  </p>
                </div>
              )}
            </div>

          </motion.div>
        </div>
      </motion.section>

      {/* Modals */}
      {showAdminModal && (
        <AddSystemModal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
          onSubmit={handleCreateSystem}
        />
      )}

      {showPersonalModal && (
        <AddPersonalSystemModal
          isOpen={showPersonalModal}
          onClose={() => setShowPersonalModal(false)}
          onSubmit={handleCreatePersonalSystem}
        />
      )}

      {/* --- EDIT MODALS --- */}
      {isEditModalOpen && selectedSystem && selectedSystem.id.startsWith("module_") ? (
        <EditModuleModal
          isOpen={isEditModalOpen}
          module={selectedSystem}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedSystem(null);
          }}
          onSubmit={(data) => handleEditModule(selectedSystem, data)}
        />
      ) : isEditModalOpen && selectedSystem?.is_personal ? (
        <EditPersonalSystemModal
          isOpen={isEditModalOpen}
          system={selectedSystem}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedSystem(null);
          }}
          onSubmit={handleEditPersonalSystem}
          onDelete={handleDeletePersonalSystem}
        />
      ) : isEditModalOpen && selectedSystem ? (
        <EditSystemModal
          isOpen={isEditModalOpen}
          system={selectedSystem}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedSystem(null);
          }}
          onSubmit={async (data) => {
            const token = localStorage.getItem("accessToken");
            if (!token) return;

            console.info(data)
            const payload = {
              app_name: data.system.title,
              app_url: data.system.url,
              description: data.system.description,
              icon_name: data.system.icon_name,
              color: data.system.color,
              system_icon_url: (data.system as any).system_icon_url ?? null,
              system_icon_path: (data.system as any).system_icon_path ?? null,
              is_active: data.system.isActive,
              allowed_departments: data.system.accessDepartments || [],
              status: data.system.status,
              status_custom_label: data.system.status_custom_label,
              status_description: data.system.status_description ?? "",
            };

            await api.patch(
              `/inventory/apps/${selectedSystem.id}/`,
              payload,
              { headers: { Authorization: `Bearer ${token}` } }
            );


            toast({
              title: "Success",
              description: "System updated successfully.",
            });

            await fetchAllSystems();
            setIsEditModalOpen(false);
            setSelectedSystem(null);
          }}
          onDelete={async (id: string) => {
            await api.delete(`/inventory/apps/${id}/`);
            await fetchAllSystems();
            setIsEditModalOpen(false);
            setSelectedSystem(null);
          }}
        />
      ) : null}


      {/* --- DELETE CONFIRMATION DIALOG --- */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="w-[95%] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-gray-700 dark:text-gray-200">
            Are you sure you want to delete{" "}
            {deleteTarget?.title}? This action cannot be undone.
          </div>
          <div className="flex flex-col sm:flex-row gap-2 justify-end mt-4">
            <Button
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={async () => {
                if (!deleteTarget) return;
                setIsDeleting(true);
                try {
                  await handleDeleteSystem(deleteTarget.id, deleteTarget.title);
                } finally {
                  setIsDeleting(false);
                  setDeleteTarget(null);
                }
              }}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
