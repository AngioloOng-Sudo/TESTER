// hooks/useAdminAnalytics.ts
/**
 * React hooks for admin analytics
 */
import { useState, useEffect, useCallback } from 'react';
import api from '@/src/lib/api';

// Types for analytics data
export interface SystemAnalytics {
  id: number;
  name: string;
  total_accesses: number;
  unique_users: number;
  last_accessed: string | null;
  avg_daily_usage: number | null;
}

export interface OverviewData {
  most_used_system: SystemAnalytics | null;
  least_used_system: SystemAnalytics | null;
  total_access_last_7_days: number;
  active_users_last_30_days: number;
  systems_with_zero_usage_last_30_days: number;
}

export interface DailyTrend {
  date: string;
  count: number;
}

export interface TrendsData {
  daily_usage: DailyTrend[];
  daily_unique_users: DailyTrend[];
}

export interface UserAnalytics {
  id: number;
  name: string;
  total_accesses: number;
}

export interface UserBreakdownData {
  top_active_users: UserAnalytics[];
  least_active_users: UserAnalytics[];
  inactive_users: UserAnalytics[];
}

export interface SystemsData {
  systems: SystemAnalytics[];
}

/**
 * Hook for admin analytics overview
 */
export function useAdminAnalyticsOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/auth/admin/analytics/overview/');
      setData(response.data);
    } catch (err: any) {
      console.error('Error fetching analytics overview:', err);
      setError(err.message || 'Failed to fetch analytics overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  return {
    data,
    loading,
    error,
    refresh: fetchOverview,
  };
}

/**
 * Hook for admin analytics trends
 */
export function useAdminAnalyticsTrends(range: number = 30) {
  const [data, setData] = useState<TrendsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrends = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/auth/admin/analytics/trends/?range=${range}`);
      setData(response.data);
    } catch (err: any) {
      console.error('Error fetching analytics trends:', err);
      setError(err.message || 'Failed to fetch analytics trends');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  return {
    data,
    loading,
    error,
    refresh: fetchTrends,
  };
}

/**
 * Hook for admin analytics systems
 */
export function useAdminAnalyticsSystems() {
  const [data, setData] = useState<SystemsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSystems = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/auth/admin/analytics/systems/');
      setData(response.data);
    } catch (err: any) {
      console.error('Error fetching analytics systems:', err);
      setError(err.message || 'Failed to fetch analytics systems');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSystems();
  }, [fetchSystems]);

  return {
    data,
    loading,
    error,
    refresh: fetchSystems,
  };
}

/**
 * Hook for admin analytics users
 */
export function useAdminAnalyticsUsers() {
  const [data, setData] = useState<UserBreakdownData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/auth/admin/analytics/users/');
      setData(response.data);
    } catch (err: any) {
      console.error('Error fetching analytics users:', err);
      setError(err.message || 'Failed to fetch analytics users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    data,
    loading,
    error,
    refresh: fetchUsers,
  };
}

/**
 * Combined hook for all admin analytics
 */
export function useAdminAnalytics() {
  const overview = useAdminAnalyticsOverview();
  const trends = useAdminAnalyticsTrends(30);
  const systems = useAdminAnalyticsSystems();
  const users = useAdminAnalyticsUsers();

  const refreshAll = useCallback(() => {
    overview.refresh();
    trends.refresh();
    systems.refresh();
    users.refresh();
  }, [overview, trends, systems, users]);

  return {
    overview,
    trends,
    systems,
    users,
    refreshAll,
  };
}
