"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminRoute } from "../../components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import SystemAccess from "@/components/system-access/SystemAccess";
import AddSystemModal, {
  SystemSubmitData,
} from "@/components/admin/AddSystemModal";
import EditSystemModal from "@/components/admin/EditSystemModal";
import EditModuleModal, {
  ModuleUpdateData,
} from "@/components/admin/EditModuleModal";
import { System } from "@/src/types/system";
import { Button } from "@/components/ui/button";
// Updated import to include FileText for the Access Logs button
import { Users, Package, Briefcase, Info, FileText, Building2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import api from "@/src/lib/api";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import { useToast } from "@/src/hooks/use-toast";
import { useMarketplaceStatus } from "@/src/hooks/useModuleStatus";
import OverviewCards from "@/components/admin/analytics/OverviewCards";
import { BarChart3 } from "lucide-react";

function AdminDashboardContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  // This stays "Dashboard" because this is the dashboard page
  useBreadcrumb("Dashboard");

  const [systems, setSystems] = useState<System[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSystem, setEditingSystem] = useState<System | null>(null);
  const [isEditModuleModalOpen, setIsEditModuleModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<System | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Check marketplace module status for admin tools
  const { isActive: isMarketplaceActive, refresh: refreshMarketplaceStatus } =
    useMarketplaceStatus();

  // --- Scroll lock when any modal is open ---
  useEffect(() => {
    const isAnyModalOpen =
      isAddModalOpen ||
      isEditModalOpen ||
      isEditModuleModalOpen ||
      isConfirmOpen;

    if (isAnyModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isAddModalOpen, isEditModalOpen, isConfirmOpen]);

  // --- Fetch all systems from backend ---
  const fetchSystems = async () => {
    setLoading(true);
    try {
      const res = await api.get("/inventory/apps/");

      if (res.status !== 200) throw new Error("Failed to fetch systems");

      const data: System[] = res.data.map((item: any) => ({
        ...item,
        accessDepartments:
          item.accessDepartments ?? item.allowed_departments ?? [],
      }));
      setSystems(data);
    } catch (err) {
      console.error("Error fetching systems:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystems();
  }, []);

  const API_BASE = "/inventory";

  // --- Add system ---
  const handleAddSystem = async (data: SystemSubmitData): Promise<void> => {
    // Create system
    const payload = {
      app_name: data.system.title,
      app_url: data.system.url,
      description: data.system.description,
      icon_name: data.system.icon_name,
      color: data.system.color,
      system_icon_url: (data.system as any).system_icon_url ?? null,
      system_icon_path: (data.system as any).system_icon_path ?? null,
      is_active: data.system.isActive,
      status: (data.system as any).status || "active",
      status_custom_label: (data.system as any).status_custom_label ?? "",
      status_description: (data.system as any).status_description ?? "",
      scheduled_at: data.system.comingSoonDate
        ? data.system.comingSoonDate.toString()
        : null,
      allowed_roles: data.system.accessRoles || [],
      allowed_departments: data.system.accessDepartments || [],
    };

    const res = await api.post("/inventory/apps/", payload);

    if (res.status !== 201) {
      throw new Error("Failed to create system");
    }

    // Close modal and refresh
    setIsAddModalOpen(false);
    setRefreshTrigger((prev) => prev + 1);
    await refreshMarketplaceStatus();

    // Show toast
    toast({
      title: "Success",
      description: `System "${data.system.title}" added successfully.`,
    });
  };

  const handleEditSystem = (system: System) => {
    if (typeof system.id === "string" && system.id.startsWith("module_")) {
      setEditingModule(system);
      setIsEditModuleModalOpen(true);
      return;
    }

    setEditingSystem(system);
    setIsEditModalOpen(true);
  };

  // --- Update system ---
  const handleUpdateSystem = async (data: SystemSubmitData): Promise<void> => {
    if (!editingSystem) return;

    // Prevent editing modules - they can only be toggled
    if (
      typeof editingSystem.id === "string" &&
      editingSystem.id.startsWith("module_")
    ) {
      toast({
        title: "Cannot Edit Module",
        description:
          "Modules can only be enabled/disabled, not edited. Use the toggle feature instead.",
        variant: "destructive",
      });
      return;
    }

    const updatedSystem = data.system;

    try {
      const payload = {
        app_name: updatedSystem.title,
        app_url: updatedSystem.url,
        description: updatedSystem.description,
        icon_name: updatedSystem.icon_name,
        color: updatedSystem.color,
        system_icon_url: (updatedSystem as any).system_icon_url ?? null,
        system_icon_path: (updatedSystem as any).system_icon_path ?? null,
        is_active: updatedSystem.isActive,
        status: (updatedSystem as any).status ?? "active",
        status_custom_label: (updatedSystem as any).status_custom_label ?? "",
        status_description: (updatedSystem as any).status_description ?? "",
        allowed_roles: updatedSystem.accessRoles || [],
        allowed_departments: updatedSystem.accessDepartments || [],
      };

      const res = await api.patch(
        `${API_BASE}/apps/${editingSystem.id}/`,
        payload,
      );

      if (res.status !== 200) throw new Error("Failed to update system");

      setIsEditModalOpen(false);
      setEditingSystem(null);

      // Fetch fresh data from API
      await fetchSystems();

      // Trigger SystemAccess to refresh
      setRefreshTrigger((prev) => prev + 1);
      await refreshMarketplaceStatus();

      toast({
        title: "Success",
        description: `System "${updatedSystem.title}" updated successfully.`,
      });
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleDeleteSystem = async (id: number | string) => {
    // Prevent deleting modules
    if (typeof id === "string" && id.startsWith("module_")) {
      toast({
        title: "Cannot Delete Module",
        description:
          "System modules cannot be deleted. You can only enable or disable them.",
        variant: "destructive",
      });
      return;
    }

    try {
      const res = await api.delete(`/inventory/apps/${id}/force-delete/`);

      if (res.status !== 204) throw new Error("Failed to delete system");

      setRefreshTrigger((prev) => prev + 1);
      await refreshMarketplaceStatus();

      toast({
        title: "Success",
        description: "System deleted successfully.",
      });
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    console.log("🔄 Admin handleToggleFavorite called:", { id, isFavorite });
    console.log(
      "ℹ️ Admin: SystemAccess handles everything internally. No action needed.",
    );
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingSystem(null);
  };

  const closeEditModuleModal = () => {
    setIsEditModuleModalOpen(false);
    setEditingModule(null);
  };

  const handleUpdateModule = async (data: ModuleUpdateData): Promise<void> => {
    if (!editingModule?.moduleId) {
      toast({
        title: "Missing Module Identifier",
        description: "Unable to update module because its ID is missing.",
        variant: "destructive",
      });
      return;
    }

    try {
      const payload = {
        name: data.name,
        description: data.description,
        category: data.category,
        module_type: data.module_type,
        client_route: data.client_route,
        admin_route: data.admin_route,
        api_prefix: data.api_prefix,
        is_active: data.is_active,
      };

      const res = await api.patch(
        `${API_BASE}/modules/${editingModule.moduleId}/`,
        payload,
      );

      if (res.status !== 200) throw new Error("Failed to update module");

      setIsEditModuleModalOpen(false);
      setEditingModule(null);

      setRefreshTrigger((prev) => prev + 1);
      if (editingModule.moduleCode === "client_marketplace") {
        await refreshMarketplaceStatus();
      }

      toast({
        title: "Success",
        description: `Module "${data.name}" updated successfully.`,
      });
    } catch (err) {
      console.error("Module update failed:", err);
      toast({
        title: "Error",
        description: "Failed to update module.",
        variant: "destructive",
      });
    }
  };

  const handleManageClientsClick = () => {
    if (!isMarketplaceActive) {
      toast({
        title: "Module Disabled",
        description:
          "The Manage Clients module is currently disabled. Enable the Client Marketplace module first.",
        variant: "destructive",
      });
      return;
    }
    router.push("/admin/client-management");
  };

  const handleManageProductsClick = () => {
    if (!isMarketplaceActive) {
      toast({
        title: "Module Disabled",
        description:
          "The Manage Products module is currently disabled. Enable the Client Marketplace module first.",
        variant: "destructive",
      });
      return;
    }
    router.push("/admin/product-management");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300 mb-20">
      {/* Navbar */}
      <Navbar role="admin" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <AdminBreadcrumb className="mb-4" />


        {/* Dashboard Header - OPTIMIZED */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
          {/* Title Section */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Admin Dashboard
            </h1>

            {/* Info Icon with Tooltip */}
            <div className="relative group hidden sm:flex items-center">
              <Info className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-help transition-colors" />

              {/* Tooltip Content */}
              <div className="absolute left-full ml-2 w-max px-3 py-1.5 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                Manage systems, access, employees, and products.
                <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-800"></div>
              </div>
            </div>
          </div>

          {/* Action Buttons - OPTIMIZED */}
          <div className="flex flex-wrap gap-3 w-full sm:w-auto sm:justify-end">
            <Button
              className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm flex-1 sm:flex-initial"
              onClick={() => router.push("/admin/analytics")}
            >
              <BarChart3 className="h-4 w-4 sm:mr-3" />
              &nbsp;&nbsp;
              <span className="hidden sm:inline">View Analytics</span>
            </Button>

            <Button
              className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm flex-1 sm:flex-initial"
              onClick={() => router.push("/admin/employee-management")}
            >
              <Users className="h-4 w-4 sm:mr-3" />
              &nbsp;&nbsp;
              <span className="hidden sm:inline">Manage Employees</span>
            </Button>

            <Button
              className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm flex-1 sm:flex-initial"
              onClick={() => router.push("/admin/department-management")}
            >
              <Building2 className="h-4 w-4 sm:mr-3" />
              &nbsp;&nbsp;
              <span className="hidden sm:inline">Manage Departments</span>
            </Button>

            {isMarketplaceActive && (
              <Button
                className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm flex-1 sm:flex-initial"
                onClick={handleManageClientsClick}
              >
                <Briefcase className="h-4 w-4 sm:mr-3" /> &nbsp;&nbsp;
                <span className="hidden sm:inline">Manage Clients</span>
              </Button>
            )}

            {isMarketplaceActive && (
              <Button
                className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm flex-1 sm:flex-initial"
                onClick={handleManageProductsClick}
              >
                <Package className="h-4 w-4 sm:mr-3" /> &nbsp;&nbsp;
                <span className="hidden sm:inline">Manage Products</span>
              </Button>
            )}

            <Button
              className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm flex-1 sm:flex-initial"
              onClick={() => router.push("/admin/access-logs")}
            >
              <FileText className="h-4 w-4 sm:mr-3" /> &nbsp;&nbsp;
              <span className="hidden sm:inline">Access Logs</span>
            </Button>
          </div>
        </div>

        {/* Analytics Overview Cards */}
        <div className="mb-8">
          <OverviewCards onViewFullAnalytics={() => router.push("/admin/analytics")} />
        </div>


        {/* System Access */}
        <SystemAccess
          key={refreshTrigger}
          role="admin"
          onEditSystem={handleEditSystem}
          onDeleteSystem={handleDeleteSystem}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          refreshTrigger={refreshTrigger}
          onToggleFavorite={handleToggleFavorite}
          onModuleToggle={async (moduleCode, isActive) => {
            await refreshMarketplaceStatus();
          }}
        />
      </main>

      <AddSystemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddSystem}
      />

      <EditSystemModal
        isOpen={isEditModalOpen}
        system={editingSystem}
        onClose={closeEditModal}
        onSubmit={handleUpdateSystem}
      />

      <EditModuleModal
        isOpen={isEditModuleModalOpen}
        module={editingModule}
        onClose={closeEditModuleModal}
        onSubmit={handleUpdateModule}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminRoute>
      <AdminDashboardContent />
    </AdminRoute>
  );
}
