import type {
  CartDTO,
  CategoryDTO,
  ProductDetailDTO,
  ProductSummaryDTO,
} from '@shop/shared';
import type { Prisma } from '@shop/db/client';

// Product rows with category + ordered images (primary first).
export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    category: true;
    images: { orderBy: [{ isPrimary: 'desc' }, { imageId: 'asc' }] };
  };
}>;

export const productInclude = {
  category: true,
  images: { orderBy: [{ isPrimary: 'desc' }, { imageId: 'asc' }] },
} as const satisfies Prisma.ProductInclude;

const primaryImageUrl = (images: { imageUrl: string; isPrimary: boolean }[]) =>
  images.find((i) => i.isPrimary)?.imageUrl ?? images[0]?.imageUrl ?? null;

export function toProductSummary(p: ProductWithRelations): ProductSummaryDTO {
  return {
    productId: p.productId,
    name: p.name,
    description: p.description,
    price: p.price,
    stockQuantity: p.stockQuantity,
    inStock: p.stockQuantity > 0,
    isFeatured: p.isFeatured,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    primaryImageUrl: primaryImageUrl(p.images),
    createdAt: p.createdAt,
  };
}

export function toProductDetail(
  p: ProductWithRelations,
  related: ProductWithRelations[],
): ProductDetailDTO {
  return {
    ...toProductSummary(p),
    images: p.images.map((i) => ({
      imageId: i.imageId,
      imageUrl: i.imageUrl,
      isPrimary: i.isPrimary,
    })),
    relatedProducts: related.map(toProductSummary),
  };
}

export function toCategory(c: {
  categoryId: number;
  name: string;
  description: string | null;
  _count: { products: number };
}): CategoryDTO {
  return {
    categoryId: c.categoryId,
    name: c.name,
    description: c.description,
    productCount: c._count.products,
  };
}

export type CartWithItems = Prisma.CartGetPayload<{
  include: {
    items: {
      include: {
        product: { include: { images: true; category: true } };
      };
      orderBy: { cartItemId: 'asc' };
    };
  };
}>;

export function toCart(cart: CartWithItems | null): CartDTO {
  if (!cart) return { cartId: null, items: [], itemCount: 0, total: 0 };
  const items = cart.items.map((item) => {
    const product = item.product;
    return {
      cartItemId: item.cartItemId,
      productId: product.productId,
      name: product.name,
      primaryImageUrl: primaryImageUrl(product.images),
      unitPrice: product.price,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity,
      availableStock: product.stockQuantity,
    };
  });
  return {
    cartId: cart.cartId,
    items,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    total: items.reduce((sum, i) => sum + i.lineTotal, 0),
  };
}

export function paginateMeta(page: number, pageSize: number, total: number) {
  return { page, pageSize, total, totalPages: Math.ceil(total / pageSize) || 0 };
}
