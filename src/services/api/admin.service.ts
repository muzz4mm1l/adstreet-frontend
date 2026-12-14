import { apiClient } from './client';
import { CategoryModuleType, ENDPOINTS } from './endpoints';

export interface CategoryItem {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
  label?: string;
  type?: string;
}

type CategoriesPayload =
  | CategoryItem[]
  | string[]
  | {
      data?: (CategoryItem | string)[];
      categories?: (CategoryItem | string)[];
      items?: (CategoryItem | string)[];
    };

/**
 * Fetches category names for a given AdStreet module from `/api/v1/admin/categories`.
 */
export async function fetchCategoriesByType(
  type: CategoryModuleType | string,
  signal?: AbortSignal,
): Promise<string[]> {
  const { data } = await apiClient.get<CategoriesPayload>(
    ENDPOINTS.admin.categories(type),
    { signal },
  );

  const rawList = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.categories)
        ? data.categories
        : Array.isArray(data?.items)
          ? data.items
          : [];

  return rawList
    .map((item) =>
      typeof item === 'string'
        ? item
        : item?.name ?? item?.title ?? item?.label ?? '',
    )
    .filter((name) => Boolean(name && name.trim()));
}
