"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useToast } from "@/src/hooks/use-toast";
import { System } from "@/src/types/system";
import { Employee } from "@/src/types/employee";
import { ModuleUpdateData } from "@/components/admin/EditModuleModal";
import type { PersonalSystemSubmitData } from "@/components/employee/AddPersonalSystemModal";
import { PersonalSystemUpdateData } from "@/components/employee/EditPersonalSystemModal";
import api from "@/src/lib/api";
import { PanInfo } from "framer-motion";

// --- CONFIGURATION ---
const DROP_BUFFER = 60;
const SCROLL_THRESHOLD = 150;
const SCROLL_SPEED = 10;

export interface ExtendedSystem extends Omit<System, "comingSoonDate" | "iconUrl"> {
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
  is_personal?: boolean;
  owner_employee_id?: number;
}

export type SystemAccessRole = "admin" | "employee" | "it_employee" | "hr_employee";

export interface UseSystemAccessOptions {
  role: SystemAccessRole;
  currentUserId?: number;
  userDepartment?: string | null;
  refreshTrigger?: number;
  onToggleFavoriteCallback?: (id: string, isFavorite: boolean) => void;
  onModuleToggle?: (moduleCode: string, isActive: boolean) => void;
}

export function canEditSystem(
  system: ExtendedSystem,
  currentUserId: number | undefined,
  role: SystemAccessRole
): boolean {
  if (role === "admin") return true;
  if (system.is_personal && system.owner_employee_id === currentUserId) return true;
  return false;
}

