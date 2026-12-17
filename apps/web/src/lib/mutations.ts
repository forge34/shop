import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Routes,
  type CreateCategoryBody,
  type CreateProductBody,
  type LoginBody,
  type UpdateCategoryBody,
  type UpdateProductBody,
} from '@shop/shared';
import { toast } from 'sonner';
import { apiFetch } from './fetch-wrapper.js';

type QueryClient = ReturnType<typeof useQueryClient>;

const errorMessage = (e: unknown, fallback: string) =>
  e instanceof Error ? e.message : fallback;

async function invalidate(
  queryClient: QueryClient,
  keys: (readonly unknown[])[],
  promise: Promise<unknown>,
) {
  const result = await promise;
  for (const queryKey of keys) {
    await queryClient.invalidateQueries({ queryKey: [...queryKey] });
  }
  return result;
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { productId: number; quantity?: number }) =>
      invalidate(
        queryClient,
        [['cart']],
        apiFetch(Routes.addCartItem, {
          params: {},
          body: { productId: input.productId, quantity: input.quantity ?? 1 },
        }),
      ),
    onSuccess: () => toast.success('Added to cart'),
    onError: (e) => toast.error(errorMessage(e, 'Could not add to cart')),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { cartItemId: number; quantity: number }) =>
      invalidate(
        queryClient,
        [['cart']],
        apiFetch(Routes.updateCartItem, {
          params: { cartItemId: input.cartItemId },
          body: { quantity: input.quantity },
        }),
      ),
    onError: (e) => toast.error(errorMessage(e, 'Could not update quantity')),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cartItemId: number) =>
      invalidate(
        queryClient,
        [['cart']],
        apiFetch(Routes.removeCartItem, { params: { cartItemId } }),
      ),
    onSuccess: () => toast.success('Removed from cart'),
    onError: (e) => toast.error(errorMessage(e, 'Could not remove item')),
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: LoginBody) =>
      (
        await apiFetch(Routes.adminLogin, { params: {}, body: input })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-me'] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      (await apiFetch(Routes.adminLogout, { params: {} })).data,
    onSuccess: () => {
      queryClient.setQueryData(['admin-me'], undefined);
      void queryClient.invalidateQueries({ queryKey: ['admin-me'] });
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateProductBody) =>
      (
        await apiFetch(Routes.adminCreateProduct, {
          params: {},
          body: input,
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Product created');
    },
    onError: (e) => toast.error(errorMessage(e, 'Could not create product')),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { productId: number; body: UpdateProductBody }) =>
      (
        await apiFetch(Routes.adminUpdateProduct, {
          params: { productId: input.productId },
          body: input.body,
        })
      ).data,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['product', variables.productId] });
      toast.success('Product updated');
    },
    onError: (e) => toast.error(errorMessage(e, 'Could not update product')),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: number) =>
      (
        await apiFetch(Routes.adminDeleteProduct, {
          params: { productId },
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Product deleted');
    },
    onError: (e) => toast.error(errorMessage(e, 'Could not delete product')),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateCategoryBody) =>
      (
        await apiFetch(Routes.adminCreateCategory, {
          params: {},
          body: input,
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category created');
    },
    onError: (e) => toast.error(errorMessage(e, 'Could not create category')),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { categoryId: number; body: UpdateCategoryBody }) =>
      (
        await apiFetch(Routes.adminUpdateCategory, {
          params: { categoryId: input.categoryId },
          body: input.body,
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category updated');
    },
    onError: (e) => toast.error(errorMessage(e, 'Could not update category')),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (categoryId: number) =>
      (
        await apiFetch(Routes.adminDeleteCategory, {
          params: { categoryId },
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category deleted');
    },
    onError: (e) => toast.error(errorMessage(e, 'Could not delete category')),
  });
}
