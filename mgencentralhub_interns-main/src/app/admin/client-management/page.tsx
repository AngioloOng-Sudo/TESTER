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
import {
  Search,
  Users,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
  Trash2,
  Pencil,
  User,
  Info,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import api from "@/src/lib/api";
import { useRouter } from "next/navigation";
import PaginationControls from "@/components/admin/PaginationControls";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import { useManageClientsStatus } from "@/src/hooks/useModuleStatus";
import ModuleDisabledMessage from "@/components/ModuleDisabledMessage";

/* ================= TYPES & CONFIG ================= */

export interface Client {
  id: number;
  client_id: string;
  email: string;
  first_name: string;
  last_name: string;
  contact: string;
  status: "active" | "inactive";
  date_joined: string;
}

type CountryOption = {
  code: string;
  label: string;
  flag: string;
  digits: number;
};

// Define specific popup types
type PopupType = 'add' | 'edit' | 'delete' | 'error';

const COUNTRIES: CountryOption[] = [
  { code: "+63", label: "Philippines", flag: "🇵🇭", digits: 10 },
  { code: "+1", label: "USA", flag: "🇺🇸", digits: 10 },
  { code: "+81", label: "Japan", flag: "🇯🇵", digits: 10 },
  { code: "+65", label: "Singapore", flag: "🇸🇬", digits: 8 },
];

/* ================= HELPERS ================= */

const parseExistingPhoneNumber = (phoneNumber: string) => {
  if (!phoneNumber) return { country: COUNTRIES[0], localNumber: "" };
  const matchedCountry = COUNTRIES.find((country) =>
    phoneNumber.startsWith(country.code)
  );
  if (matchedCountry) {
    const localNumber = phoneNumber.substring(matchedCountry.code.length);
    return { country: matchedCountry, localNumber };
  }
  return { country: COUNTRIES[0], localNumber: phoneNumber };
};

const getClientFullName = (client: Client) => {
  return `${client.first_name} ${client.last_name}`;
};

const formatContactNumber = (contact: string) => {
  if (!contact) return "N/A";
  const cleaned = contact.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return contact;
};

const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (e) {
    return dateString;
  }
};

/* ================= PAGE COMPONENT ================= */

