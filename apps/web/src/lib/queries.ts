import { queryOptions } from '@tanstack/react-query';
import {
  API_ROUTES,
  AdminPublicSchema,
  CartDTOSchema,
  CategoryDTOSchema,
  PaginationMetaSchema,
  ProductDetailSchema,
  ProductSummarySchema,
  SuggestionSchema,
  paginatedData,
} from '@shop/shared';
// PaginationMetaSchema retained for callers that need meta typing.
export { PaginationMetaSchema };
import { apiFetch } from './api.js';

export interface ProductListParams {
  q?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}

function productParams(params: ProductListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.categoryId !== undefined) search.set('categoryId', String(params.categoryId));
  if (params.minPrice !== undefined) search.set('minPrice', String(params.minPrice));
  if (params.maxPrice !== undefined) search.set('maxPrice', String(params.maxPrice));
  if (params.featured !== undefined) search.set('featured', String(params.featured));
  if (params.sort) search.set('sort', params.sort);
  if (params.page !== undefined) search.set('page', String(params.page));
  if (params.pageSize !== undefined) search.set('pageSize', String(params.pageSize));
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

const productsPageSchema = paginatedData(ProductSummarySchema);

export const getCategories = () =>
  apiFetch(API_ROUTES.categories, CategoryDTOSchema.array());

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

export const productsQuery = (params: ProductListParams) =>
  queryOptions({
    queryKey: ['products', params],
    queryFn: () =>
      apiFetch(`${API_ROUTES.products}${productParams(params)}`, productsPageSchema),
  });

export const productQuery = (productId: number) =>
  queryOptions({
    queryKey: ['product', productId],
    queryFn: () => apiFetch(API_ROUTES.productById(productId), ProductDetailSchema),
  });

export const suggestionsQuery = (q: string) =>
  queryOptions({
    queryKey: ['suggestions', q],
    queryFn: () =>
      apiFetch(
        `${API_ROUTES.productSuggestions}?q=${encodeURIComponent(q)}`,
        SuggestionSchema.array(),
      ),
    enabled: q.trim().length > 0,
    staleTime: 10_000,
  });

export const getCart = () => apiFetch(API_ROUTES.cart, CartDTOSchema);

export const cartQuery = () =>
  queryOptions({
    queryKey: ['cart'],
    queryFn: getCart,
  });

export const getMe = () => apiFetch(API_ROUTES.adminMe, AdminPublicSchema);

export const adminMeQuery = () =>
  queryOptions({
    queryKey: ['admin-me'],
    queryFn: getMe,
    retry: false,
  });

export const adminProductsQuery = (page = 1, pageSize = 20) =>
  queryOptions({
    queryKey: ['admin-products', page, pageSize],
    queryFn: () =>
      apiFetch(
        `${API_ROUTES.adminProducts}?page=${page}&pageSize=${pageSize}`,
        productsPageSchema,
      ),
  });

export const adminCategoriesQuery = () =>
  queryOptions({
    queryKey: ['admin-categories'],
    queryFn: getCategories,
  });

