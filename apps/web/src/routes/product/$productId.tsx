import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { formatPrice } from '@shop/shared';
import { ShoppingCart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductGrid } from '@/components/product-list';
import { QuantityStepper } from '@/components/quantity-stepper';
import { productQuery } from '@/lib/queries';
import { useAddToCart } from '@/lib/mutations';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/product/$productId')({
  params: { parse: (p) => ({ productId: Number(p.productId) }) },
  component: ProductPage,
});

function ProductPage() {
  const { productId } = Route.useParams();
  const product = useQuery(productQuery(productId));
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [enlarged, setEnlarged] = useState(false);

  if (product.isPending) {
    return (
      <div className="grid gap-8 md:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full" />
        <div className="space-y-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (product.isError) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center">
        <p className="font-medium">Product not found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          This product may have been removed from the catalog.
        </p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/">Back to products</Link>
        </Button>
      </div>
    );
  }

  const p = product.data;
  const activeImage = p.images[selectedImage] ?? p.images[0];
  const maxQty = Math.max(1, p.stockQuantity);

  return (
    <div className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setEnlarged((v) => !v)}
            aria-label={enlarged ? 'Collapse image' : 'Enlarge image'}
            className="block w-full overflow-hidden rounded-xl border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {activeImage ? (
              <img
                src={activeImage.imageUrl}
                alt={p.name}
                className={cn(
                  'w-full object-cover transition-all',
                  enlarged ? 'aspect-auto max-h-none' : 'aspect-[4/3]',
                )}
              />
            ) : (
              <span className="flex aspect-[4/3] items-center justify-center text-muted-foreground">
                No image available
              </span>
            )}
          </button>
          {p.images.length > 1 && (
            <div className="flex gap-2" role="group" aria-label="Product images">
              {p.images.map((img, i) => (
                <button
                  key={img.imageId}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  aria-pressed={i === selectedImage}
                  aria-label={`View image ${i + 1} of ${p.name}`}
                  className={cn(
                    'overflow-hidden rounded-md border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    i === selectedImage && 'ring-2 ring-primary',
                  )}
                >
                  <img
                    src={img.imageUrl}
                    alt=""
                    className="size-16 object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <Link
              to="/category/$categoryId"
              params={{ categoryId: p.categoryId }}
              className="text-sm text-primary hover:underline"
            >
              {p.categoryName}
            </Link>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">{p.name}</h1>
            <p className="mt-2 text-2xl font-semibold">{formatPrice(p.price)}</p>
          </div>

          <div className="flex items-center gap-2">
            {p.inStock ? (
              <Badge>In stock</Badge>
            ) : (
              <Badge variant="destructive">Out of stock</Badge>
            )}
            <span className="text-sm text-muted-foreground">
              {p.inStock ? `${p.stockQuantity} available` : 'Unavailable right now'}
            </span>
          </div>

          {p.description && (
            <p className="leading-relaxed text-muted-foreground">{p.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <QuantityStepper
              label="Quantity"
              value={quantity}
              max={maxQty}
              onChange={setQuantity}
              disabled={!p.inStock}
            />
            <Button
              size="lg"
              disabled={!p.inStock || addToCart.isPending}
              onClick={() =>
                addToCart.mutate({ productId: p.productId, quantity })
              }
            >
              <ShoppingCart aria-hidden /> Add to cart
            </Button>
          </div>
          {!p.inStock && (
            <p className="text-sm text-muted-foreground">
              This product is currently out of stock.
            </p>
          )}
        </div>
      </div>

      {p.relatedProducts.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-4 text-xl font-semibold">
            Related products
          </h2>
          <ProductGrid products={p.relatedProducts} />
        </section>
      )}
    </div>
  );
}