export default function ClientManagementPage() {
  const router = useRouter();
  useBreadcrumb("Client Management");
  
  // Check if module is active
  const { isActive: isModuleActive, loading: moduleLoading } = useManageClientsStatus();

  // --- 1. Data States ---
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Main loading state
  const [isRefreshing, setIsRefreshing] = useState(false); // Small button spinner state
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  
  // --- Modal States ---
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Loading state for delete action
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Filter States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // --- Popup States ---
  const [popupTitle, setPopupTitle] = useState("");
  const [popupMessage, setPopupMessage] = useState("");
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState<PopupType>('add');

  const [editForm, setEditForm] = useState({
    email: "",
    first_name: "",
    last_name: "",
    contact: "",
    status: "active",
  });

  const [country, setCountry] = useState<CountryOption>(COUNTRIES[0]);
  const [editErrors, setEditErrors] = useState<{ [key: string]: string }>({});

  const showPopup = (title: string, message: string, type: PopupType) => {
    setPopupTitle(title);
    setPopupMessage(message);
    setPopupType(type);
    setIsPopupOpen(true);
  };

  // FIXED: Auto-refresh when popup closes (except for errors)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPopupOpen) {
      timer = setTimeout(async () => {
        setIsPopupOpen(false);
        // Refresh data after successful operations
        if (popupType !== 'error') {
          await fetchClients(false);
        }
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [isPopupOpen, popupType]);

  // --- 2. Fetch Function (Handles both Big Load and Small Refresh) ---
  const fetchClients = async (showLoading: boolean = true) => {
    if (showLoading) {
      setIsLoading(true); // Triggers big loading screen
    } else {
      setIsRefreshing(true); // Triggers small button spinner
    }

    try {
      const res = await api.get("/auth/clients/");
      setClients(res.data || []);
    } catch (err) {
      console.error("Failed to fetch clients:", err);
      setClients([]);
    } finally {
      // Turn off both loading states
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // --- 3. Refresh Handler ---
  const handleRefresh = async () => {
    // Calling with (true) shows the big loading screen
    await fetchClients(true); 
  };

  useEffect(() => {
    if (isEditOpen && selectedClient) {
      const { country: parsedCountry, localNumber } = parseExistingPhoneNumber(selectedClient.contact || "");
      
      setCountry(parsedCountry);
      setEditForm({
        email: selectedClient.email || "",
        first_name: selectedClient.first_name || "",
        last_name: selectedClient.last_name || "",
        contact: localNumber || "",
        // @ts-ignore
        status: selectedClient.status || "active",
      });
      setEditErrors({}); 
    }
  }, [isEditOpen, selectedClient]);

  const validateEditForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!editForm.first_name.trim()) newErrors.first_name = "First name is required";
    if (!editForm.last_name.trim()) newErrors.last_name = "Last name is required";

    if (!editForm.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (editForm.contact) {
      if (!/^\d*$/.test(editForm.contact)) {
        newErrors.contact = "Contact number can contain digits only";
      } else if (editForm.contact.length !== country.digits) {
        newErrors.contact = `Contact number must be exactly ${country.digits} digits`;
      }
    }

    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ================= ANALYTICS ================= */

  const analytics = useMemo(() => {
    const safeClients = clients || [];
    const total = safeClients.length;
    const active = safeClients.filter((c) => c.status === "active").length;
    const inactive = safeClients.filter((c) => c.status === "inactive").length;
    return { total, active, inactive };
  }, [clients]);

  /* ================= FILTERING ================= */

  const filteredClients = (clients || []).filter((c) => {
    const q = searchQuery.toLowerCase();

    const matchesSearch =
      !q ||
      (c.client_id || "").toLowerCase().includes(q) ||
      (c.first_name || "").toLowerCase().includes(q) ||
      (c.last_name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.contact && c.contact.toLowerCase().includes(q));

    const matchesStatus = statusFilter === "all" || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / ITEMS_PER_PAGE));
  const paginatedClients = filteredClients.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, clients]);

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  // Show loading while checking module status
  if (moduleLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar role="admin" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        </main>
      </div>
    );
  }

  // Show disabled message if module is not active
  if (!isModuleActive) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar role="admin" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
          <AdminBreadcrumb className="mb-4" />
          <ModuleDisabledMessage
            moduleName="Manage Clients"
            message="This admin module depends on the Client Marketplace feature. Please enable the Client Marketplace module first."
          />
        </main>
      </div>
    );
  }
  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role="admin" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6">

        <AdminBreadcrumb className="mb-4 text-xs sm:text-sm" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <div className="space-y-1 w-full sm:w-auto text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Client Management
                </h1>
                <div className="hidden sm:flex relative group items-center">
                  <Info className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-help transition-colors" />
                  <div className="absolute left-full ml-2 w-max px-3 py-1.5 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                    View and manage all registered clients
                    <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-800"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              onClick={handleRefresh}
              // Disabled if ALREADY loading (big or small)
              disabled={isLoading || isRefreshing}
              variant="outline"
              size="icon"
              className="h-10 w-10 shrink-0 rounded-lg border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-colors"
              title="Refresh"
            >
              {/* Note: We show the spinner if isRefreshing is true, 
                  but if isLoading is true, the whole component will be hidden by the loader anyway */}
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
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
              Loading clients...
            </p>
          </div>
        ) : (
          <>
            {/* Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <StatCard
                title="Total Clients"
                value={analytics.total}
                icon={<Users className="h-8 w-8 text-blue-500" />}
              />
              <StatCard
                title="Active"
                value={analytics.active}
                icon={<CheckCircle className="h-8 w-8 text-green-500" />}
              />
              <StatCard
                title="Inactive"
                value={analytics.inactive}
                icon={<XCircle className="h-8 w-8 text-red-500" />}
              />
            </div>

            {/* Controls */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4 w-full">
                    
                    <div className="w-full lg:w-3/4">
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by client ID, name, email, or contact..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                    </div>

                    <div className="w-full lg:w-1/4">
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full text-sm h-10 [&>span]:truncate">
                                <SelectValue placeholder="Filter Status" />
                            </SelectTrigger>
                            <SelectContent className="dark:bg-gray-900">
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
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
                <ClientTable
                  clients={paginatedClients}
                  onView={(c) => {
                    setSelectedClient(c);
                    setIsDetailsOpen(true);
                  }}
                  onEdit={(c) => {
                    setSelectedClient(c);
                    setIsEditOpen(true);
                  }}
                  onDelete={(c) => {
                    setSelectedClient(c);
                    setIsDeleteOpen(true);
                  }}
                />
                {filteredClients.length > 0 && (
                  <PaginationControls
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={filteredClients.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    onPageChange={setCurrentPage}
                  />
                )}
                 {filteredClients.length === 0 && !isLoading && (
                      <div className="flex flex-col items-center justify-center py-12">
                        <Users className="h-16 w-16 text-gray-300 mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">
                          {searchQuery || statusFilter !== 'all'
                            ? "No clients match your search criteria" 
                            : "No clients found"}
                        </p>
                      </div>
                    )}
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* ================= MODALS ================= */}

      {/* VIEW DETAILS MODAL */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="w-[95%] sm:max-w-[600px] max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-black/50 [&::-webkit-scrollbar-thumb]:rounded-full">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Client Details</DialogTitle>
          </DialogHeader>

          {selectedClient && (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center justify-center py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="relative w-32 h-32 mb-4">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg">
                    <User className="h-16 w-16 text-blue-500 dark:text-blue-400" />
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {getClientFullName(selectedClient)}
                  </h3>
                  <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                    {selectedClient.client_id}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoItem 
                  label="Client ID" 
                  value={selectedClient.client_id}
                  highlight={true}
                />
                <InfoItem 
                  label="Status" 
                  value={
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${selectedClient.status === "active"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                          : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                        }`}
                    >
                      {selectedClient.status.charAt(0).toUpperCase() + selectedClient.status.slice(1)}
                    </span>
                  }
                />
                <InfoItem 
                  label="First Name" 
                  value={selectedClient.first_name}
                />
                <InfoItem 
                  label="Last Name" 
                  value={selectedClient.last_name}
                />
                <InfoItem 
                  label="Email Address" 
                  value={selectedClient.email}
                  fullWidth={true}
                  className="sm:col-span-2"
                />
                <InfoItem 
                  label="Contact Number" 
                  value={formatContactNumber(selectedClient.contact)}
                  fullWidth={true}
                  className="sm:col-span-2"
                />
                <InfoItem 
                  label="Date Joined" 
                  value={formatDate(selectedClient.date_joined)}
                  fullWidth={true}
                  className="sm:col-span-2"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EDIT MODAL */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="w-[95%] sm:max-w-[450px] max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-black/50 [&::-webkit-scrollbar-thumb]:rounded-full">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Client ID
              </label>
              <Input disabled value={selectedClient?.client_id || ""} />
            </div>

            <div>
              <label className="text-sm font-medium">First name *</label>
              <Input
                placeholder="First name"
                value={editForm.first_name}
                onChange={(e) =>
                  setEditForm({ ...editForm, first_name: e.target.value })
                }
                className={editErrors.first_name ? "border-red-500" : ""}
              />
              {editErrors.first_name && (
                <p className="text-xs text-red-500 mt-1">{editErrors.first_name}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">Last name *</label>
              <Input
                placeholder="Last name"
                value={editForm.last_name}
                onChange={(e) =>
                  setEditForm({ ...editForm, last_name: e.target.value })
                }
                className={editErrors.last_name ? "border-red-500" : ""}
              />
              {editErrors.last_name && (
                <p className="text-xs text-red-500 mt-1">{editErrors.last_name}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">Email *</label>
              <Input
                placeholder="Email"
                value={editForm.email}
                onChange={(e) =>
                  setEditForm({ ...editForm, email: e.target.value })
                }
                className={editErrors.email ? "border-red-500" : ""}
              />
              {editErrors.email && (
                <p className="text-xs text-red-500 mt-1">{editErrors.email}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">Mobile Number (Optional)</label>
              <div className="flex gap-2">
                <Select
                  value={country.code}
                  onValueChange={(val) => {
                    const selected = COUNTRIES.find((c) => c.code === val)!;
                    setCountry(selected);
                    setEditForm({ ...editForm, contact: "" });
                    setEditErrors((prev) => ({ ...prev, contact: "" }));
                  }}
                >
                  <SelectTrigger className="w-[100px] sm:w-[130px] shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        <span className="flex items-center gap-2">
                          <span>{c.flag}</span>
                          <span>{c.code}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder={`Enter ${country.digits} digits`}
                  value={editForm.contact}
                  onChange={(e) => {
                    if (/^\d*$/.test(e.target.value) && e.target.value.length <= country.digits) {
                      setEditForm({ ...editForm, contact: e.target.value });
                      setEditErrors((prev) => ({ ...prev, contact: "" }));
                    }
                  }}
                  onBlur={() => {
                    if (editForm.contact && editForm.contact.length !== country.digits) {
                      setEditErrors((prev) => ({
                        ...prev,
                        contact: `Must be ${country.digits} digits`,
                      }));
                    }
                  }}
                  className={`flex-1 ${editErrors.contact ? "border-red-500" : ""}`}
                />
              </div>
              {editErrors.contact && (
                <p className="text-xs text-red-500 mt-1">{editErrors.contact}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">Status</label>
              <Select
                value={editForm.status}
                onValueChange={(v) => setEditForm({ ...editForm, status: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button variant="cancel" className="w-full sm:w-auto" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="confirm"
              className="w-full sm:w-auto"
              onClick={async () => {
                if (!selectedClient) return;
                
                if (!validateEditForm()) {
                  return;
                }

                try {
                  const fullContactNumber = editForm.contact ? `${country.code}${editForm.contact}` : "";
                  
                  await api.patch(
                    `/auth/clients/${selectedClient.id}/`,
                    {
                      ...editForm,
                      contact: fullContactNumber,
                    }
                  );
                  showPopup("Edited Successfully", "Client details have been updated successfully.", "edit");
                  setIsEditOpen(false);
                } catch {
                  showPopup("Error", "Failed to update client.", "error");
                }
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE MODAL */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="w-[95%] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-gray-700 dark:text-gray-200">
            Are you sure you want to delete{" "}
            <span className="font-semibold">{selectedClient && getClientFullName(selectedClient)}</span>? This action
            cannot be undone.
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2 justify-end">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="w-full sm:w-auto"
              disabled={isDeleting}
              onClick={async () => {
                if (!selectedClient) return;
                setIsDeleting(true);
                try {
                  await api.delete(`/auth/clients/${selectedClient.id}/`);
                  try {
                    await api.post("/notifications/", {
                      message: `Deleted client: ${getClientFullName(
                        selectedClient
                      )}`,
                      user: null,
                    });
                  } catch (notifError) {
                    console.error("Failed to send delete notification:", notifError);
                  }
                  showPopup(
                    "Deleted Successfully",
                    `Client ${getClientFullName(
                      selectedClient
                    )} has been deleted successfully.`,
                    "delete"
                  );
                  setIsDeleteOpen(false);
                  setSelectedClient(null);
                } catch (error) {
                  console.error("Failed to delete client:", error);
                  showPopup("Error", "Failed to delete client.", "error");
                  setIsDeleteOpen(false);
                } finally {
                  setIsDeleting(false);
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
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* POPUP */}
      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="w-[95%] sm:max-w-[400px] flex flex-col items-center text-center p-6 gap-4 outline-none">
          
          {popupType === 'add' && (
            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center animate-bounce">
              <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          )}
          
          {popupType === 'edit' && (
            <div className="h-12 w-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center animate-bounce">
              <Pencil className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
          )}

          {popupType === 'delete' && (
            <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center animate-bounce">
              <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          )}

          {popupType === 'error' && (
            <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center animate-bounce">
              <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          )}

          <DialogHeader className="sm:text-center w-full">
            <DialogTitle className="text-xl font-bold text-center">{popupTitle}</DialogTitle>
          </DialogHeader>
          
          <div className="text-sm text-gray-600 dark:text-gray-300">
            {popupMessage}
          </div>
          
        </DialogContent>
      </Dialog>
       {/* CSS Animations */}
      <style jsx global>{`
        @keyframes bounce-short {
           0%, 100% { transform: translateY(0); }
           50% { transform: translateY(-5px); }
        }
        .animate-bounce-short {
          animation: bounce-short 0.5s ease-in-out 1;
        }
        @keyframes slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-slide {
          animation: slide 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

/* ================= COMPONENT HELPERS ================= */

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
      <CardContent className="p-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
        </div>
        {icon}
      </CardContent>
    </Card>
  );
}

interface InfoItemProps {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
  fullWidth?: boolean;
  className?: string;
}

function InfoItem({ label, value, highlight = false, fullWidth = false, className = "" }: InfoItemProps) {
  return (
    <div className={`${fullWidth ? 'sm:col-span-2' : ''} ${className}`}>
      <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
        {label}
      </div>
      <div className={`text-sm ${highlight ? 'font-semibold text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-gray-100'}`}>
        {value}
      </div>
    </div>
  );
}

function ClientTable({
  clients,
  onView,
  onEdit,
  onDelete,
}: {
  clients: Client[];
  onView: (client: Client) => void;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}) {
  return (
    <div className="overflow-x-auto [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-black/50 [&::-webkit-scrollbar-thumb]:rounded-full">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 dark:bg-gray-900">
          <tr>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              CLIENT ID
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              NAME
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              EMAIL
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              CONTACT NUMBER
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              STATUS
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              ACTIONS
            </th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => (
            <tr key={c.id} className="border-t dark:border-gray-700">
              <td className="px-6 py-3 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {c.client_id}
              </td>
              <td className="px-6 py-3 dark:text-white whitespace-nowrap">
                {c.first_name} {c.last_name}
              </td>
              <td className="px-6 py-3 dark:text-gray-300 whitespace-nowrap">
                {c.email}
              </td>
              <td className="px-6 py-3 dark:text-gray-300 whitespace-nowrap">
                <span>{formatContactNumber(c.contact)}</span>
              </td>
              <td className="px-6 py-3 whitespace-nowrap">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${c.status === "active"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                      : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                >
                  {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                </span>
              </td>
              <td className="px-6 py-3 whitespace-nowrap">
                <div className="flex justify-start gap-2">
                  <button
                    onClick={() => onView(c)}
                    className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors"
                  >
                    <Eye size={18} />
                  </button>

                  <button
                    onClick={() => onEdit(c)}
                    className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => onDelete(c)}
                    className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}