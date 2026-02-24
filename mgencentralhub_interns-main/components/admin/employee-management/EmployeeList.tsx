"use client";

import { Eye, Pencil, Trash2 } from "lucide-react"; // Import icons

// This interface strictly matches your Django Serializer
export interface Employee {
  id: number;
  employee_id: string;
  first_name: string;
  last_name: string;
  middle_name: string;
  extension: string;
  email: string;
  department: {
    id: number;
    name: string;
  } | null;
  job_title: number;
  job_title_name: string;
  system_role: string;
  status: string;
  contact: string;
  birth_date: string;
  roles: number[];
  role_names: string[];
  role_slugs: string[];
  profile_picture?: string;
  profile_picture_url?: string;
}

interface EmployeeListProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
  onViewDetails: (employee: Employee) => void;
}

// jerwin code - Helper function to format status text to Title Case
const formatStatusText = (status: string): string => {
  if (!status) return "";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};
// jerwin code end

export default function EmployeeList({
  employees,
  onEdit,
  onDelete,
  onViewDetails,
}: EmployeeListProps) {
  if (employees.length === 0) {
    return (
      <p className="text-gray-500 mt-4 text-center py-8">No employees found.</p>
    );
  }

  return (
    <div className="overflow-x-auto [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-black/50 [&::-webkit-scrollbar-thumb]:rounded-full">
      <table className="min-w-full bg-white dark:bg-gray-800 rounded shadow">
        <thead>
          <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm uppercase tracking-wider">
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              ID
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              Name
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              Email
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              Department
            </th>

            {/* Removed Job Title Header */}

            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              Status
            </th>

            {/* Renamed Role to System Role */}
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              System Role
            </th>

            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {employees.map((emp) => (
            <tr
              key={emp.id}
              className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400 font-mono max-w-[120px] truncate">
                {emp.employee_id}
              </td>
              {/* UPDATED: Added 'capitalize' class here */}
              <td className="px-4 py-4 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap max-w-[240px] truncate">
                {emp.first_name} {emp.middle_name} {emp.last_name}{" "}
                {emp.extension}
              </td>
              <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap max-w-[260px] truncate">
                {emp.email}
              </td>
              <td className="px-4 py-4 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap max-w-[200px] truncate">
                {emp.department?.name || "-"}
              </td>

              {/* Removed Job Title Data Cell */}

              <td className="px-6 py-4 whitespace-nowrap">
                {/* jerwin code - Format status to Title Case and removed capitalize CSS class */}
                <span
                  className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    emp.status === "active"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                      : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                  }`}
                >
                  {formatStatusText(emp.status)}
                </span>
                {/* jerwin code end */}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 capitalize whitespace-nowrap">
                {emp.system_role}
              </td>

              {/* --- ACTION BUTTONS --- */}
              <td className="px-6 py-4 text-center">
                <div className="flex items-center justify-start gap-2">
                  <button
                    onClick={() => onViewDetails(emp)}
                    title="View Details"
                    className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEdit(emp)}
                    title="Edit Employee"
                    className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(emp)}
                    title="Delete Employee"
                    className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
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
