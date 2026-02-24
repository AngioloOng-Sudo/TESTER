"use client";

import React, { useState, useEffect } from "react";
import { X, Edit2, Loader2, User, Mail, Phone, Calendar, Building2, ShieldCheck, Fingerprint } from "lucide-react";
import { Employee } from "@/components/admin/employee-management/EmployeeList";
import api from "@/src/lib/api";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface EmployeeDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  onQuickEdit?: (emp: Employee) => void;
}

interface LookupItem {
  id: number;
  name: string;
}

export default function EmployeeDetailsModal({
  isOpen,
  onClose,
  employee,
  onQuickEdit,
}: EmployeeDetailsModalProps) {
  const [departments, setDepartments] = useState<LookupItem[]>([]);
  const [loadingLookups, setLoadingLookups] = useState(false);

  useEffect(() => {
    if (isOpen && employee) {
      const fetchLookups = async () => {
        setLoadingLookups(true);
        try {
          const deptRes = await api.get("/auth/departments/");
          setDepartments(deptRes.data);
        } catch (error) {
          console.error("Failed to load details lookup data", error);
        } finally {
          setLoadingLookups(false);
        }
      };
      fetchLookups();
    }
  }, [isOpen, employee]);

  if (!isOpen || !employee) return null;

  const getDepartmentName = (id?: number | string) => {
    if (!id) return "N/A";
    const dept = departments.find((d) => d.id === Number(id));
    return dept ? dept.name : "N/A";
  };

  const fullName = [
    employee.first_name,
    employee.middle_name,
    employee.last_name,
    employee.extension
  ].filter(Boolean).join(" ");

  const initials = `${employee.first_name?.[0] || ""}${employee.last_name?.[0] || ""}`.toUpperCase();

  const DataField = ({ icon: Icon, capitalize, label, value }: any) => (
    <div className="space-y-1">
      <Label className="text-sm font-medium text-foreground">{label} {label.includes('*') && <span className="text-red-500">*</span>}</Label>
      <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-input bg-background">
      <p className={`text-sm text-foreground flex-1 truncate ${capitalize ? "capitalize" : ""}`}>
          {value || "—"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      {/* Modal Container - matches Dialog styling */}
      <div className="bg-background rounded-xl w-full max-w-[800px] max-h-[90vh] flex flex-col relative shadow-lg border border-border overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-4">
            {/* Profile Picture */}
            <Avatar className="w-16 h-16 border-2 border-blue-600 flex-shrink-0">
              {employee.profile_picture_url && (
                <AvatarImage
                  src={employee.profile_picture_url}
                  alt={fullName}
                />
              )}
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white text-lg font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            {/* Header Text */}
            <div>
              <h2 className="text-lg font-semibold leading-none tracking-tight">
                View Employee Details
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {fullName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onQuickEdit && (
              <button
                onClick={() => onQuickEdit(employee)}
                className="p-2 text-muted-foreground hover:text-foreground rounded-lg transition-colors hover:bg-accent"
                title="Edit Employee"
              >
                <Edit2 size={16} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-accent rounded-lg"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto modern-scrollbar p-6 space-y-6">
          
          
          
          {/* Employee Info Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Employee Info</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DataField  label="Employee ID" value={employee.employee_id} />
              <DataField label="Email Address" value={employee.email} />
            </div>
          </section>

          {/* Full Name Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Full Name</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DataField  label="First Name" value={employee.first_name} capitalize={true} />
              <DataField  label="Last Name" value={employee.last_name} capitalize={true} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DataField  label="Middle Name (Optional)" value={employee.middle_name} capitalize={true} />
              <DataField  label="Extension (Optional)" value={employee.extension} />
            </div>
          </section>

          {/* Contact & Birth Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Contact & Birth</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DataField  label="Mobile Number" value={employee.contact} />
              <DataField  label="Birth Date" value={employee.birth_date} />
            </div>
          </section>

          {/* Organization Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Organization</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-sm font-medium text-foreground">Department</Label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-input bg-background">
                  <p className="text-sm text-foreground flex-1 truncate">
                    {loadingLookups ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Loading...
                      </span>
                    ) : employee.department ? (
                      employee.department.name
                    ) : (
                      "N/A"
                    )}
                  </p>
                </div>
              </div>
              
              <DataField  label="System Role" value={employee.system_role} />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-background flex justify-end gap-2">
          <button 
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-blue-600 text-white hover:bg-blue-700 h-10 px-6 py-2"
          >
            Close
          </button>
        </div>
      </div>

      <style jsx global>{`
        .modern-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .modern-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}