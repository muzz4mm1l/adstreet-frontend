export type CategoryModuleType =
  | 'adbazaar'
  | 'adbooks'
  | 'adleaks'
  | 'admeet'
  | 'adguru'
  | 'adread'
  | 'adpro';

export const ENDPOINTS = {
  admin: {
    categories: (type: CategoryModuleType | string) =>
      `/api/v1/admin/categories?type=${encodeURIComponent(type)}`,
  },
  adPro: {
    apply: '/api/v1/adpro/apply',
  },
} as const;
