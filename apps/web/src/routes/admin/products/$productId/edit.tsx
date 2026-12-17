import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductForm } from '@/components/product-form';
import { productQuery } from '@/lib/queries';

export const Route = createFileRoute('/admin/products/$productId/edit')({
  params: { parse: (p) => ({ productId: Number(p.productId) }) },
  component: EditProductPage,
});

function EditProductPage() {
  const { productId } = Route.useParams();
  const product = useQuery(productQuery(productId));

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold">Edit product</h2>
      {product.isPending ? (
        <Skeleton className="h-64 w-full max-w-2xl" />
      ) : product.isError || !product.data ? (
        <p className="text-destructive">Could not load this product.</p>
      ) : (
        <ProductForm initial={product.data} productId={productId} />
      )}
    </div>
  );
}
