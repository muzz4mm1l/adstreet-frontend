export type CategoryModuleType =
  | 'adbazaar'
  | 'adbooks'
  | 'adleaks'
  | 'admeet'
  | 'adguru'
  | 'adread';

export const ENDPOINTS = {
  admin: {
    categories: (type: CategoryModuleType | string) =>
      `/api/v1/admin/categories?type=${encodeURIComponent(type)}`,
  },
} as const;
