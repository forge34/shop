import { Link } from '@tanstack/react-router';
import { formatPrice, type ProductSummaryDTO } from '@shop/shared';
import { ShoppingCart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAddToCart } from '@/lib/mutations';

export function ProductCard({ product }: { product: ProductSummaryDTO }) {
  const addToCart = useAddToCart();
  return (
    <Card className="group flex h-full flex-col overflow-hidden">
      <Link
        to="/product/$productId"
        params={{ productId: product.productId }}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={product.name}
      >
        <div className="aspect-[4/3] overflow-hidden bg-muted">
          {product.primaryImageUrl ? (
            <img
              src={product.primaryImageUrl}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
        </div>
      </Link>
      <CardContent className="flex flex-1 flex-col gap-1.5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to="/product/$productId"
            params={{ productId: product.productId }}
            className="font-medium leading-snug hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            {product.name}
          </Link>
          {product.isFeatured && <Badge>Featured</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">{product.categoryName}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-semibold">{formatPrice(product.price)}</span>
          {product.inStock ? (
            <Button
              size="sm"
              onClick={() =>
                addToCart.mutate({ productId: product.productId, quantity: 1 })
              }
              disabled={addToCart.isPending}
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingCart aria-hidden /> Add
            </Button>
          ) : (
            <Badge variant="destructive">Out of stock</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