export function useSystemAccess({
  role,
  currentUserId,
  userDepartment,
  refreshTrigger,
  onToggleFavoriteCallback,
  onModuleToggle,
}: UseSystemAccessOptions) {
  // --- VIEW ---
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isMobile, setIsMobile] = useState(false);

  // --- DATA ---
  const [allSystems, setAllSystems] = useState<ExtendedSystem[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Array<{ id: number; name: string; slug: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Record<string, boolean>>({});

  // --- FILTER ---
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [showExtraFilters, setShowExtraFilters] = useState(false);
  const [maxExtraVisible, setMaxExtraVisible] = useState<number>(Infinity);

  // --- MODALS ---
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showPersonalModal, setShowPersonalModal] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<ExtendedSystem | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExtendedSystem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- DRAG ---
  const [isDragging, setIsDragging] = useState(false);
  const [draggingSource, setDraggingSource] = useState<
    "list" | "favorites" | "maintenance" | "scheduled" | "inactive" | null
  >(null);
  const [isOverFavorites, setIsOverFavorites] = useState(false);
  const [isOverMainList, setIsOverMainList] = useState(false);
  const [isOverMaintenance, setIsOverMaintenance] = useState(false);
  const [isOverInactive, setIsOverInactive] = useState(false);

  // --- REFS ---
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

  const { toast } = useToast();

  // --- MOBILE DETECTION ---
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // --- BODY SCROLL LOCK ---
  useEffect(() => {
    document.body.style.overflow = deleteTarget ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [deleteTarget]);

  // --- AUTO SCROLL ---
  const stopAutoScroll = () => {
    if (scrollFrameRef.current) {
      cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    }
  };

  const startAutoScroll = (direction: "up" | "down") => {
    if (scrollFrameRef.current) return;
    const scrollStep = () => {
      window.scrollBy(0, direction === "up" ? -SCROLL_SPEED : SCROLL_SPEED);
      scrollFrameRef.current = requestAnimationFrame(scrollStep);
    };
    scrollFrameRef.current = requestAnimationFrame(scrollStep);
  };

  useEffect(() => () => stopAutoScroll(), []);

  // --- FETCH ---
  const fetchDepartments = useCallback(async () => {
    try {
      const response = await api.get("/auth/departments/");
      setDepartments(response.data);
    } catch (error) {
      console.error("Failed to fetch departments:", error);
    }
  }, []);

  const fetchAllSystems = useCallback(async (silent = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    try {
      if (!silent) setIsLoading(true);
      const [appsResponse, modulesResponse] = await Promise.all([
        api.get("/inventory/apps/"),
        api.get("/inventory/modules/").catch(() => ({ data: [] })),
      ]);

      const appsMappedData: ExtendedSystem[] = appsResponse.data.map((app: any) => {
        let rawStatus: "active" | "inactive" | "maintenance" | "scheduled";
        if (app.status === "maintenance" || app.is_under_maintenance) {
          rawStatus = "maintenance";
        } else if (app.status === "scheduled" || app.status === "coming_soon") {
          // ↑ ADD "coming_soon" here
          rawStatus = "scheduled";
        } else if (app.status === "inactive") {
          rawStatus = "inactive";
        } else if (app.status === "active") {
          rawStatus = "active";
        } else {
          rawStatus = "active"; // safe fallback instead of unpredictable value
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
          rawStatus,
          accessDepartments: app.allowed_departments ?? [],
          department_names: app.department_names ?? [],
          comingSoonDate: app.scheduled_at ? new Date(app.scheduled_at).toLocaleDateString() : "",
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

      setAllSystems([...appsMappedData, ...modulesMappedData]);
    } catch (error) {
      console.error("Failed to fetch systems:", error);
    } finally {
      isFetchingRef.current = false;
      if (!silent) setTimeout(() => setIsLoading(false), 500);
    }
  }, [role]);

  const fetchUserFavorites = useCallback(async () => {
    if (isFetchingFavoritesRef.current) return;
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
          if (item.module?.code) return `module_${item.module.code}`;
          return null;
        })
        .filter((id): id is string => id !== null);
      setFavoriteIds(ids);
    } catch (error) {
      console.error("Failed to fetch user favorites:", error);
    } finally {
      isFetchingFavoritesRef.current = false;
    }
  }, [allSystems]);

  // --- EFFECTS ---
  useEffect(() => {
    fetchDepartments();
    fetchAllSystems();
  }, [refreshTrigger, fetchDepartments, fetchAllSystems]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchAllSystems(true);
      fetchUserFavorites();
    }, 3000);
    return () => clearInterval(intervalId);
  }, [fetchAllSystems, fetchUserFavorites]);

  useEffect(() => {
    if (allSystems.length > 0) fetchUserFavorites();
  }, [allSystems, fetchUserFavorites]);

  // --- HANDLERS ---
  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    const targetId = String(id);
    setOptimisticUpdates((prev) => ({ ...prev, [targetId]: isFavorite }));
    try {
      if (targetId.startsWith("module_")) {
        const system = allSystems.find((s) => s.id === targetId);
        if (!system?.moduleId) return;
        await api.post("/inventory/favorites/toggle/", { module_id: system.moduleId });
      } else {
        await api.post("/inventory/favorites/toggle/", { app_id: Number(targetId) });
      }
      setFavoriteIds((prev) =>
        isFavorite ? [...new Set([...prev, targetId])] : prev.filter((id) => id !== targetId)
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

  const handleEditSystem = (system: System) => {
    setSelectedSystem(system as ExtendedSystem);
    setIsEditModalOpen(true);
  };

  const handleDeleteSystem = async (id: string, title: string) => {
    try {
      await api.delete(`/inventory/apps/${id}/`);
      await api.post("/notifications/broadcast/", { message: `Deleted system: ${title}` });
      toast({ title: "Success", description: `System "${title}" deleted successfully.` });
      setAllSystems((prev) => prev.filter((sys) => sys.id !== id));
      await fetchAllSystems();
    } catch (err) {
      console.error("Failed to delete system:", err);
      toast({ title: "Error", description: "Failed to delete system.", variant: "destructive" });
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
        await api.post(`/inventory/modules/toggle-by-code/`, { code: moduleCode, is_active: isActive });
        toast({ title: "Success", description: `Module ${systemTitle} ${isActive ? "enabled" : "disabled"}.` });
        try {
          await api.post("/notifications/broadcast/", {
            message: `Module ${systemTitle} ${isActive ? "enabled" : "disabled"}.`,
          });
        } catch (e) {
          console.error("Failed to post module notification", e);
        }
        if (onModuleToggle) onModuleToggle(moduleCode, isActive);
      } else {
        const payload: any = {};
        if (newStatus === "active") {
          payload.status = "active"; payload.is_active = true;
          payload.scheduled_at = null;
        } else if (newStatus === "maintenance") {
          payload.status = "maintenance"; payload.is_active = false;
          payload.scheduled_at = null;
        } else if (newStatus === "scheduled") {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          payload.status = "scheduled"; payload.is_active = false;
          payload.scheduled_at = tomorrow.toISOString().split("T")[0];
        } else if (newStatus === "inactive") {
          payload.status = "inactive"; payload.is_active = false;
          payload.is_under_maintenance = false; payload.scheduled_at = null;
        }
        await api.patch(`/inventory/apps/${id}/`, payload);
        try {
          await api.post("/notifications/broadcast/", {
            message: `System "${systemTitle}" updated to ${newStatus} status`,
          });
        } catch (e) {
          console.error("Failed to post system notification", e);
        }
        const statusMessage: Record<string, string> = {
          active: `System "${systemTitle}" is now active.`,
          maintenance: `System "${systemTitle}" moved to maintenance.`,
          scheduled: `System "${systemTitle}" scheduled for later activation.`,
          inactive: `System "${systemTitle}" has been deactivated.`,
        };
        toast({ title: "Success", description: statusMessage[newStatus] || `System "${systemTitle}" status updated.` });
      }
      await fetchAllSystems();
    } catch (err: any) {
      console.error("Failed to update status:", err?.response?.data || err.message);
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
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
        ...(data.newCategoryName && { new_category_name: data.newCategoryName }),
      };
      await api.post("/inventory/apps/", payload);
      toast({ title: "Success", description: "System created successfully." });
      await fetchAllSystems();
      setShowAdminModal(false);
    } catch (err: any) {
      console.error("Failed to create system:", err?.response?.data || err);
      toast({ title: "Error", description: "Failed to create system.", variant: "destructive" });
    }
  };

  const handleCreatePersonalSystem = async (data: PersonalSystemSubmitData) => {
    try {
      await api.post("/inventory/apps/", data);
      toast({ title: "Success", description: "Personal system created" });
      await fetchAllSystems();
      setShowPersonalModal(false);
    } catch (err: any) {
      console.error("Failed to create personal system:", err?.response?.data || err);
      throw err;
    }
  };

  const handleEditPersonalSystem = async (id: string, data: PersonalSystemUpdateData) => {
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
        is_active: data.isActive,
        is_under_maintenance: data.isUnderMaintenance,
      };

      await api.patch(`/inventory/apps/${id}/`, payload);
      toast({ title: "Success", description: "Personal system updated successfully." });
      await fetchAllSystems();
      setIsEditModalOpen(false);
      setSelectedSystem(null);
    } catch (err: any) {
      console.error("Failed to update personal system:", err?.response?.data || err);
      toast({ title: "Error", description: "Failed to update personal system.", variant: "destructive" });
      throw err;
    }
  };

  const handleDeletePersonalSystem = async (id: string) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;
      await api.delete(`/inventory/apps/${id}/`);
      toast({ title: "Success", description: "Personal system deleted successfully." });
      await fetchAllSystems();
    } catch (err: any) {
      console.error("Failed to delete personal system:", err?.response?.data || err);
      toast({ title: "Error", description: "Failed to delete personal system.", variant: "destructive" });
      throw err;
    }
  };

  const handleEditModule = async (module: ExtendedSystem, data: ModuleUpdateData) => {
    try {
      await api.patch(`/inventory/modules/${module.moduleId}/`, data);
      toast({ title: "Success", description: "Module updated successfully." });
      await fetchAllSystems();
      setIsEditModalOpen(false);
      setSelectedSystem(null);
    } catch (err: any) {
      console.error("Failed to update module:", err?.response?.data || err);
      toast({ title: "Error", description: "Failed to update module.", variant: "destructive" });
      throw err;
    }
  };

  const handleEditSystemSubmit = async (data: any) => {
    const token = localStorage.getItem("accessToken");
    if (!token || !selectedSystem) return;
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
    await api.patch(`/inventory/apps/${selectedSystem.id}/`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    toast({ title: "Success", description: "System updated successfully." });
    await fetchAllSystems();
    setIsEditModalOpen(false);
    setSelectedSystem(null);
  };

  const handleEditSystemDelete = async (id: string) => {
    await api.delete(`/inventory/apps/${id}/`);
    await fetchAllSystems();
    setIsEditModalOpen(false);
    setSelectedSystem(null);
  };

  // --- DRAG HANDLERS ---
  const checkCollision = (rect: DOMRect, point: { x: number; y: number }) =>
    point.x >= rect.left - DROP_BUFFER &&
    point.x <= rect.right + DROP_BUFFER &&
    point.y >= rect.top &&
    point.y <= rect.bottom;

  const handleDrag = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const point = {
      x: "clientX" in event ? (event as MouseEvent).clientX
        : "touches" in event && (event as TouchEvent).touches[0]
          ? (event as TouchEvent).touches[0].clientX : info.point.x,
      y: "clientY" in event ? (event as MouseEvent).clientY
        : "touches" in event && (event as TouchEvent).touches[0]
          ? (event as TouchEvent).touches[0].clientY : info.point.y,
    };

    if (point.y < SCROLL_THRESHOLD) startAutoScroll("up");
    else if (point.y > window.innerHeight - SCROLL_THRESHOLD) startAutoScroll("down");
    else stopAutoScroll();

    const zones = [
      { name: "favorites", ref: favoritesDropZoneRef },
      { name: "mainList", ref: mainListRef },
      { name: "maintenance", ref: maintenanceSectionRef },
      { name: "inactive", ref: inactiveSectionRef },
    ]
      .filter((z) => z.ref.current)
      .map((z) => ({
        name: z.name,
        isOver: checkCollision(z.ref.current!.getBoundingClientRect(), point),
        rect: z.ref.current!.getBoundingClientRect(),
      }));

    const collidingZones = zones.filter((z) => z.isOver);
    const closestZone = collidingZones.length > 0
      ? collidingZones.reduce((closest, current) =>
        Math.abs(current.rect.top - point.y) < Math.abs(closest.rect.top - point.y) ? current : closest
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

    if (source === "list" && isOverFavorites) handleToggleFavorite(systemId, true);
    else if (source === "favorites" && isOverMainList) handleToggleFavorite(systemId, false);

    if (role === "admin") {
      if (source === "list") {
        if (isOverInactive) handleUpdateStatus(systemId, "inactive");
        else if (isOverMaintenance) handleUpdateStatus(systemId, "maintenance");
      } else if (source === "inactive") {
        if (isOverMainList) handleUpdateStatus(systemId, "active");
        else if (isOverMaintenance) handleUpdateStatus(systemId, "maintenance");
      } else if (source === "maintenance" || source === "scheduled") {
        if (isOverMainList) handleUpdateStatus(systemId, "active");
        else if (isOverInactive) handleUpdateStatus(systemId, "inactive");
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

  // --- COMPUTED DATA ---
  const systemsWithFavorites = useMemo(() =>
    allSystems.map((sys) => {
      const id = String(sys.id);
      if (id in optimisticUpdates) return { ...sys, is_favorite: optimisticUpdates[id] };
      return { ...sys, is_favorite: favoriteIds.includes(id) };
    }),
    [allSystems, favoriteIds, optimisticUpdates]
  );

  const analytics = useMemo(() => {
    const total = allSystems.length;
    const active = allSystems.filter((s) => s.rawStatus === "active").length;
    return { total, active, inactive: total - active };
  }, [allSystems]);

  const dynamicFilters = useMemo(() => {
    const deptSlugToName = new Map<string, string>();
    departments.forEach((dept) => { if (dept.slug) deptSlugToName.set(dept.slug, dept.name); });
    systemsWithFavorites.forEach((s) => {
      if (s.accessDepartments && s.department_names && s.accessDepartments.length === s.department_names.length) {
        s.accessDepartments.forEach((slug, idx) => {
          if (!deptSlugToName.has(slug)) deptSlugToName.set(slug, s.department_names![idx]);
        });
      }
    });

    const departmentsSet = new Set<string>();
    systemsWithFavorites.forEach((s) => {
      if (s.is_personal) return; // ← ADD THIS
      if (s.accessDepartments && Array.isArray(s.accessDepartments)) {
        s.accessDepartments.forEach((dept: string) => departmentsSet.add(dept));
      }
    });

    let departmentSlugs = Array.from(departmentsSet).sort();

    // For employees, only show their own department
    if (role !== "admin" && userDepartment) {
      departmentSlugs = departmentSlugs.filter((slug) => slug === userDepartment);
    }

    const generated = departmentSlugs.map((deptSlug) => ({
      id: deptSlug,
      label: deptSlugToName.get(deptSlug) || deptSlug,
      color: "bg-blue-500",
    }));

    const filters = [{ id: "All", label: "All", color: "bg-slate-600" }, ...generated];
    if (role !== "admin") filters.push({ id: "Personal", label: "Personal Systems", color: "bg-purple-500" });
    return filters;
  }, [systemsWithFavorites, role, userDepartment, departments]);

  const mainFilterIds = useMemo(() => {
    const ids = new Set<string>(["All"]);
    if (role !== "admin") ids.add("Personal");
    if (userDepartment) ids.add(userDepartment);
    return ids;
  }, [userDepartment, role]);

  const filtersForDisplay = useMemo(() => {
    const main = dynamicFilters.filter((f) => mainFilterIds.has(f.id));
    let extra = dynamicFilters.filter((f) => !mainFilterIds.has(f.id));

    // Employees don't have extra filters
    if (role !== "admin") {
      extra = [];
    }

    const activeIsMain = mainFilterIds.has(activeFilter);
    const activeFilterObj = dynamicFilters.find((f) => f.id === activeFilter);
    const visible = [...main];
    if (!activeIsMain && activeFilterObj && !visible.some((f) => f.id === activeFilterObj.id) && !showExtraFilters) {
      const activeIndexInExtra = extra.findIndex((f) => f.id === activeFilter);
      const willBeShownInExtra = activeIndexInExtra >= 0 && activeIndexInExtra < maxExtraVisible;
      if (!willBeShownInExtra) visible.push(activeFilterObj);
    }
    return { visible, extra };
  }, [dynamicFilters, mainFilterIds, activeFilter, maxExtraVisible, showExtraFilters, role]);

  useEffect(() => {
    if (dynamicFilters.length > 0 && !dynamicFilters.some((f) => f.id === activeFilter)) {
      setActiveFilter("All");
    }
  }, [dynamicFilters, activeFilter]);

  const filteredSystems = useMemo(() => {
    let result = allSystems;
    if (activeFilter === "Personal") {
      result = result.filter((sys) => sys.is_personal && sys.owner_employee_id === currentUserId);
    } else if (activeFilter !== "All") {
      result = result.filter(
        (sys) =>
          !sys.is_personal && // ← STILL MISSING in your current code
          (!sys.accessDepartments ||
            sys.accessDepartments.length === 0 ||
            (Array.isArray(sys.accessDepartments) && sys.accessDepartments.includes(activeFilter)))
      );
    } else {
      // activeFilter === "All": still exclude OTHER users' personal systems
      result = result.filter(
        (sys) => !sys.is_personal || sys.owner_employee_id === currentUserId // ✅ ADD THIS BLOCK
      );
    }
    return result.filter(
      (sys) => !favoriteIds.includes(String(sys.id)) && optimisticUpdates[String(sys.id)] !== true
    );
  }, [allSystems, activeFilter, favoriteIds, optimisticUpdates, currentUserId]);

  const activeSystems = useMemo(() => filteredSystems.filter((s) => s.rawStatus === "active"), [filteredSystems]);
  const scheduledSystems = useMemo(() => filteredSystems.filter((s) => s.rawStatus === "scheduled"), [filteredSystems]);
  const maintenanceSystems = useMemo(
    () => filteredSystems.filter((s) => s.status === "others" || s.rawStatus === "maintenance"),
    [filteredSystems]
  );
  const inactiveSystems = useMemo(() => filteredSystems.filter((s) => s.rawStatus === "inactive"), [filteredSystems]);
  const favoriteSystems = useMemo(() => systemsWithFavorites.filter((s) => s.is_favorite), [systemsWithFavorites]);

  const hasOptimisticAdds = Object.values(optimisticUpdates).some((v) => v === true);
  const shouldShowFavorites =
    isLoading || favoriteSystems.length > 0 || hasOptimisticAdds || (isDragging && draggingSource === "list");

  return {
    // view
    viewMode, setViewMode,
    isMobile,
    // data
    allSystems,
    analytics,
    isLoading,
    employees,
    // computed systems
    activeSystems, scheduledSystems, maintenanceSystems, inactiveSystems,
    favoriteSystems, systemsWithFavorites,
    shouldShowFavorites,
    // filters
    activeFilter, setActiveFilter,
    showExtraFilters, setShowExtraFilters,
    maxExtraVisible, setMaxExtraVisible,
    dynamicFilters, filtersForDisplay, mainFilterIds,
    // drag state
    isDragging, setIsDragging,
    draggingSource, setDraggingSource,
    isOverFavorites, isOverMainList, isOverMaintenance, isOverInactive,
    // refs
    favoritesContainerRef, favoritesDropZoneRef, mainListRef,
    maintenanceSectionRef, inactiveSectionRef, filtersRowRef, filtersMeasureRef,
    // modals
    showAdminModal, setShowAdminModal,
    showPersonalModal, setShowPersonalModal,
    selectedSystem, setSelectedSystem,
    isEditModalOpen, setIsEditModalOpen,
    deleteTarget, setDeleteTarget,
    isDeleting, setIsDeleting,
    // handlers
    handleToggleFavorite,
    handleEditSystem,
    handleDeleteSystem,
    handleUpdateStatus,
    handleDrag,
    handleDragEnd,
    handleCreateSystem,
    handleCreatePersonalSystem,
    handleEditPersonalSystem,
    handleDeletePersonalSystem,
    handleEditModule,
    handleEditSystemSubmit,
    handleEditSystemDelete,
    fetchAllSystems,
  };
}
