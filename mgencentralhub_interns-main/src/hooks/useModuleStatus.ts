// hooks/useModuleStatus.ts
/**
 * React hooks for checking module status
 */
import { useState, useEffect, useCallback } from 'react';
import {
  checkModuleStatus,
  checkMultipleModules,
  ModuleStatusCheck,
  ModuleStatusMap,
} from '@/src/lib/api/modules';

/**
 * Hook to check if a single module is active
 */
export function useModuleStatus(moduleCode: string) {
  const [isActive, setIsActive] = useState<boolean>(true); // Default to true to avoid blocking UI initially
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [moduleInfo, setModuleInfo] = useState<ModuleStatusCheck | null>(null);

  const checkStatus = useCallback(async () => {
    if (!moduleCode) return;
    
    try {
      setLoading(true);
      setError(null);
      const status = await checkModuleStatus(moduleCode);
      setModuleInfo(status);
      setIsActive(status.is_active);
    } catch (err: any) {
      console.error(`Error checking module status for ${moduleCode}:`, err);
      setError(err.message || 'Failed to check module status');
      // On error, default to inactive for safety
      setIsActive(false);
    } finally {
      setLoading(false);
    }
  }, [moduleCode]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return {
    isActive,
    loading,
    error,
    moduleInfo,
    refresh: checkStatus,
  };
}

/**
 * Hook to check multiple modules at once
 */
export function useMultipleModuleStatus(moduleCodes: string[]) {
  const [moduleStatuses, setModuleStatuses] = useState<ModuleStatusMap>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkStatuses = useCallback(async () => {
    if (!moduleCodes || moduleCodes.length === 0) return;
    
    try {
      setLoading(true);
      setError(null);
      const statuses = await checkMultipleModules(moduleCodes);
      setModuleStatuses(statuses);
    } catch (err: any) {
      console.error('Error checking multiple module statuses:', err);
      setError(err.message || 'Failed to check module statuses');
      // On error, set all to inactive for safety
      const emptyStatuses: ModuleStatusMap = {};
      moduleCodes.forEach(code => {
        emptyStatuses[code] = {
          name: code,
          is_active: false,
          module_type: 'unknown',
        };
      });
      setModuleStatuses(emptyStatuses);
    } finally {
      setLoading(false);
    }
  }, [moduleCodes]);

  useEffect(() => {
    checkStatuses();
  }, [checkStatuses]);

  /**
   * Check if a specific module is active
   */
  const isModuleActive = useCallback(
    (code: string): boolean => {
      return moduleStatuses[code]?.is_active ?? false;
    },
    [moduleStatuses]
  );

  return {
    moduleStatuses,
    loading,
    error,
    refresh: checkStatuses,
    isModuleActive,
  };
}

/**
 * Hook specifically for marketplace status (commonly used)
 */
export function useMarketplaceStatus() {
  return useModuleStatus('client_marketplace');
}

/**
 * Hook specifically for manage clients module
 */
export function useManageClientsStatus() {
  return useModuleStatus('client_marketplace');
}

/**
 * Hook specifically for manage products module
 */
export function useManageProductsStatus() {
  return useModuleStatus('client_marketplace');
}

/**
 * Hook specifically for manage departments module
 */
export function useManageDepartmentsStatus() {
  return useModuleStatus('manage_departments');
}

/**
 * Hook to check if any marketplace-related modules are affected
 */
export function useMarketplaceModules() {
  return useMultipleModuleStatus(['client_marketplace']);
}
