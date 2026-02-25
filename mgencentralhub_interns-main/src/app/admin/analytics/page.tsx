"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  Users,
  Activity,
  AlertTriangle,
  Crown,
  UserX,
  RefreshCw,
  Server,
  Calendar
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from "recharts";

import { AdminRoute } from "../../../components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import { useAdminAnalytics } from "@/src/hooks/useAdminAnalytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function AnalyticsPage() {
  return (
    <AdminRoute>
      <AnalyticsPageContent />
    </AdminRoute>
  );
}

function AnalyticsPageContent() {
  const router = useRouter();
  const { overview, trends, systems, users, refreshAll } = useAdminAnalytics();
  const [mounted, setMounted] = useState(false);

  useBreadcrumb("Analytics");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <AnalyticsPageSkeleton />;
  }

  // Format dates for charts (e.g., "2026-02-24" -> "Feb 24")
  const formatDateXAxis = (tickItem: string) => {
    if (!tickItem) return "";
    const date = new Date(tickItem);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50">
      <Navbar role="admin" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 animate-in fade-in duration-500">
        <AdminBreadcrumb />

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 slide-in-from-bottom-4 animate-in duration-500">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Analytics</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Global usage intelligence across all users and systems.
            </p>
          </div>
          <button
            onClick={refreshAll}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-md hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-sm font-medium text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Data
          </button>
        </div>

        <div className="mt-8 space-y-8 slide-in-from-bottom-6 animate-in duration-700 fade-in">
          {/* Overview Cards */}
          <section>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Most Used System */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Most Used System
                  </CardTitle>
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full">
                    <Crown className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  {overview.loading ? (
                    <Skeleton className="h-8 w-3/4 mt-1" />
                  ) : overview.data?.most_used_system ? (
                    <>
                      <div className="text-2xl font-bold truncate">
                        {overview.data.most_used_system.name}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <Activity className="h-3 w-3" />
                        {overview.data.most_used_system.total_accesses} accesses
                      </div>
                    </>
                  ) : (
                    <div className="text-slate-400 text-sm">No data available</div>
                  )}
                </CardContent>
              </Card>

              {/* Least Used System */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Least Used System
                  </CardTitle>
                  <div className="p-2 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  {overview.loading ? (
                    <Skeleton className="h-8 w-3/4 mt-1" />
                  ) : overview.data?.least_used_system ? (
                    <>
                      <div className="text-2xl font-bold truncate">
                        {overview.data.least_used_system.name}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {overview.data.least_used_system.unique_users} unique users
                      </div>
                    </>
                  ) : (
                    <div className="text-slate-400 text-sm">No data available</div>
                  )}
                </CardContent>
              </Card>

              {/* Total Accesses */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Total Accesses (7d)
                  </CardTitle>
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  {overview.loading ? (
                    <Skeleton className="h-8 w-1/2 mt-1" />
                  ) : (
                    <div className="text-3xl font-bold">
                      {overview.data?.total_access_last_7_days?.toLocaleString() ?? 0}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Active Users */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Active Users (30d)
                  </CardTitle>
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full">
                    <Users className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  {overview.loading ? (
                    <Skeleton className="h-8 w-1/2 mt-1" />
                  ) : (
                    <>
                      <div className="text-3xl font-bold">
                        {overview.data?.active_users_last_30_days ?? 0}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {overview.data?.systems_with_zero_usage_last_30_days ?? 0} systems idle
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Charts Row */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight">Usage Trends (Last 14 Days)</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Daily Total Accesses - Area Chart */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-medium flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-500" />
                    Daily Total Accesses
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px] w-full pt-4">
                  {trends.loading ? (
                    <Skeleton className="h-full w-full" />
                  ) : trends.data?.daily_usage?.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trends.data.daily_usage.slice(-14)}>
                        <defs>
                          <linearGradient id="colorAccess" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={formatDateXAxis} 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false}
                          dy={10}
                        />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                          itemStyle={{ color: '#60a5fa' }}
                          labelFormatter={formatDateXAxis}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="count" 
                          stroke="#3b82f6" 
                          strokeWidth={2}
                          fillOpacity={1} 
                          fill="url(#colorAccess)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                      No trend data available
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Daily Unique Users - Bar Chart */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-medium flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-500" />
                    Daily Unique Users
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px] w-full pt-4">
                  {trends.loading ? (
                    <Skeleton className="h-full w-full" />
                  ) : trends.data?.daily_unique_users?.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trends.data.daily_unique_users.slice(-14)}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={formatDateXAxis} 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false}
                          dy={10}
                        />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                           cursor={{fill: 'rgba(226, 232, 240, 0.4)'}}
                           contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                           itemStyle={{ color: '#a855f7' }}
                           labelFormatter={formatDateXAxis}
                        />
                        <Bar 
                          dataKey="count" 
                          fill="#a855f7" 
                          radius={[4, 4, 0, 0]} 
                          barSize={30}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                      No trend data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>

          {/* System Rankings Table */}
          <section>
            <h2 className="text-lg font-semibold tracking-tight mb-4 flex items-center gap-2">
              <Server className="h-5 w-5 text-slate-400" />
              System Rankings
            </h2>
            <Card className="shadow-sm overflow-hidden border-slate-200 dark:border-slate-800">
              {systems.loading ? (
                <div className="p-6">
                  <Skeleton className="h-64 w-full" />
                </div>
              ) : systems.data?.systems?.length ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="w-[300px]">System Name</TableHead>
                        <TableHead className="text-right">Total Accesses</TableHead>
                        <TableHead className="text-right">Unique Users</TableHead>
                        <TableHead className="text-right">Avg Daily</TableHead>
                        <TableHead>Last Accessed</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {systems.data.systems.map((system) => (
                        <TableRow key={system.id} className="group">
                          <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                            {system.name}
                          </TableCell>
                          <TableCell className="text-right text-slate-600 dark:text-slate-300">
                            {system.total_accesses.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right text-slate-600 dark:text-slate-300">
                            {system.unique_users}
                          </TableCell>
                          <TableCell className="text-right text-slate-600 dark:text-slate-300">
                            {system.avg_daily_usage ?? 0}
                          </TableCell>
                          <TableCell className="text-slate-500 flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            {system.last_accessed || "Never"}
                          </TableCell>
                          <TableCell>
                            {(system.avg_daily_usage ?? 0) > 20 ? (
                              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                                High Adoption
                              </Badge>
                            ) : (system.avg_daily_usage ?? 0) < 5 ? (
                              <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20">
                                Needs Attention
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-slate-600 border-slate-200 dark:text-slate-400 dark:border-slate-700">
                                Normal
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                  <Server className="h-8 w-8 text-slate-300 mb-3" />
                  No system data available
                </div>
              )}
            </Card>
          </section>

          {/* User Leaderboard */}
          <section>
            <h2 className="text-lg font-semibold tracking-tight mb-4">User Leaderboard</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Top Active Users */}
              <Card className="shadow-sm border-slate-200 dark:border-slate-800">
                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    Top Active Users
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  {users.loading ? (
                    <Skeleton className="h-48 w-full" />
                  ) : users.data?.top_active_users?.length ? (
                    <div className="space-y-5">
                      {users.data.top_active_users.map((user, idx) => (
                        <div key={user.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-500">
                              #{idx + 1}
                            </div>
                            <span className="font-medium text-sm truncate max-w-[120px]">{user.name}</span>
                          </div>
                          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            {user.total_accesses} <span className="text-slate-400 font-normal">acc</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400 text-sm text-center py-6">No data</div>
                  )}
                </CardContent>
              </Card>

              {/* Least Active Users */}
              <Card className="shadow-sm border-slate-200 dark:border-slate-800">
                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-amber-500" />
                    Least Active Users
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  {users.loading ? (
                    <Skeleton className="h-48 w-full" />
                  ) : users.data?.least_active_users?.length ? (
                    <div className="space-y-5">
                      {users.data.least_active_users.map((user) => (
                        <div key={user.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                              <Users className="h-3 w-3" />
                            </div>
                            <span className="font-medium text-sm truncate max-w-[120px]">{user.name}</span>
                          </div>
                          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            {user.total_accesses} <span className="text-slate-400 font-normal">acc</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400 text-sm text-center py-6">No data</div>
                  )}
                </CardContent>
              </Card>

              {/* Inactive Users */}
              <Card className="shadow-sm border-slate-200 dark:border-slate-800">
                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-rose-500" />
                    Inactive (30 Days)
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  {users.loading ? (
                    <Skeleton className="h-48 w-full" />
                  ) : users.data?.inactive_users?.length ? (
                    <div className="space-y-5">
                      {users.data.inactive_users.map((user) => (
                        <div key={user.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                              <UserX className="h-3 w-3" />
                            </div>
                            <span className="font-medium text-sm truncate max-w-[120px]">{user.name}</span>
                          </div>
                          <Badge variant="outline" className="text-rose-600 border-rose-200 dark:text-rose-400 dark:border-rose-900/50 bg-rose-50 dark:bg-transparent">
                            Inactive
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400 text-sm text-center py-6">All users active!</div>
                  )}
                </CardContent>
              </Card>

            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function AnalyticsPageSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar role="admin" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="space-y-8 animate-pulse">
          <div className="flex justify-between items-center">
             <div>
               <Skeleton className="h-10 w-48 mb-2" />
               <Skeleton className="h-4 w-72" />
             </div>
             <Skeleton className="h-10 w-32 rounded-md" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="border-slate-200 dark:border-slate-800">
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-3/4 mt-2" />
                  <Skeleton className="h-4 w-1/2 mt-3" />
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-72 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </main>
    </div>
  );
}