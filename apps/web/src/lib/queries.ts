import { queryOptions } from '@tanstack/react-query';
import { Routes } from '@shop/shared';
import { apiFetch } from './fetch-wrapper.js';

export interface ProductListParams {
  q?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc';
  page?: number;
  pageSize?: number;
}

export const getCategories = async () =>
  (await apiFetch(Routes.listCategories, { params: {} })).data;

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

export const productsQuery = (params: ProductListParams) =>
  queryOptions({
    queryKey: ['products', params],
    queryFn: async () =>
      (
        await apiFetch(Routes.listProducts, {
          params: {},
          query: {
            q: params.q || undefined,
            categoryId: params.categoryId,
            minPrice: params.minPrice,
            maxPrice: params.maxPrice,
            featured:
              params.featured === undefined
                ? undefined
                : params.featured
                  ? ('true' as const)
                  : ('false' as const),
            sort: params.sort,
            page: params.page,
            pageSize: params.pageSize,
          },
        })
      ).data,
  });

export const productQuery = (productId: number) =>
  queryOptions({
    queryKey: ['product', productId],
    queryFn: async () =>
      (await apiFetch(Routes.getProduct, { params: { productId } })).data,
  });

export const suggestionsQuery = (q: string) =>
  queryOptions({
    queryKey: ['suggestions', q],
    queryFn: async () =>
      (
        await apiFetch(Routes.productSuggestions, {
          params: {},
          query: { q },
        })
      ).data,
    enabled: q.trim().length > 0,
    staleTime: 10_000,
  });

export const getCart = async () =>
  (await apiFetch(Routes.getCart, { params: {} })).data;

export const cartQuery = () =>
  queryOptions({
    queryKey: ['cart'],
    queryFn: getCart,
  });

export const getMe = async () =>
  (await apiFetch(Routes.adminMe, { params: {} })).data;

export const adminMeQuery = () =>
  queryOptions({
    queryKey: ['admin-me'],
    queryFn: getMe,
    retry: false,
  });

export const adminProductsQuery = (page = 1, pageSize = 20) =>
  queryOptions({
    queryKey: ['admin-products', page, pageSize],
    queryFn: async () =>
      (
        await apiFetch(Routes.adminListProducts, {
          params: {},
          query: { page, pageSize },
        })
      ).data,
  });

export const adminCategoriesQuery = () =>
  queryOptions({
    queryKey: ['admin-categories'],
    queryFn: getCategories,
  });
