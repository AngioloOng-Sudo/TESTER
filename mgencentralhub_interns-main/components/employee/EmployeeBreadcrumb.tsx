"use client";

import React from "react";
import Link from "next/link";
import { useBreadcrumbContext } from "@/src/contexts/BreadcrumbContext";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export default function EmployeeBreadcrumb({ className }: { className?: string }) {
  const { breadcrumbs } = useBreadcrumbContext();

  const lastIndex = breadcrumbs.length - 1;

  if (lastIndex <= 0) return null;

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {breadcrumbs.map((item, idx) => {
          const isLast = idx === lastIndex;
          const keyBase = `${item.label}-${item.href}-${idx}`;

          if (!isLast) {
            return (
              <React.Fragment key={keyBase}>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={item.href}>{item.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </React.Fragment>
            );
          }

          return (
            <BreadcrumbItem key={keyBase}>
              <BreadcrumbPage>{item.label}</BreadcrumbPage>
            </BreadcrumbItem>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
