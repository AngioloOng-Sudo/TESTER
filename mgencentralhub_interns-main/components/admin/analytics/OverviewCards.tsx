// components/admin/analytics/OverviewCards.tsx
/**
 * Admin Analytics Overview Cards Component
 * Displays key metrics for the admin dashboard
 */
"use client";

import { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
import {
  Trophy,
  TrendingDown,
  Activity,
  Users,
  AlertCircle,
  ArrowUp
} from "lucide-react";
import { useAdminAnalyticsOverview } from "@/src/hooks/useAdminAnalytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Animation variants for staggered entrance
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    }
  },
};

interface OverviewCardsProps {
  onViewFullAnalytics?: () => void;
}

export default function OverviewCards({ onViewFullAnalytics }: OverviewCardsProps) {
  const { data, loading, error, refresh } = useAdminAnalyticsOverview();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <OverviewCardsSkeleton />;
  }

  if (error) {
    return (
      <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertCircle className="h-5 w-5" />
            <span>Failed to load analytics: {error}</span>
            <button
              onClick={refresh}
              className="ml-auto text-sm hover:underline"
            >
              Retry
            </button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {/* Most Used System Card */}
      <motion.div variants={cardVariants}>
        <Card className="h-full bg-white/20 backdrop-blur-sm border border-gray-200/50 dark:bg-gradient-to-br dark:from-blue-950/80 dark:to-blue-900/60 dark:border-blue-700/50 hover:shadow-lg transition-all duration-250">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-300 flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              Most Used System
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-3/4" />
            ) : data?.most_used_system ? (
              <>
                <div className="text-2xl font-bold text-gray-500 dark:text-white/60 truncate">
                  {data.most_used_system.name}
                </div>
                <div className="mt-2 text-sm text-gray-500 dark:text-white/60">
                  <span className="font-medium">{data.most_used_system.total_accesses}</span> accesses
                  <span className="mx-1">•</span>
                  <span className="font-medium">{data.most_used_system.unique_users}</span> users
                </div>
              </>
            ) : (
              <div className="text-gray-500 dark:text-white/100">No data available</div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Least Used System Card */}
      <motion.div variants={cardVariants}>
        <Card className="h-full bg-white/20 backdrop-blur-sm border border-gray-200/50 dark:bg-gradient-to-br dark:from-blue-950/80 dark:to-blue-900/60 dark:border-blue-700/50 hover:shadow-lg transition-all duration-250">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-rose-600 dark:text-rose-300 flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Least Used System
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-3/4" />
            ) : data?.least_used_system ? (
              <>
                <div className="text-2xl font-bold text-gray-500 dark:text-white/100 truncate">
                  {data.least_used_system.name}
                </div>
                <div className="mt-2 text-sm text-gray-500 dark:text-white/100">
                  <span className="font-medium">{data.least_used_system.total_accesses}</span> accesses
                  <span className="mx-1">•</span>
                  <span className="font-medium">{data.least_used_system.unique_users}</span> users
                </div>
              </>
            ) : (
              <div className="text-gray-500 dark:text-white/100">No data available</div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Total Accesses Card */}
      <motion.div variants={cardVariants}>
        <Card className="h-full bg-white/20 backdrop-blur-sm border border-gray-200/50 dark:bg-gradient-to-br dark:from-blue-950/80 dark:to-blue-900/60 dark:border-blue-700/50 hover:shadow-lg transition-all duration-250">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-cyan-600 dark:text-cyan-300 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Total Accesses (7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <>
                <div className="text-2xl font-bold text-gray-500 dark:text-white/90">
                  <CountUpAnimation value={data?.total_access_last_7_days ?? 0} />
                </div>
                <div className="mt-2 text-sm text-gray-500 dark:text-white/90 flex items-center gap-1">
                  <ArrowUp className="h-3 w-3" />
                  <span>Last 7 days</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Active Users Card */}
      <motion.div variants={cardVariants}>
        <Card className="h-full bg-white/20 backdrop-blur-sm border border-gray-200/50 dark:bg-gradient-to-br dark:from-blue-950/80 dark:to-blue-900/60 dark:border-blue-700/50 hover:shadow-lg transition-all duration-250">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-violet-600 dark:text-purple-200 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Active Users (30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <>
                <div className="text-2xl font-bold text-gray-500 dark:text-white/90">
                  <CountUpAnimation value={data?.active_users_last_30_days ?? 0} />
                </div>
                <div className="mt-2 text-sm text-gray-500 dark:text-white/90">
                  <span className="font-medium">{data?.systems_with_zero_usage_last_30_days ?? 0}</span> systems need attention
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

// Count up animation component
function CountUpAnimation({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return <>{displayValue.toLocaleString()}</>;
}

// Skeleton component for loading state
export function OverviewCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="h-full">
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
