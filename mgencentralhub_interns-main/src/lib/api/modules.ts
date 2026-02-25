// lib/api/modules.ts
/**
 * API client for System Module Control
 */
import api from '@/src/lib/api';

export interface SystemModule {
  id: number;
  code: string;
  name: string;
  description: string;
  module_type: 'core' | 'feature' | 'admin';
  is_active: boolean;
  icon_name: string;
  color: string;
  category: string;
  client_route: string;
  admin_route: string;
  api_prefix: string;
  can_be_enabled: {
    allowed: boolean;
    reason: string | null;
  };
  dependencies: Array<{
    code: string;
    name: string;
    is_active: boolean;
    is_hard_dependency: boolean;
  }>;
  dependent_modules: Array<{
    code: string;
    name: string;
    is_active: boolean;
    is_hard_dependency: boolean;
  }>;
  created_at: string;
  updated_at: string;
}

export interface ModuleStatusCheck {
  code: string;
  name: string;
  is_active: boolean;
  module_type: string;
}

export interface ModuleStatusMap {
  [code: string]: {
    name: string;
    is_active: boolean;
    module_type: string;
  };
}

/**
 * Get all system modules
 */
export const getAllModules = async (): Promise<SystemModule[]> => {
  const response = await api.get('/inventory/modules/');
  return response.data;
};

/**
 * Get all active modules
 */
export const getActiveModules = async (): Promise<SystemModule[]> => {
  const response = await api.get('/inventory/modules/active/');
  return response.data;
};

/**
 * Check if a specific module is active
 */
export const checkModuleStatus = async (code: string): Promise<ModuleStatusCheck> => {
  const response = await api.get(`/inventory/modules/check/?code=${code}`);
  return response.data;
};

/**
 * Check status of multiple modules at once
 */
export const checkMultipleModules = async (codes: string[]): Promise<ModuleStatusMap> => {
  const response = await api.post('/inventory/modules/check-multiple/', { codes });
  return response.data;
};

/**
 * Toggle module status (admin only)
 */
export const toggleModuleStatus = async (
  moduleId: number,
  isActive: boolean
): Promise<{
  message: string;
  module: SystemModule;
  affected_modules: Array<{ code: string; name: string; is_active: boolean }>;
}> => {
  const response = await api.post(`/inventory/modules/${moduleId}/toggle-status/`, {
    is_active: isActive,
  });
  return response.data;
};

/**
 * Get module by ID
 */
export const getModuleById = async (id: number): Promise<SystemModule> => {
  const response = await api.get(`/inventory/modules/${id}/`);
  return response.data;
};

/**
 * Update module (admin only)
 */
export const updateModule = async (
  id: number,
  data: Partial<SystemModule>
): Promise<SystemModule> => {
  const response = await api.patch(`/inventory/modules/${id}/`, data);
  return response.data;
};

/**
 * Module codes constants
 */
export const MODULE_CODES = {
  CLIENT_MARKETPLACE: 'client_marketplace',
  MANAGE_CLIENTS: 'manage_clients',
  MANAGE_PRODUCTS: 'manage_products',
  MANAGE_DEPARTMENTS: 'manage_departments',
} as const;

/**
 * Check if marketplace is active (commonly used check)
 */
export const isMarketplaceActive = async (): Promise<boolean> => {
  try {
    const status = await checkModuleStatus(MODULE_CODES.CLIENT_MARKETPLACE);
    return status.is_active;
  } catch (error) {
    console.error('Error checking marketplace status:', error);
    return false;
  }
};

/**
 * Check if manage clients module is active
 */
export const isManageClientsActive = async (): Promise<boolean> => {
  try {
    const status = await checkModuleStatus(MODULE_CODES.MANAGE_CLIENTS);
    return status.is_active;
  } catch (error) {
    console.error('Error checking manage clients status:', error);
    return false;
  }
};

/**
 * Check if manage products module is active
 */
export const isManageProductsActive = async (): Promise<boolean> => {
  try {
    const status = await checkModuleStatus(MODULE_CODES.MANAGE_PRODUCTS);
    return status.is_active;
  } catch (error) {
    console.error('Error checking manage products status:', error);
    return false;
  }
};


export const isManageDepartmentsActive = async (): Promise<boolean> => {
  try {
    const status = await checkModuleStatus(MODULE_CODES.MANAGE_DEPARTMENTS);
    return status.is_active;
  } catch (error) {
    console.error('Error checking manage departments status:', error);
    return false;
  }
};
