import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  API_ROUTES,
  AdminPublicSchema,
  CartDTOSchema,
  CategoryDTOSchema,
  ProductDetailSchema,
  type CreateCategoryBody,
  type CreateProductBody,
  type LoginBody,
  type UpdateCategoryBody,
  type UpdateProductBody,
} from '@shop/shared';
import { z } from 'zod';
import { toast } from 'sonner';
import { apiFetch } from './api.js';

const mutatedCart = async (
  queryClient: ReturnType<typeof useQueryClient>,
  promise: Promise<unknown>,
) => {
  const result = await promise;
  await queryClient.invalidateQueries({ queryKey: ['cart'] });
  return result;
};

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { productId: number; quantity?: number }) =>
      mutatedCart(
        queryClient,
        apiFetch(API_ROUTES.cartItems, CartDTOSchema, {
          method: 'POST',
          body: { productId: input.productId, quantity: input.quantity ?? 1 },
        }),
      ),
    onSuccess: () => toast.success('Added to cart'),
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not add to cart'),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { cartItemId: number; quantity: number }) =>
      mutatedCart(
        queryClient,
        apiFetch(API_ROUTES.cartItemById(input.cartItemId), CartDTOSchema, {
          method: 'PATCH',
          body: { quantity: input.quantity },
        }),
      ),
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not update quantity'),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cartItemId: number) =>
      mutatedCart(
        queryClient,
        apiFetch(API_ROUTES.cartItemById(cartItemId), CartDTOSchema, {
          method: 'DELETE',
        }),
      ),
    onSuccess: () => toast.success('Removed from cart'),
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not remove item'),
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginBody) =>
      apiFetch(API_ROUTES.adminLogin, AdminPublicSchema, {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-me'] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch(API_ROUTES.adminLogout, z.object({ loggedOut: z.boolean() }), {
        method: 'POST',
      }),
    onSuccess: () => {
      queryClient.setQueryData(['admin-me'], undefined);
      void queryClient.invalidateQueries({ queryKey: ['admin-me'] });
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProductBody) =>
      apiFetch(API_ROUTES.adminProducts, ProductDetailSchema, {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Product created');
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not create product'),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { productId: number; body: UpdateProductBody }) =>
      apiFetch(API_ROUTES.adminProductById(input.productId), ProductDetailSchema, {
        method: 'PATCH',
        body: input.body,
      }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['product', variables.productId] });
      toast.success('Product updated');
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not update product'),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: number) =>
      apiFetch(API_ROUTES.adminProductById(productId), z.object({ productId: z.number(), deleted: z.boolean() }), {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Product deleted');
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not delete product'),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryBody) =>
      apiFetch(API_ROUTES.adminCategories, CategoryDTOSchema, {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category created');
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not create category'),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { categoryId: number; body: UpdateCategoryBody }) =>
      apiFetch(API_ROUTES.adminCategoryById(input.categoryId), CategoryDTOSchema, {
        method: 'PATCH',
        body: input.body,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category updated');
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not update category'),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (categoryId: number) =>
      apiFetch(API_ROUTES.adminCategoryById(categoryId), z.object({ categoryId: z.number(), deleted: z.boolean() }), {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category deleted');
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not delete category'),
  });
}
