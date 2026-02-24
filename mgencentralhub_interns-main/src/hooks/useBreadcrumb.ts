"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useBreadcrumbContext, type BreadcrumbItem } from "@/src/contexts/BreadcrumbContext";

const LABEL_OVERRIDES: Record<string, string> = {
  "client-management": "Client Management",
  "employee-management": "Employee Management",
  "product-management": "Product Management",
  profile: "Profile",
  notifications: "Notifications",
};

function titleCaseFromSlug(slug: string) {
  return slug
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function getRootLabel(pathname: string): string {
  return "Dashboard";
}

function getRootHref(pathname: string): string {
  if (pathname.startsWith("/admin")) return "/admin";
  if (pathname.startsWith("/employee")) return "/employee";
  return "/";
}

export function useBreadcrumb(customLabel?: string) {
  const pathname = usePathname();
  const { setBreadcrumbs, breadcrumbs } = useBreadcrumbContext();
  const lastPathRef = useRef<string>("");

  useEffect(() => {
    // Only track /admin and /employee routes
    const isAdminRoute = pathname.startsWith("/admin");
    const isEmployeeRoute = pathname.startsWith("/employee");
    
    if (!isAdminRoute && !isEmployeeRoute) {
      return;
    }

    // Skip if pathname hasn't changed
    if (lastPathRef.current === pathname) {
      return;
    }

    const rootLabel = getRootLabel(pathname);
    const rootHref = getRootHref(pathname);

    // If at root, reset to just root
    if (pathname === rootHref) {
      setBreadcrumbs([{ label: rootLabel, href: rootHref, isActive: false }]);
      lastPathRef.current = pathname;
      return;
    }

    // Determine the label from custom label or pathname
    const segments = pathname.split("/").filter(Boolean);
    const lastSegment = segments[segments.length - 1] || rootLabel;
    const label = customLabel || LABEL_OVERRIDES[lastSegment] || titleCaseFromSlug(lastSegment);

    // Check if this breadcrumb already exists
    const existingIndex = breadcrumbs.findIndex((b) => b.href === pathname);

    if (existingIndex !== -1) {
      // We're navigating back to an existing breadcrumb - trim the list
      const trimmed = breadcrumbs.slice(0, existingIndex + 1);
      trimmed[trimmed.length - 1].isActive = true;
      setBreadcrumbs(trimmed);
    } else {
      // New breadcrumb - add it
      const updated = breadcrumbs.map((b) => ({ ...b, isActive: false }));
      updated.push({ label, href: pathname, isActive: true });
      setBreadcrumbs(updated);
    }

    lastPathRef.current = pathname;
  }, [pathname, customLabel]);
}
