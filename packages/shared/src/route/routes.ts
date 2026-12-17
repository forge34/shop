import { z } from 'zod';
import { createRoute } from './routeConfig.js';
import {
  PaginationQuerySchema,
  ProductQuerySchema,
  SuggestionsQuerySchema,
  idParam,
  paginatedData,
} from '../schemas/common-schema.js';
import {
  CategoryDTOSchema,
  CreateCategoryBodySchema,
  UpdateCategoryBodySchema,
} from '../schemas/category-schema.js';
import {
  CreateProductBodySchema,
  ProductDetailSchema,
  ProductSummarySchema,
  SuggestionSchema,
  UpdateProductBodySchema,
} from '../schemas/product-schema.js';
import {
  AddToCartBodySchema,
  CartDTOSchema,
  UpdateCartItemBodySchema,
} from '../schemas/cart-schema.js';
import { AdminPublicSchema, LoginBodySchema } from '../schemas/auth-schema.js';

const EmptyBody = z.object({}).strict();
const EmptyParams = z.object({});
const EmptyQueries = z.object({});

const productIdParams = z.object({ productId: idParam });
const categoryIdParams = z.object({ categoryId: idParam });
const cartItemIdParams = z.object({ cartItemId: idParam });

export const Routes = {
  // Public catalog
  listCategories: createRoute({
    path: '/api/categories',
    method: 'GET',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: z.array(CategoryDTOSchema),
  }),
  listProducts: createRoute({
    path: '/api/products',
    method: 'GET',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: ProductQuerySchema,
    responseData: paginatedData(ProductSummarySchema),
  }),
  productSuggestions: createRoute({
    path: '/api/products/suggestions',
    method: 'GET',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: SuggestionsQuerySchema,
    responseData: z.array(SuggestionSchema),
  }),
  getProduct: createRoute({
    path: '/api/products/:productId',
    method: 'GET',
    requestBody: EmptyBody,
    params: productIdParams,
    queries: EmptyQueries,
    responseData: ProductDetailSchema,
  }),

  // Cart
  getCart: createRoute({
    path: '/api/cart',
    method: 'GET',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: CartDTOSchema,
  }),
  addCartItem: createRoute({
    path: '/api/cart/items',
    method: 'POST',
    requestBody: AddToCartBodySchema,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: CartDTOSchema,
  }),
  updateCartItem: createRoute({
    path: '/api/cart/items/:cartItemId',
    method: 'PATCH',
    requestBody: UpdateCartItemBodySchema,
    params: cartItemIdParams,
    queries: EmptyQueries,
    responseData: CartDTOSchema,
  }),
  removeCartItem: createRoute({
    path: '/api/cart/items/:cartItemId',
    method: 'DELETE',
    requestBody: EmptyBody,
    params: cartItemIdParams,
    queries: EmptyQueries,
    responseData: CartDTOSchema,
  }),

  // Admin auth
  adminLogin: createRoute({
    path: '/api/admin/login',
    method: 'POST',
    requestBody: LoginBodySchema,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: AdminPublicSchema,
  }),
  adminLogout: createRoute({
    path: '/api/admin/logout',
    method: 'POST',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: z.object({ loggedOut: z.boolean() }),
  }),
  adminMe: createRoute({
    path: '/api/admin/me',
    method: 'GET',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: AdminPublicSchema,
  }),

  // Admin products
  adminListProducts: createRoute({
    path: '/api/admin/products',
    method: 'GET',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: PaginationQuerySchema,
    responseData: paginatedData(ProductSummarySchema),
  }),
  adminCreateProduct: createRoute({
    path: '/api/admin/products',
    method: 'POST',
    requestBody: CreateProductBodySchema,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: ProductDetailSchema,
  }),
  adminUpdateProduct: createRoute({
    path: '/api/admin/products/:productId',
    method: 'PATCH',
    requestBody: UpdateProductBodySchema,
    params: productIdParams,
    queries: EmptyQueries,
    responseData: ProductDetailSchema,
  }),
  adminDeleteProduct: createRoute({
    path: '/api/admin/products/:productId',
    method: 'DELETE',
    requestBody: EmptyBody,
    params: productIdParams,
    queries: EmptyQueries,
    responseData: z.object({ productId: z.number(), deleted: z.boolean() }),
  }),

  // Admin categories
  adminListCategories: createRoute({
    path: '/api/admin/categories',
    method: 'GET',
    requestBody: EmptyBody,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: z.array(CategoryDTOSchema),
  }),
  adminCreateCategory: createRoute({
    path: '/api/admin/categories',
    method: 'POST',
    requestBody: CreateCategoryBodySchema,
    params: EmptyParams,
    queries: EmptyQueries,
    responseData: CategoryDTOSchema,
  }),
  adminUpdateCategory: createRoute({
    path: '/api/admin/categories/:categoryId',
    method: 'PATCH',
    requestBody: UpdateCategoryBodySchema,
    params: categoryIdParams,
    queries: EmptyQueries,
    responseData: CategoryDTOSchema,
  }),
  adminDeleteCategory: createRoute({
    path: '/api/admin/categories/:categoryId',
    method: 'DELETE',
    requestBody: EmptyBody,
    params: categoryIdParams,
    queries: EmptyQueries,
    responseData: z.object({ categoryId: z.number(), deleted: z.boolean() }),
  }),
} as const;
