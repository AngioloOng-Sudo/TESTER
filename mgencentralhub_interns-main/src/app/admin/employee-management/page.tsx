"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import { X, FilterX } from "lucide-react";
import EmployeeList, {
  Employee,
} from "@/components/admin/employee-management/EmployeeList";
import AddEmployeeModal from "@/components/admin/employee-management/AddEmployeeModal";
import EditEmployeeModal from "@/components/admin/employee-management/EditEmployeeModal";
import EmployeeDetailsModal from "@/components/admin/employee-management/EmployeeDetailsModal";
import PaginationControls from "@/components/admin/PaginationControls";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import {
  Search,
  Plus,
  Users,
  CheckCircle,
  XCircle,
  Loader2,
  Trash2,
  Pencil,
  Info,
  RefreshCw,
  ChevronDown,
  Check,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import api from "@/src/lib/api";
import { useRouter } from "next/navigation";
import { useToast } from "@/src/hooks/use-toast";

// --- EXPORT LIBRARIES ---
import XLSX from "xlsx-js-style";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Helper interface for the dropdown options
interface LookupItem {
  id: number;
  name: string;
}

// --- ACTION ICON BUTTON ---
const ActionIconButton = ({
  icon: Icon,
  onClick,
  variant,
}: {
  icon: any;
  onClick: (e: React.MouseEvent) => void;
  variant: "blue" | "yellow" | "red";
}) => {
  const styles = {
    blue: "bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50",
    yellow:
      "bg-yellow-100 text-yellow-600 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50",
    red: "bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50",
  };

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick(e);
      }}
      className={`h-9 w-9 flex items-center justify-center rounded-lg transition-all duration-200 shadow-sm hover:scale-105 active:scale-95 ${styles[variant]}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
};

export default function EmployeeManagementPage() {
  // --- 1. Data States ---
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Big Loader
  const [isRefreshing, setIsRefreshing] = useState(false); // Button Loader
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const router = useRouter();
  useBreadcrumb("Employee Management");
  const { toast } = useToast();

  // --- 2. Modal State ---
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // --- 3. Filters ---
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [systemRoleFilter, setSystemRoleFilter] = useState("all");

  // NEW: Lookup Data for Filters
  const [departments, setDepartments] = useState<LookupItem[]>([]);

  // --- ADD/DELETE LOOKUP STATES ---
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");

  // States for MANAGE (Delete) Modals
  const [isManageDeptOpen, setIsManageDeptOpen] = useState(false);

  // States for EDIT LOOKUP Modals (Selection Lists)
  const [isEditListDeptOpen, setIsEditListDeptOpen] = useState(false);

  // States for EDIT LOOKUP VALUE (Input Modal)
  const [isEditLookupValueOpen, setIsEditLookupValueOpen] = useState(false);
  const [lookupToEdit, setLookupToEdit] = useState<{
    type: "department";
    id: number;
    name: string;
  } | null>(null);
  const [editLookupName, setEditLookupName] = useState("");

  // State for Confirmation before deleting a lookup
  const [lookupToDelete, setLookupToDelete] = useState<{
    type: "department";
    id: number;
    name: string;
  } | null>(null);
  const [isLookupDeleteConfirmOpen, setIsLookupDeleteConfirmOpen] =
    useState(false);

  const [isCreatingLookup, setIsCreatingLookup] = useState(false);

  // Employee Delete States
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Helper to show the unified popup ---
  // --- 4. Fetch Employees (With Loading Control) ---
  const fetchEmployees = async (showLoading: boolean = true) => {
    if (showLoading) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const response = await api.get("/auth/employees/");
      setEmployees(response.data);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      // Turn off both loaders
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const fetchLookups = async () => {
    try {
      const [deptRes] = await Promise.all([api.get("/auth/departments/")]);
      setDepartments(deptRes.data);
    } catch (error) {
      console.error("Failed to fetch filter options:", error);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchLookups();
  }, []);

  useEffect(() => {
    if (!employeeToDelete) return;

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollBarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [employeeToDelete]);

  // --- 5. Handle Refresh (Trigger Big Loader) ---
  const handleRefresh = async () => {
    await Promise.all([fetchEmployees(true), fetchLookups()]);
  };

  // --- CREATE LOGIC ---
  const handleCreateDepartment = async () => {
    if (!newDeptName.trim()) return;
    setIsCreatingLookup(true);
    try {
      await api.post("/auth/departments/", { name: newDeptName });
      await fetchLookups();
      setIsAddDeptModalOpen(false);
      setNewDeptName("");
      toast({
        title: "Success",
        description: "Department added successfully",
        variant: "default",
      });
    } catch (error) {
      console.error("Failed to add department", error);
      toast({
        title: "Error",
        description: "Failed to add department",
        variant: "destructive",
      });
    } finally {
      setIsCreatingLookup(false);
    }
  };

  // --- EDIT LOOKUP LOGIC ---
  const initiateEditLookup = (item: LookupItem, type: "department") => {
    setLookupToEdit({ type, id: item.id, name: item.name });
    setEditLookupName(item.name);
    setIsEditListDeptOpen(false);
    setIsEditLookupValueOpen(true);
  };

  const handleUpdateLookup = async () => {
    if (!lookupToEdit || !editLookupName.trim()) return;
    setIsCreatingLookup(true);
    const endpoint = "/auth/departments/";
    try {
      await api.put(`${endpoint}${lookupToEdit.id}/`, { name: editLookupName });
      await fetchLookups();
      setIsEditLookupValueOpen(false);
      setLookupToEdit(null);
      setEditLookupName("");
      toast({
        title: "Success",
        description: "Department updated successfully",
        variant: "default",
      });
      fetchEmployees(false);
    } catch (error) {
      console.error("Failed to update department", error);
      toast({
        title: "Error",
        description: "Failed to update department",
        variant: "destructive",
      });
    } finally {
      setIsCreatingLookup(false);
    }
  };

  // --- DELETE LOOKUP LOGIC ---
  const initiateDeleteLookup = (item: LookupItem, type: "department") => {
    setLookupToDelete({ type, id: item.id, name: item.name });
    setIsLookupDeleteConfirmOpen(true);
  };

  const handleConfirmDeleteLookup = async () => {
    if (!lookupToDelete) return;
    setIsCreatingLookup(true);
    const endpoint = "/auth/departments/";
    try {
      await api.delete(`${endpoint}${lookupToDelete.id}/`);
      await fetchLookups();
      setIsLookupDeleteConfirmOpen(false);
      setLookupToDelete(null);
      toast({
        title: "Deleted",
        description: "Department deleted successfully",
        variant: "default",
      });
    } catch (error) {
      console.error("Failed to delete lookup", error);
      toast({
        title: "Error",
        description: "Failed to delete item. It might be in use.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingLookup(false);
    }
  };

  const handleAddClick = () => {
    setIsAddOpen(true);
  };

  const handleEmployeeAdded = () => {
    fetchEmployees(false);
    setIsAddOpen(false);
    toast({
      title: "Added Successfully",
      description: "New employee has been added successfully.",
      variant: "default",
    });
  };

  const handleEdit = (emp: Employee) => {
    setSelectedEmployee(emp);
    setIsEditOpen(true);
  };

  const handleEmployeeUpdated = async () => {
    await fetchEmployees(false);
    setIsEditOpen(false);
    setSelectedEmployee(null);
  };

  const handleDelete = (emp: Employee) => {
    setEmployeeToDelete(emp);
  };

  // --- Handle Confirm Delete Employee ---
  const handleConfirmDeleteEmployee = async () => {
    if (!employeeToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/auth/employees/${employeeToDelete.id}/`);

      await fetchEmployees(false);
      setEmployeeToDelete(null);
      toast({
        title: "Deleted",
        description: "Employee deleted successfully",
        variant: "default",
      });
    } catch (error) {
      console.error("Failed to delete employee", error);
      toast({
        title: "Error",
        description: "Failed to delete employee",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleViewDetails = (emp: Employee) => {
    setSelectedEmployee(emp);
    setIsDetailsOpen(true);
  };

  // --- FILTER HELPERS ---
  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setSystemRoleFilter("all");
  };

  const isAnyFilterActive =
    searchQuery ||
    statusFilter !== "all" ||
    departmentFilter !== "all" ||
    systemRoleFilter !== "all";

  const analytics = useMemo(() => {
    const total = employees.length;
    const active = employees.filter((e) => e.status === "active").length;
    const inactive = employees.filter((e) => e.status === "inactive").length;
    return { total, active, inactive };
  }, [employees]);

  const filteredEmployees = employees.filter((emp) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      emp.first_name.toLowerCase().includes(query) ||
      emp.last_name.toLowerCase().includes(query) ||
      emp.email.toLowerCase().includes(query) ||
      emp.employee_id.toLowerCase().includes(query);
    const matchesStatus = statusFilter === "all" || emp.status === statusFilter;
    const matchesDepartment =
      departmentFilter === "all" ||
      emp.department?.id.toString() === departmentFilter;
    const matchesSystemRole =
      systemRoleFilter === "all" ||
      emp.system_role.toLowerCase() === systemRoleFilter.toLowerCase();

    return (
      matchesSearch && matchesStatus && matchesDepartment && matchesSystemRole
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE),
  );
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    statusFilter,
    departmentFilter,
    systemRoleFilter,
    employees,
  ]);

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const getEmployeeFullName = (emp: Employee) => {
    return [emp.first_name, emp.middle_name, emp.last_name, emp.extension]
      .filter(Boolean)
      .join(" ");
  };

  // --- EXPORTS LOGIC (Employee specific) ---
  const handleExportExcel = () => {
    if (filteredEmployees.length === 0) return;

    // Styles
    const titleStyle = {
      font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "2563EB" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
    const metaStyle = {
      font: { italic: true, sz: 10, color: { rgb: "4B5563" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
    const headerStyle = {
      font: { bold: true, sz: 12, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "1E40AF" } },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "medium", color: { rgb: "000000" } },
      },
    };
    const cellStyle = {
      font: { sz: 11 },
      alignment: { horizontal: "left", vertical: "center" },
      border: { bottom: { style: "thin", color: { rgb: "E5E7EB" } } },
    };

    // Data mapping
    const dataRows = filteredEmployees.map((emp) => [
      emp.employee_id,
      getEmployeeFullName(emp),
      emp.email,
      emp.department?.name || "N/A",
      emp.system_role.toUpperCase(),
      emp.status.toUpperCase(),
    ]);

    const wsData = [
      ["EMPLOYEE LIST REPORT"],
      [`Generated on: ${new Date().toLocaleString()}`],
      [""],
      ["ID", "Full Name", "Email", "Department", "Role", "Status"],
      ...dataRows,
    ];

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(wsData);

    // Merges for Title
    if (!worksheet["!merges"]) worksheet["!merges"] = [];
    worksheet["!merges"].push(
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
    );

    // Column widths
    worksheet["!cols"] = [
      { wch: 15 },
      { wch: 30 },
      { wch: 35 },
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
    ];

    // Apply styles
    const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1:A1");
    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
        if (!worksheet[cellRef]) continue;
        if (R === 0) worksheet[cellRef].s = titleStyle;
        else if (R === 1) worksheet[cellRef].s = metaStyle;
        else if (R === 3) worksheet[cellRef].s = headerStyle;
        else if (R > 3) worksheet[cellRef].s = cellStyle;
      }
    }
    const dateStr = new Date().toISOString().split("T")[0];
    XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");
    XLSX.writeFile(workbook, `EmployeeList_${dateStr}.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(30, 64, 175);
    doc.text("Employee List Report", 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

    const tableColumn = [
      "ID",
      "Full Name",
      "Email",
      "Department",
      "Role",
      "Status",
    ];
    const tableRows = filteredEmployees.map((emp) => [
      emp.employee_id,
      getEmployeeFullName(emp),
      emp.email,
      emp.department?.name || "N/A",
      emp.system_role.toUpperCase(),
      emp.status.toUpperCase(),
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3, overflow: "linebreak" },
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontStyle: "bold",
        halign: "center",
      },
      alternateRowStyles: { fillColor: [243, 244, 246] },
    });
    const dateStr = new Date().toISOString().split("T")[0];
    doc.save(`EmployeeList_${dateStr}.pdf`);
  };

  // Helper to resolve Department name for trigger
  const getDepartmentLabel = () => {
    if (departmentFilter === "all") return "All Department";
    const dept = departments.find((d) => d.id.toString() === departmentFilter);
    return dept ? dept.name : "Department";
  };

  // Helper to resolve Status name for trigger
  const getStatusLabel = () => {
    if (statusFilter === "all") return "All Status";
    if (statusFilter === "active") return "Active";
    if (statusFilter === "inactive") return "Inactive";
    return "Status";
  };

  // Helper to resolve Role name for trigger
  const getRoleLabel = () => {
    if (systemRoleFilter === "all") return "All System Roles";
    if (systemRoleFilter === "admin") return "Admin";
    if (systemRoleFilter === "employee") return "Employee";
    return "System Role";
  };

  // Common styles for the trigger button
  const triggerStyles =
    "flex h-10 w-full items-center justify-between gap-2 overflow-hidden rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
  const itemStyles =
    "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role="admin" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6">
        <AdminBreadcrumb className="mb-4 text-xs sm:text-sm" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <div className="space-y-1 w-full sm:w-auto text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Employee Management
                </h1>
                <div className="hidden sm:flex relative group items-center">
                  <Info className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-help transition-colors" />
                  <div className="absolute left-full ml-2 w-max px-3 py-1.5 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                    View and manage all registered employees
                    <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-800"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
              variant="outline"
              size="icon"
              className="h-10 w-10 shrink-0 rounded-lg border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 dark:border-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-colors"
              title="Refresh"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>

            {/* EXPORT DROPDOWN */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm whitespace-nowrap h-10 min-w-[40px] sm:min-w-[100px]">
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Export</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-[160px] dark:bg-gray-900"
              >
                <DropdownMenuItem
                  onClick={handleExportExcel}
                  className={itemStyles}
                >
                  <FileSpreadsheet className="mr-2 h-4 w-4 text-green-600" />{" "}
                  Export Excel
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleExportPDF}
                  className={itemStyles}
                >
                  <FileText className="mr-2 h-4 w-4 text-red-600" /> Export PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              onClick={handleAddClick}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm whitespace-nowrap h-10 min-w-[40px] sm:min-w-[140px]"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Employee</span>
            </Button>
          </div>
        </div>

        {/* Loading State Logic */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-blue-200"></div>
              <div className="h-16 w-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin absolute top-0 left-0"></div>
            </div>
            <p className="text-gray-600 dark:text-gray-400 animate-pulse">
              Loading employees...
            </p>
          </div>
        ) : (
          <>
            {/* Analytics */}
            <div className="grid grid-cols-3 gap-2 md:gap-4 mb-6">
              {/* TOTAL EMPLOYEES */}
              <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
                <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center justify-center md:justify-between text-center md:text-left">
                  <div className="flex-1 min-w-0">
                    <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 font-medium break-words">
                      Total Employees
                    </p>
                    <p className="text-2xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                      {analytics.total}
                    </p>
                  </div>

                  <Users className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-blue-500 shrink-0" />
                </CardContent>
              </Card>

              {/* ACTIVE */}
              <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
                <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center justify-center md:justify-between text-center md:text-left">
                  <div className="flex-1 min-w-0">
                    <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 font-medium break-words">
                      Active
                    </p>
                    <p className="text-2xl sm:text-2xl font-bold text-green-600 leading-tight">
                      {analytics.active}
                    </p>
                  </div>

                  <CheckCircle className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-green-500 shrink-0" />
                </CardContent>
              </Card>

              {/* INACTIVE */}
              <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
                <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center justify-center md:justify-between text-center md:text-left">
                  <div className="flex-1 min-w-0">
                    <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 font-medium break-words">
                      Inactive
                    </p>
                    <p className="text-2xl sm:text-2xl font-bold text-red-600 leading-tight">
                      {analytics.inactive}
                    </p>
                  </div>

                  <XCircle className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-red-500 shrink-0" />
                </CardContent>
              </Card>
            </div>

            {/* Controls */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4 w-full">
                  {/* SEARCH BAR (50% Width) */}
                  <div className="w-full lg:w-1/2">
                    <div className="relative w-full">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by name, email, or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    </div>
                  </div>

                  {/* FILTERS (50% Width) */}
                  <div className="w-full lg:w-1/2 flex flex-col sm:flex-row items-center gap-3">
                    {/* Status Filter */}
                    <div className="w-full">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <button className={triggerStyles}>
                            <span className="flex-1 min-w-0 truncate whitespace-nowrap overflow-hidden text-left">
                              {getStatusLabel()}
                            </span>
                            <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] max-h-[300px] overflow-y-auto dark:bg-gray-900">
                          <DropdownMenuItem
                            onClick={() => setStatusFilter("all")}
                            className="flex justify-between"
                          >
                            All Status{" "}
                            {statusFilter === "all" && (
                              <Check className="h-4 w-4" />
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setStatusFilter("active")}
                            className="flex justify-between"
                          >
                            Active{" "}
                            {statusFilter === "active" && (
                              <Check className="h-4 w-4" />
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setStatusFilter("inactive")}
                            className="flex justify-between"
                          >
                            Inactive{" "}
                            {statusFilter === "inactive" && (
                              <Check className="h-4 w-4" />
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Department Filter */}
                    <div className="w-full">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <button className={triggerStyles}>
                            <span className="flex-1 min-w-0 truncate whitespace-nowrap overflow-hidden text-left">
                              {getDepartmentLabel()}
                            </span>
                            <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          className="w-[--radix-dropdown-menu-trigger-width] dark:bg-gray-900 p-1"
                          align="center"
                          sideOffset={4}
                        >
                          {/* SCROLLABLE LIST (10 ITEMS MAX) */}
                          <div
                            className="overflow-y-auto
        [&::-webkit-scrollbar]:hidden
        [-ms-overflow-style:none]
        [scrollbar-width:none]"
                            style={{ maxHeight: "280px" }} // 36px × 10 items
                          >
                            {/* All Department */}
                            <DropdownMenuItem
                              onClick={() => setDepartmentFilter("all")}
                              className="flex justify-between h-9 px-3"
                            >
                              All Department
                              {departmentFilter === "all" && (
                                <Check className="h-4 w-4" />
                              )}
                            </DropdownMenuItem>

                            {/* Department List */}
                            {departments.map((dept) => (
                              <DropdownMenuItem
                                key={dept.id}
                                onClick={() =>
                                  setDepartmentFilter(dept.id.toString())
                                }
                                className="flex justify-between h-9 px-3"
                              >
                                {dept.name}
                                {departmentFilter === dept.id.toString() && (
                                  <Check className="h-4 w-4" />
                                )}
                              </DropdownMenuItem>
                            ))}
                          </div>

                          <div className="p-2 w-[200px] flex items-center justify-between gap-5 bg-gray-50 rounded-xl dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
                            <ActionIconButton
                              icon={Plus}
                              onClick={() => setIsAddDeptModalOpen(true)}
                              variant="blue"
                            />
                            <ActionIconButton
                              icon={Pencil}
                              onClick={() => setIsEditListDeptOpen(true)}
                              variant="yellow"
                            />
                            <ActionIconButton
                              icon={Trash2}
                              onClick={() => setIsManageDeptOpen(true)}
                              variant="red"
                            />
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* System Role Filter */}
                    <div className="w-full">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <button className={triggerStyles}>
                            <span className="flex-1 min-w-0 truncate whitespace-nowrap overflow-hidden text-left">
                              {getRoleLabel()}
                            </span>
                            <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] max-h-[300px] overflow-y-auto dark:bg-gray-900">
                          <DropdownMenuItem
                            onClick={() => setSystemRoleFilter("all")}
                            className="flex justify-between"
                          >
                            All System Roles{" "}
                            {systemRoleFilter === "all" && (
                              <Check className="h-4 w-4" />
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setSystemRoleFilter("admin")}
                            className="flex justify-between"
                          >
                            Admin{" "}
                            {systemRoleFilter === "admin" && (
                              <Check className="h-4 w-4" />
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setSystemRoleFilter("employee")}
                            className="flex justify-between"
                          >
                            Employee{" "}
                            {systemRoleFilter === "employee" && (
                              <Check className="h-4 w-4" />
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Clear Filters Button */}
                    {isAnyFilterActive && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleClearFilters}
                        className="h-10 w-10 shrink-0 rounded-lg border border-input bg-background hover:bg-accent hover:text-accent-foreground"
                        title="Clear Filters"
                      >
                        <FilterX className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Table */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm overflow-hidden">
              <CardContent className="p-0">
                {isRefreshing && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-300 animate-slide"></div>
                )}
                <EmployeeList
                  employees={paginatedEmployees}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onViewDetails={handleViewDetails}
                />

                {filteredEmployees.length > 0 && (
                  <PaginationControls
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={filteredEmployees.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    onPageChange={setCurrentPage}
                  />
                )}

                {filteredEmployees.length === 0 && !isLoading && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Users className="h-16 w-16 text-gray-300 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">
                      {searchQuery || isAnyFilterActive
                        ? "No employees match your search criteria"
                        : "No employees found"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* --- ADD MODAL --- */}
      <AddEmployeeModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleEmployeeAdded}
      />

      {/* --- EDIT MODAL --- */}
      <EditEmployeeModal
        isOpen={isEditOpen}
        employee={selectedEmployee}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedEmployee(null);
        }}
        onSubmit={handleEmployeeUpdated}
      />

      {/* --- DETAILS MODAL --- */}
      <EmployeeDetailsModal
        isOpen={isDetailsOpen}
        employee={selectedEmployee}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedEmployee(null);
        }}
      />

      {/* --- ADD DEPARTMENT MODAL --- */}
      <Dialog open={isAddDeptModalOpen} onOpenChange={setIsAddDeptModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <label
                htmlFor="dept-name"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Department Name
              </label>
              <input
                id="dept-name"
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value.slice(0, 50))}
                maxLength={50}
                placeholder="e.g. Engineering"
                className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="cancel"
              onClick={() => setIsAddDeptModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateDepartment}
              disabled={isCreatingLookup || !newDeptName.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isCreatingLookup ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Department"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- MANAGE DEPARTMENTS MODAL (DELETE LIST) --- */}
      <Dialog open={isManageDeptOpen} onOpenChange={setIsManageDeptOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Delete Departments</DialogTitle>
            <p className="text-sm text-gray-500">
              Select a department to delete. This cannot be undone.
            </p>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {departments.length === 0 ? (
              <p className="text-center text-gray-500">No departments found.</p>
            ) : (
              <div className="space-y-2">
                {departments.map((dept) => (
                  <div
                    key={dept.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors"
                  >
                    <span className="font-medium text-gray-700 dark:text-gray-200">
                      {dept.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => initiateDeleteLookup(dept, "department")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="cancel" onClick={() => setIsManageDeptOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- EDIT DEPARTMENTS LIST MODAL --- */}
      <Dialog open={isEditListDeptOpen} onOpenChange={setIsEditListDeptOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Departments</DialogTitle>
            <p className="text-sm text-gray-500">
              Select a department to rename.
            </p>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {departments.length === 0 ? (
              <p className="text-center text-gray-500">No departments found.</p>
            ) : (
              <div className="space-y-2">
                {departments.map((dept) => (
                  <div
                    key={dept.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors"
                  >
                    <span className="font-medium text-gray-700 dark:text-gray-200">
                      {dept.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                      onClick={() => initiateEditLookup(dept, "department")}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="cancel"
              onClick={() => setIsEditListDeptOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- EDIT DEPARTMENT VALUE (INPUT MODAL) --- */}
      <Dialog
        open={isEditLookupValueOpen}
        onOpenChange={setIsEditLookupValueOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Department Name</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Name
              </label>
              <input
                value={editLookupName}
                onChange={(e) => setEditLookupName(e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="cancel"
              onClick={() => setIsEditLookupValueOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="confirm"
              onClick={handleUpdateLookup}
              disabled={isCreatingLookup || !editLookupName.trim()}
            >
              {isCreatingLookup ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- DELETE CONFIRMATION FOR LOOKUPS --- */}
      <Dialog
        open={isLookupDeleteConfirmOpen}
        onOpenChange={setIsLookupDeleteConfirmOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <p className="text-gray-500">
              Are you sure you want to delete{" "}
              <strong>{lookupToDelete?.name}</strong>? Employees assigned to
              this department might need to be updated.
            </p>
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-2 mt-6">
            <Button
              onClick={() => setIsLookupDeleteConfirmOpen(false)}
              className="bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50 dark:bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white transition-colors"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDeleteLookup}
              disabled={isCreatingLookup}
            >
              {isCreatingLookup ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- DELETE EMPLOYEE MODAL (REVERTED TO DIALOG) --- */}
      <Dialog
        open={!!employeeToDelete}
        onOpenChange={(open) => !open && setEmployeeToDelete(null)}
      >
        <DialogContent className="w-[95%] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>

          <div className="py-4 text-gray-700 dark:text-gray-200">
            Are you sure you want to delete{" "}
            <span className="font-semibold">
              {employeeToDelete
                ? getEmployeeFullName(employeeToDelete)
                : "this employee"}
            </span>
            ? This action cannot be undone.
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-end mt-4">
            <Button
              variant="outline"
              disabled={isDeleting}
              onClick={() => setEmployeeToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDeleteEmployee}
              disabled={isDeleting}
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
    </div>
  );
}
