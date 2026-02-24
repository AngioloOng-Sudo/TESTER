"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import PaginationControls from "@/components/admin/PaginationControls";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import {
  Search,
  Download,
  FileText,
  Loader2,
  Info,
  RefreshCw,
  Clock,
  Eye,
  LogIn,
  LogOut,
  ShieldAlert,
  Check,
  FileSpreadsheet,
  ArrowUpDown,
  ChevronDown,
  Calendar as CalendarIcon,
  X,
  FilterX,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";

// --- EXPORT LIBRARIES ---
import XLSX from "xlsx-js-style";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// --- TYPES ---
interface AccessLog {
  id: string;
  user_name: string;
  user_role: string;
  action: 'LOGIN' | 'LOGOUT';
  device_info: string;
  status: 'SUCCESS' | 'FAILURE';
  timestamp: string;
  failure_reason?: string;
  user_profile_picture_url?: string;
  // 🔥 NEW FIELDS
  ip_address?: string;
  country?: string;
  city?: string;
  system_name?: string;
  duration_seconds?: number; // 🔥 NEW: Session duration field
}

// --- ACTION ICON BUTTON ---
const ActionIconButton = ({
  icon: Icon,
  onClick,
  variant
}: {
  icon: any,
  onClick: (e: React.MouseEvent) => void,
  variant: 'blue' | 'yellow' | 'red'
}) => {
  const styles = {
    blue: "bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50",
    yellow: "bg-yellow-100 text-yellow-600 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50",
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

export default function AccessLogsPage() {
  // --- 1. Data States ---
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const router = useRouter();

  // --- BREADCRUMB UPDATE ---
  useBreadcrumb("Access Logs");

  // --- 2. Modal State ---
  const [selectedLog, setSelectedLog] = useState<AccessLog | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // --- 3. Filters ---
  const [searchQuery, setSearchQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOption, setSortOption] = useState("newest");

  // --- CALENDAR STATES ---
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const [isStartDateOpen, setIsStartDateOpen] = useState(false);
  const [isEndDateOpen, setIsEndDateOpen] = useState(false);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        !target.closest(".month-dropdown") &&
        !target.closest(".year-dropdown")
      ) {
        setShowMonthDropdown(false);
        setShowYearDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- HELPER: Capitalize Role ---
  const formatRole = (role: string) => {
    if (!role) return "";
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  // --- HELPER: Format Location ---
  const formatLocation = (log: AccessLog) => {
    if (log.city && log.country) {
      return `${log.city}, ${log.country}`;
    }
    return log.country || "Unknown";
  };

  // --- 🔥 NEW HELPER: Format Duration ---
  const formatDuration = (seconds?: number) => {
    if (!seconds) return "-";

    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts = [];
    if (hrs > 0) parts.push(`${hrs}h`);
    if (mins > 0) parts.push(`${mins}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

    return parts.join(' ');
  };

  // --- HELPER: Clear Filters ---
  const handleClearFilters = () => {
    setSearchQuery("");
    setUserRoleFilter("all");
    setStartDate("");
    setEndDate("");
    setSortOption("newest");
  };

  // --- CUSTOM CALENDAR CAPTION ---
  function CustomCalendarCaption(props: any) {
    const { displayMonth } = props;
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const currentYear = new Date().getFullYear();
    const startYear = 2020;
    const years = Array.from({ length: currentYear - startYear + 1 }, (_, i) => startYear + i);

    return (
      <div className="flex items-center justify-between w-full px-2 pb-3 mb-3 border-b">
        <div className="relative month-dropdown">
          <button
            className="flex items-center gap-1 text-lg font-medium hover:opacity-70 transition"
            onClick={(e) => { e.stopPropagation(); setShowMonthDropdown(!showMonthDropdown); setShowYearDropdown(false); }}
          >
            {months[displayMonth.getMonth()]}
            <ChevronDown className={`h-4 w-4 transition-transform ${showMonthDropdown ? "rotate-180" : ""}`} />
          </button>
          {showMonthDropdown && (
            <div className="absolute left-0 top-full mt-1 bg-white dark:bg-gray-800 shadow-md rounded-lg border border-gray-200 dark:border-gray-700 z-50 p-2 w-32 max-h-60 overflow-y-auto">
              {months.map((m, i) => (
                <button
                  key={m}
                  className="w-full px-3 py-1.5 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-900 dark:text-gray-100"
                  onClick={(e) => { e.stopPropagation(); const d = new Date(displayMonth); d.setMonth(i); setCalendarMonth(d); setShowMonthDropdown(false); }}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="relative year-dropdown">
          <button
            className="flex items-center gap-1 text-lg font-medium hover:opacity-70 transition"
            onClick={(e) => { e.stopPropagation(); setShowYearDropdown(!showYearDropdown); setShowMonthDropdown(false); }}
          >
            {displayMonth.getFullYear()}
            <ChevronDown className={`h-4 w-4 transition-transform ${showYearDropdown ? "rotate-180" : ""}`} />
          </button>
          {showYearDropdown && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 shadow-md rounded-lg border border-gray-200 dark:border-gray-700 z-50 p-2 w-24 max-h-60 overflow-y-auto">
              {years.map((year) => (
                <button
                  key={year}
                  className="w-full px-3 py-1.5 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-900 dark:text-gray-100"
                  onClick={(e) => { e.stopPropagation(); const d = new Date(displayMonth); d.setFullYear(year); setCalendarMonth(d); setShowYearDropdown(false); }}
                >
                  {year}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- 4. Fetch Logs ---
  const fetchLogs = async (showLoading = true) => {
    showLoading ? setIsLoading(true) : setIsRefreshing(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/admin/access-logs/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` },
      });
      if (!res.ok) throw new Error("Failed to fetch logs");
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Access log fetch failed:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  const handleRefresh = async () => { await fetchLogs(true); };

  const handleViewDetails = (log: AccessLog) => {
    setSelectedLog(log);
    setIsDetailsOpen(true);
  };

  // --- DATE HELPERS ---
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const handleDateSelect = (date: Date | undefined, isStart: boolean) => {
    if (!date) { isStart ? setStartDate("") : setEndDate(""); return; }
    const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    isStart ? setStartDate(formattedDate) : setEndDate(formattedDate);
    isStart ? setIsStartDateOpen(false) : setIsEndDateOpen(false);
  };

  // --- FILTER & SORT ---
  const filteredLogs = useMemo(() => {
    let filtered = logs.filter((log) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query ||
        log.user_name.toLowerCase().includes(query) ||
        log.id.toString().toLowerCase().includes(query) ||
        (log.ip_address && log.ip_address.toLowerCase().includes(query)) ||
        (log.country && log.country.toLowerCase().includes(query)) ||
        (log.city && log.city.toLowerCase().includes(query)) ||
        (log.system_name && log.system_name.toLowerCase().includes(query));

      const matchesUserRole = userRoleFilter === "all" || userRoleFilter === log.user_role.toLowerCase();

      let matchesDate = true;
      if (startDate) {
        const logDate = new Date(log.timestamp);
        const start = new Date(startDate); start.setHours(0, 0, 0, 0);
        if (logDate < start) matchesDate = false;
      }
      if (endDate && matchesDate) {
        const logDate = new Date(log.timestamp);
        const end = new Date(endDate); end.setHours(23, 59, 59, 999);
        if (logDate > end) matchesDate = false;
      }
      return matchesSearch && matchesUserRole && matchesDate;
    });

    return filtered.sort((a, b) => {
      switch (sortOption) {
        case "oldest": return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        case "az": return a.user_name.localeCompare(b.user_name);
        case "za": return b.user_name.localeCompare(a.user_name);
        case "newest": default: return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      }
    });
  }, [logs, searchQuery, userRoleFilter, startDate, endDate, sortOption]);

  const isAnyFilterActive = useMemo(() => {
    return !!(searchQuery || userRoleFilter !== "all" || startDate || endDate || sortOption !== "newest");
  }, [searchQuery, userRoleFilter, startDate, endDate, sortOption]);

  // --- EXPORTS ---
  const handleExportExcel = () => {
    if (filteredLogs.length === 0) return;
    const titleStyle = { font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } }, fill: { fgColor: { rgb: "2563EB" } }, alignment: { horizontal: "center", vertical: "center" } };
    const metaStyle = { font: { italic: true, sz: 10, color: { rgb: "4B5563" } }, alignment: { horizontal: "center", vertical: "center" } };
    const headerStyle = { font: { bold: true, sz: 12, color: { rgb: "FFFFFF" } }, fill: { fgColor: { rgb: "1E40AF" } }, alignment: { horizontal: "center", vertical: "center" }, border: { top: { style: "thin", color: { rgb: "000000" } }, bottom: { style: "medium", color: { rgb: "000000" } } } };
    const cellStyle = { font: { sz: 11 }, alignment: { horizontal: "left", vertical: "center" }, border: { bottom: { style: "thin", color: { rgb: "E5E7EB" } } } };
    const centerCellStyle = { ...cellStyle, alignment: { horizontal: "center", vertical: "center" } };

    const dataRows = filteredLogs.map(log => [
      new Date(log.timestamp).toLocaleString(),
      log.user_name,
      log.system_name || "Central Hub",
      log.user_role.toUpperCase(),
      log.ip_address || "",
      log.city && log.country ? `${log.city}, ${log.country}` : log.country || "",
      log.action,
      log.action === "LOGOUT" ? formatDuration(log.duration_seconds) : "-" // 🔥 NEW: Duration column
    ]);

    // 🔥 Updated headers to include Duration
    const wsData = [["ACCESS LOGS REPORT"], [`Generated on: ${new Date().toLocaleString()}`], [""], ["Timestamp", "User", "System", "Role", "IP Address", "Location", "Action", "Duration"], ...dataRows];

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(wsData);

    if (!worksheet["!merges"]) worksheet["!merges"] = [];
    worksheet["!merges"].push({ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } }); // 🔥 Updated merge range
    worksheet["!cols"] = [{ wch: 25 }, { wch: 30 }, { wch: 20 }, { wch: 15 }, { wch: 20 }, { wch: 25 }, { wch: 15 }, { wch: 15 }]; // 🔥 Updated column widths

    const range = XLSX.utils.decode_range(worksheet['!ref'] || "A1:A1");
    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
        if (!worksheet[cellRef]) continue;
        if (R === 0) worksheet[cellRef].s = titleStyle;
        else if (R === 1) worksheet[cellRef].s = metaStyle;
        else if (R === 3) worksheet[cellRef].s = headerStyle;
        else if (R > 3) {
          (C === 3 || C === 6 || C === 7) ? worksheet[cellRef].s = centerCellStyle : worksheet[cellRef].s = cellStyle;
        }
      }
    }
    const dateStr = new Date().toISOString().split('T')[0];
    XLSX.utils.book_append_sheet(workbook, worksheet, "Access Logs");
    XLSX.writeFile(workbook, `AccessLogs_${dateStr}.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18); doc.setTextColor(30, 64, 175); doc.text("Access Logs Report", 14, 20);
    doc.setFontSize(10); doc.setTextColor(100); doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

    // 🔥 Updated headers to include Duration
    const tableColumn = ["Timestamp", "User", "System", "Role", "IP", "Location", "Action", "Duration"];
    const tableRows = filteredLogs.map(log => [
      new Date(log.timestamp).toLocaleString(),
      log.user_name,
      log.system_name || "Central Hub",
      log.user_role.toUpperCase(),
      log.ip_address || "",
      log.city && log.country ? `${log.city}, ${log.country}` : log.country || "",
      log.action,
      log.action === "LOGOUT" ? formatDuration(log.duration_seconds) : "-" // 🔥 NEW: Duration column
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 2, overflow: 'linebreak' },
      headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold', halign: 'center' },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 25 },
        2: { cellWidth: 20 },
        3: { cellWidth: 15, halign: 'center' },
        4: { cellWidth: 20 },
        5: { cellWidth: 25 },
        6: { cellWidth: 15, halign: 'center' },
        7: { cellWidth: 15, halign: 'center' } // 🔥 NEW: Duration column style
      },
      alternateRowStyles: { fillColor: [243, 244, 246] }
    });
    const dateStr = new Date().toISOString().split('T')[0];
    doc.save(`AccessLogs_${dateStr}.pdf`);
  };

  // --- HELPERS ---
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / ITEMS_PER_PAGE));
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => { setCurrentPage(1); }, [searchQuery, userRoleFilter, startDate, endDate, sortOption, logs]);

  const getActionColor = (action: string) => {
    switch (action) {
      case 'LOGIN': return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800";
      case 'LOGOUT': return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };
  const getActionIcon = (action: string) => (action === 'LOGIN' ? <LogIn className="h-3 w-3 mr-1" /> : <LogOut className="h-3 w-3 mr-1" />);

  const triggerStyles = "flex h-10 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:truncate hover:bg-accent hover:text-accent-foreground transition-colors";
  const itemStyles = "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role="admin" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6">
        <AdminBreadcrumb className="mb-4 text-xs sm:text-sm" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex items-center justify-center sm:justify-start gap-2 w-full sm:w-auto">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Access Logs</h1>
            {/* Info Icon with Tooltip - Hidden on mobile, visible on sm+ */}
            <div className="relative group hidden sm:flex items-center">
              <Info className="h-5 w-5 text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-help transition-colors" />

              {/* Tooltip Content */}
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 w-max max-w-[250px] px-3 py-2 bg-gray-800 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                View log histories and activities including IP addresses, locations, system information, and session durations.
                {/* Arrow */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -ml-1 border-4 border-transparent border-r-gray-800"></div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button onClick={handleRefresh} disabled={isRefreshing || isLoading} variant="outline" size="icon" className="h-10 w-10 shrink-0 rounded-lg border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 dark:border-blue-50 dark:text-blue-400">
              {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </Button>

            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Download className="h-4 w-4" /> Export History
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px] dark:bg-gray-900">
                <DropdownMenuItem onClick={handleExportExcel} className={itemStyles}><FileSpreadsheet className="mr-2 h-4 w-4 text-green-600" /> Export Excel</DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPDF} className={itemStyles}><FileText className="mr-2 h-4 w-4 text-red-600" /> Export PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-blue-200"></div>
              <div className="h-16 w-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin absolute top-0 left-0"></div>
            </div>
            <p className="text-gray-600 dark:text-gray-400 animate-pulse">
              Loading login history...
            </p>
          </div>
        ) : (
          <>
            {/* Filters Section */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4 w-full">
                  {/* Search + mobile sort */}
                  <div className="w-full lg:w-1/3 flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by user, ID, IP, location, or system..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm h-10"
                      />
                    </div>
                    <div className="lg:hidden flex items-center gap-2">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="icon" className="h-10 w-10 shrink-0 rounded-lg border border-input bg-background hover:bg-accent" title="Sort Logs">
                            <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[180px] dark:bg-gray-900" align="end">
                          {['newest', 'oldest', 'az', 'za'].map(s => (
                            <DropdownMenuItem key={s} onClick={() => setSortOption(s)} className={itemStyles}>
                              {s === 'newest' ? 'Newest First' : s === 'oldest' ? 'Oldest First' : s === 'az' ? 'User (A-Z)' : 'User (Z-A)'}
                              {sortOption === s && <Check className="ml-auto h-4 w-4" />}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      {isAnyFilterActive && (
                        <Button variant="outline" size="icon" onClick={handleClearFilters}
                          className="h-10 w-10 shrink-0 rounded-lg border border-input bg-background hover:bg-accent"
                          title="Clear Filters">
                          <FilterX className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Roles + Dates + desktop sort */}
                  <div className="w-full lg:w-2/3 flex flex-col sm:flex-row items-center gap-3">
                    <div className="w-full sm:w-1/4 min-w-[120px]">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <button className={triggerStyles}>
                            <span className="font-medium">{userRoleFilter === 'all' ? 'All Roles' : userRoleFilter === 'admin' ? 'Admin' : 'Employee'}</span>
                            <ChevronDown className="h-4 w-4 opacity-50" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] dark:bg-gray-900">
                          {['all', 'admin', 'employee'].map(r => (
                            <DropdownMenuItem key={r} onClick={() => setUserRoleFilter(r)} className={itemStyles}>
                              {r === 'all' ? 'All Roles' : r.charAt(0).toUpperCase() + r.slice(1)}
                              {userRoleFilter === r && <Check className="ml-auto h-4 w-4" />}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="w-full sm:w-auto flex-1 min-w-[140px]">
                      <Popover open={isStartDateOpen} onOpenChange={setIsStartDateOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={`w-full justify-start text-left font-normal ${!startDate && "text-muted-foreground"} ${triggerStyles}`}>
                            <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                            {startDate || "Start Date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" month={calendarMonth} onMonthChange={setCalendarMonth} selected={startDate ? new Date(startDate) : undefined} onSelect={(date) => handleDateSelect(date, true)} disabled={(date) => date > today} components={{ Caption: CustomCalendarCaption }} initialFocus className="p-3" />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="w-full sm:w-auto flex-1 min-w-[140px]">
                      <Popover open={isEndDateOpen} onOpenChange={setIsEndDateOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={`w-full justify-start text-left font-normal ${!endDate && "text-muted-foreground"} ${triggerStyles}`}>
                            <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                            {endDate || "End Date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" month={calendarMonth} onMonthChange={setCalendarMonth} selected={endDate ? new Date(endDate) : undefined} onSelect={(date) => handleDateSelect(date, false)} disabled={(date) => { if (date > today) return true; if (startDate) { const [y, m, d] = startDate.split('-').map(Number); return date < new Date(y, m - 1, d); } return false; }} components={{ Caption: CustomCalendarCaption }} initialFocus className="p-3" />
                        </PopoverContent>
                      </Popover>
                    </div>
                    {/* Desktop sort only */}
                    <div className="flex flex-none items-center gap-2">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="icon" className="h-10 w-10 shrink-0 rounded-lg border border-input bg-background hover:bg-accent" title="Sort Logs">
                            <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[180px] dark:bg-gray-900" align="end">
                          {['newest', 'oldest', 'az', 'za'].map(s => (
                            <DropdownMenuItem key={s} onClick={() => setSortOption(s)} className={itemStyles}>
                              {s === 'newest' ? 'Newest First' : s === 'oldest' ? 'Oldest First' : s === 'az' ? 'User (A-Z)' : 'User (Z-A)'}
                              {sortOption === s && <Check className="ml-auto h-4 w-4" />}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      {isAnyFilterActive && (
                        <Button variant="outline" size="icon" onClick={handleClearFilters}
                          className="h-10 w-10 shrink-0 rounded-lg border border-input bg-background hover:bg-accent hover:text-accent-foreground"
                          title="Clear Filters">
                          <FilterX className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Logs Table */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm overflow-hidden">
              <CardContent className="p-0">
                {isRefreshing && <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-300 animate-slide"></div>}
                <div className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
                  <table className="min-w-[1400px] w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
                      <tr>
                        <th className="px-6 py-3 whitespace-nowrap">Timestamp</th>
                        <th className="px-6 py-3 whitespace-nowrap">User</th>
                        <th className="px-6 py-3 whitespace-nowrap">System</th>
                        <th className="px-6 py-3 whitespace-nowrap">IP Address</th>
                        <th className="px-6 py-3 whitespace-nowrap">Location</th>
                        <th className="px-6 py-3 whitespace-nowrap">Action</th>
                        <th className="px-6 py-3 whitespace-nowrap">Duration</th> {/* 🔥 NEW */}
                        <th className="px-6 py-3 pl-3 whitespace-nowrap">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedLogs.map((log) => (
                        <tr key={log.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          {/* Timestamp */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>

                          {/* User */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900 dark:text-white">{log.user_name}</span>
                              <span className="text-xs text-gray-500">
                                {formatRole(log.user_role)}
                              </span>
                            </div>
                          </td>

                          {/* System */}
                          <td className="px-6 py-4 whitespace-nowrap text-xs">
                            {log.system_name || "Central Hub"}
                          </td>

                          {/* IP */}
                          <td className="px-6 py-4 whitespace-nowrap font-mono text-xs">
                            {log.ip_address || "Unknown"}
                          </td>

                          {/* Location */}
                          <td className="px-6 py-4 whitespace-nowrap text-xs">
                            {formatLocation(log)}
                          </td>

                          {/* Action */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getActionColor(log.action)}`}>
                              {getActionIcon(log.action)}
                              {log.action}
                            </span>
                          </td>

                          {/* 🔥 NEW: Duration */}
                          <td className="px-6 py-4 whitespace-nowrap text-xs">
                            {log.action === "LOGOUT" && log.duration_seconds
                              ? formatDuration(log.duration_seconds)
                              : "-"}
                          </td>

                          {/* Details */}
                          <td className="px-6 py-4 pl-3 whitespace-nowrap">
                            <ActionIconButton icon={Eye} onClick={() => handleViewDetails(log)} variant="blue" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredLogs.length > 0 && <PaginationControls currentPage={currentPage} totalPages={totalPages} totalItems={filteredLogs.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setCurrentPage} />}
                {filteredLogs.length === 0 && !isLoading && <div className="flex flex-col items-center justify-center py-12"><FileText className="h-16 w-16 text-gray-300 mb-4" /><p className="text-gray-500 dark:text-gray-400">No logs found.</p></div>}
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* --- CUSTOM DETAILS MODAL --- */}
      {isDetailsOpen && selectedLog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-background rounded-lg shadow-xl w-[100%] pr-2 overflow-hidden max-w-lg max-h-[90vh] overflow-y-auto border border-border [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-border sticky top-0 bg-background z-50">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-blue-500" />
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Access Log Details</h2>
                  <p className="text-sm text-muted-foreground">Session ID: <span className="font-mono text-xs bg-muted px-1 py-0.5 rounded">{selectedLog.id}</span></p>
                </div>
              </div>
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="p-1 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-4">

              {/* User Info */}
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-md border border-border">
                <Avatar className="h-9 w-9 shrink-0 border border-border">
                  {selectedLog.user_profile_picture_url && (
                    <AvatarImage src={selectedLog.user_profile_picture_url} alt={selectedLog.user_name} />
                  )}
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white text-xs font-semibold">
                    {selectedLog.user_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-foreground">{selectedLog.user_name}</p>
                  <p className="text-xs text-muted-foreground">{formatRole(selectedLog.user_role)}</p>
                </div>
              </div>

              {/* Grid for Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Action</label>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getActionColor(selectedLog.action)}`}>
                      {getActionIcon(selectedLog.action)}
                      {selectedLog.action}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Timestamp</label>
                  <div className="mt-1 flex items-center gap-1.5 text-sm text-foreground">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    {new Date(selectedLog.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* 🔥 NEW: Session Duration */}
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground">
                  Session Duration
                </label>
                <p className="mt-1 text-sm text-foreground">
                  {selectedLog.action === "LOGOUT" && selectedLog.duration_seconds
                    ? formatDuration(selectedLog.duration_seconds)
                    : "N/A"}
                </p>
              </div>

              {/* System */}
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground">
                  System
                </label>
                <p className="mt-1 text-sm text-foreground">
                  {selectedLog.system_name || "Central Hub"}
                </p>
              </div>

              {/* IP and Location section */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">
                    IP Address
                  </label>
                  <p className="mt-1 text-sm font-mono">
                    {selectedLog.ip_address || "Unknown"}
                  </p>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">
                    Location
                  </label>
                  <p className="mt-1 text-sm">
                    {formatLocation(selectedLog)}
                  </p>
                </div>
              </div>

              {/* Device Info */}
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground">Device Info</label>
                <p className="mt-1 text-sm text-foreground">{selectedLog.device_info}</p>
              </div>

              {/* Status */}
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground">Status</label>
                <p className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${selectedLog.status === 'SUCCESS'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                    {selectedLog.status}
                  </span>
                </p>
              </div>

              {/* Failure Reason if exists */}
              {selectedLog.failure_reason && (
                <div className="p-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded text-red-600 dark:text-red-400 text-sm">
                  <span className="font-semibold">Failure Reason:</span> {selectedLog.failure_reason}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 pt-4 border-t border-border sticky bottom-0 bg-background py-6 px-6 z-50">
              <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
                Close
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style jsx global>{`
        @keyframes slide { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        .animate-slide { animation: slide 1.5s ease-in-out infinite; }
      `}</style>
    </div>
  );
}