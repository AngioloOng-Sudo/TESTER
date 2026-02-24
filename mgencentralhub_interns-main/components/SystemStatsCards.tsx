"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Server, CheckCircle, XCircle } from "lucide-react"; 
import { Skeleton } from "@/components/ui/skeleton";

interface AnalyticsData {
  total: number;
  active: number;
  inactive: number;
}

interface SystemStatsCardsProps {
  analytics: AnalyticsData;
  isLoading?: boolean;
}

export default function SystemStatsCards({ 
  analytics, 
  isLoading = false 
}: SystemStatsCardsProps) {
  
  if (isLoading) {
    return (
      // Changed to grid-cols-3 always to match the layout
      <div className="grid grid-cols-3 gap-2 md:gap-4 mb-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="bg-white dark:bg-gray-800 border-0 shadow-sm">
            <CardContent className="p-2 md:p-4 flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-3 w-12 md:h-4 md:w-24 bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-6 w-8 md:h-8 md:w-16 bg-gray-200 dark:bg-gray-700" />
              </div>
              <Skeleton className="hidden md:block h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    // Changed grid-cols-2 to grid-cols-3 for permanent row alignment
    <div className="grid grid-cols-3 gap-2 md:gap-4 mb-6">
      
      {/* TOTAL SYSTEMS */}
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
        <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
          <div className="min-w-0">
            <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
              Total
            </p>
            <p className="text-2xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {analytics.total}
            </p>
          </div>

          <Server className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-blue-500 shrink-0" />
        </CardContent>
      </Card>

      {/* ACTIVE */}
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
        <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
          <div className="min-w-0">
            <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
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
        <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
          <div className="min-w-0">
            <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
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
  );
}