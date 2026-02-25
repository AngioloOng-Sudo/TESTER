"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import { AdminRoute } from "../../../components/ProtectedRoute";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import PaginationControls from "@/components/admin/PaginationControls";
import ModuleDisabledMessage from "@/components/ModuleDisabledMessage";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import { useManageDepartmentsStatus } from "@/src/hooks/useModuleStatus";
import { useToast } from "@/src/hooks/use-toast";
import api from "@/src/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Building2, Loader2, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";

interface Department {
  id: number;
  name: string;
}

function DepartmentManagementPageContent() {
  const { toast } = useToast();
  useBreadcrumb("Manage Departments");
  const { isActive: isModuleActive, loading: moduleLoading } = useManageDepartmentsStatus();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [departmentName, setDepartmentName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchDepartments = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const res = await api.get("/auth/departments/");
      setDepartments(res.data || []);
    } catch (error) {
      console.error("Failed to fetch departments", error);
      setDepartments([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const paginatedDepartments = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return departments.slice(start, start + ITEMS_PER_PAGE);
  }, [currentPage, departments]);

  const handleCreate = async () => {
    if (!departmentName.trim()) return;
    setIsSaving(true);
    try {
      await api.post("/auth/departments/", { name: departmentName.trim() });
      toast({ title: "Success", description: "Department added successfully." });
      setIsAddOpen(false);
      setDepartmentName("");
      await fetchDepartments(true);
    } catch (error) {
      toast({ title: "Error", description: "Failed to add department.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedDepartment || !departmentName.trim()) return;
    setIsSaving(true);
    try {
      await api.patch(`/auth/departments/${selectedDepartment.id}/`, { name: departmentName.trim() });
      toast({ title: "Success", description: "Department updated successfully." });
      setIsEditOpen(false);
      setSelectedDepartment(null);
      setDepartmentName("");
      await fetchDepartments(true);
    } catch (error) {
      toast({ title: "Error", description: "Failed to update department.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedDepartment) return;
    setIsSaving(true);
    try {
      await api.delete(`/auth/departments/${selectedDepartment.id}/`);
      toast({ title: "Success", description: "Department deleted successfully." });
      setIsDeleteOpen(false);
      setSelectedDepartment(null);
      await fetchDepartments(true);
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete department.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (moduleLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-blue-500" /></div>;
  }

  if (!isModuleActive) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar role="admin" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6">
          <AdminBreadcrumb className="mb-4" />
          <ModuleDisabledMessage moduleName="Manage Departments" message="This admin module is currently disabled. Enable it from Module Controls on the Admin Dashboard." />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar role="admin" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6">
        <AdminBreadcrumb className="mb-4" />
        <div className="flex items-center justify-between mb-6 gap-3">
          <h1 className="text-2xl font-bold flex items-center gap-2"><Building2 className="h-6 w-6 text-blue-500" />Manage Departments</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => fetchDepartments(true)} disabled={isRefreshing || isLoading}>
              {isRefreshing || isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </Button>
            <Button onClick={() => { setDepartmentName(""); setIsAddOpen(true); }}><Plus className="h-4 w-4 mr-2" />Add Department</Button>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-10 text-center text-gray-500">Loading departments...</div>
            ) : departments.length === 0 ? (
              <div className="p-10 text-center text-gray-500">No departments found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 dark:bg-gray-800">
                    <tr>
                      <th className="text-left px-4 py-3 font-semibold">Department Name</th>
                      <th className="text-right px-4 py-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedDepartments.map((department) => (
                      <tr key={department.id} className="border-t">
                        <td className="px-4 py-3">{department.name}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => { setSelectedDepartment(department); setDepartmentName(department.name); setIsEditOpen(true); }}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => { setSelectedDepartment(department); setIsDeleteOpen(true); }}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <PaginationControls
          currentPage={currentPage}
          totalPages={Math.max(1, Math.ceil(departments.length / ITEMS_PER_PAGE))}
          onPageChange={setCurrentPage}
          totalItems={departments.length}
          itemsPerPage={ITEMS_PER_PAGE}
        />
      </main>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Department</DialogTitle></DialogHeader>
          <Input value={departmentName} onChange={(e) => setDepartmentName(e.target.value)} placeholder="Department name" />
          <DialogFooter><Button onClick={handleCreate} disabled={isSaving || !departmentName.trim()}>{isSaving ? "Saving..." : "Create"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Department</DialogTitle></DialogHeader>
          <Input value={departmentName} onChange={(e) => setDepartmentName(e.target.value)} placeholder="Department name" />
          <DialogFooter><Button onClick={handleEdit} disabled={isSaving || !departmentName.trim()}>{isSaving ? "Saving..." : "Save"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Department</DialogTitle></DialogHeader>
          <p>Delete <strong>{selectedDepartment?.name}</strong>? This action cannot be undone.</p>
          <DialogFooter><Button variant="destructive" onClick={handleDelete} disabled={isSaving}>{isSaving ? "Deleting..." : "Delete"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


export default function DepartmentManagementPage() {
  return (
    <AdminRoute>
      <DepartmentManagementPageContent />
    </AdminRoute>
  );
}
