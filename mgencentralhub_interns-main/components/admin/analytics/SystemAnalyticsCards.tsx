"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Server, CheckCircle, XCircle, TrendingUp, TrendingDown, Minus } from "lucide-react"; 
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminAnalyticsOverview } from "@/src/hooks/useAdminAnalytics";
import { motion } from "framer-motion";

interface SystemAnalyticsCardsProps {
  className?: string;
}

export default function SystemAnalyticsCards({ className = "" }: SystemAnalyticsCardsProps) {
  const { data, loading, error } = useAdminAnalyticsOverview();

  if (loading) {
    return (
      <div className={`grid grid-cols-3 gap-2 md:gap-4 mb-6 ${className}`}>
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

  if (error || !data) {
    // Fallback to showing zeros on error
    return (
      <div className={`grid grid-cols-3 gap-2 md:gap-4 mb-6 ${className}`}>
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
          <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
            <div className="min-w-0">
              <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
                Total Access
              </p>
              <p className="text-2xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                0
              </p>
            </div>
            <Server className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-blue-500 shrink-0" />
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
          <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
            <div className="min-w-0">
              <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
                Active Users
              </p>
              <p className="text-2xl sm:text-2xl font-bold text-green-600 leading-tight">
                0
              </p>
            </div>
            <CheckCircle className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-green-500 shrink-0" />
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
          <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
            <div className="min-w-0">
              <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
                Inactive
              </p>
              <p className="text-2xl sm:text-2xl font-bold text-red-600 leading-tight">
                0
              </p>
            </div>
            <XCircle className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-red-500 shrink-0" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate inactive users (total employees - active users)
  // We'll use systems_with_zero_usage_last_30_days as a proxy for low engagement
  const totalAccessLast7Days = data.total_access_last_7_days || 0;
  const activeUsersLast30Days = data.active_users_last_30_days || 0;
  const zeroUsageSystems = data.systems_with_zero_usage_last_30_days || 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`grid grid-cols-3 gap-2 md:gap-4 mb-6 ${className}`}
    >
      {/* TOTAL ACCESSES (LAST 7 DAYS) */}
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm hover:shadow-md transition-shadow duration-250">
        <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
          <div className="min-w-0">
            <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
              Total Access (7d)
            </p>
            <p className="text-2xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {totalAccessLast7Days}
            </p>
          </div>
          <Server className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-blue-500 shrink-0" />
        </CardContent>
      </Card>

      {/* ACTIVE USERS (LAST 30 DAYS) */}
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm hover:shadow-md transition-shadow duration-250">
        <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
          <div className="min-w-0">
            <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
              Active Users (30d)
            </p>
            <p className="text-2xl sm:text-2xl font-bold text-green-600 leading-tight">
              {activeUsersLast30Days}
            </p>
          </div>
          <CheckCircle className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-green-500 shrink-0" />
        </CardContent>
      </Card>

      {/* ZERO USAGE SYSTEMS */}
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm hover:shadow-md transition-shadow duration-250">
        <CardContent className="p-2 md:p-4 flex flex-col md:flex-row items-center md:items-center justify-center md:justify-between text-center md:text-left">
          <div className="min-w-0">
            <p className="text-[16px] sm:text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
              Zero Usage (30d)
            </p>
            <p className="text-2xl sm:text-2xl font-bold text-red-600 leading-tight">
              {zeroUsageSystems}
            </p>
          </div>
          <XCircle className="hidden md:block h-6 w-6 lg:h-8 lg:w-8 text-red-500 shrink-0" />
        </CardContent>
      </Card>
    </motion.div>
  );
}
