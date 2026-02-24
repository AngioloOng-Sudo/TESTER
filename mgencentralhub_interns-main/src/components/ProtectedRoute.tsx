// src/components/ProtectedRoute.tsx
"use client";

import { ReactNode, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: string[];
  fallbackPath?: string;
  showLoading?: boolean;
}

export default function ProtectedRoute({
  children,
  allowedRoles,
  fallbackPath = "/loginPage",
  showLoading = true,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, isAuthenticated, userRole } = useAuth();

  useEffect(() => {
    if (!loading) {
      // If not authenticated, redirect to login
      if (!isAuthenticated && pathname !== "/loginPage") {
        router.push(fallbackPath);
        return;
      }

      // If authenticated but wrong role, redirect to appropriate dashboard
      if (isAuthenticated && userRole && !allowedRoles.includes(userRole)) {
        if (userRole === "admin") {
          router.push("/admin");
        } else if (userRole === "employee") {
          router.push("/employee");
        } else if (userRole === "client") {
          router.push("/client");
        } else {
          router.push(fallbackPath);
        }
      }
    }
  }, [loading, isAuthenticated, userRole, pathname, router, allowedRoles, fallbackPath]);

  if (loading && showLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Only render children if authenticated and has correct role
  if (isAuthenticated && userRole && allowedRoles.includes(userRole)) {
    return <>{children}</>;
  }

  // Don't render anything if not authorized (will redirect)
  return null;
}

// Convenience components for common use cases
export function AdminRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      {children}
    </ProtectedRoute>
  );
}

export function EmployeeRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["employee"]}>
      {children}
    </ProtectedRoute>
  );
}


export function ClientRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["client"]}>
      {children}
    </ProtectedRoute>
  );
}