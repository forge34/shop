import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { formatPrice } from '@shop/shared';
import { ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { QuantityStepper } from '@/components/quantity-stepper';
import { cartQuery } from '@/lib/queries';
import { useRemoveCartItem, useUpdateCartItem } from '@/lib/mutations';

export const Route = createFileRoute('/cart')({
  component: CartPage,
});

function CartPage() {
  const cart = useQuery(cartQuery());
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (cart.isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (cart.isError) {
    return <p className="text-destructive">Could not load your cart. Please try again.</p>;
  }

  const data = cart.data;

  if (data.items.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-md border border-dashed p-8 text-center">
        <ShoppingCart className="mx-auto size-10 text-muted-foreground" aria-hidden />
        <h1 className="mt-3 text-xl font-semibold">Your cart is empty</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse the catalog and add products to your cart.
        </p>
        <Button className="mt-4" asChild>
          <Link to="/">
            Continue shopping <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Your cart</h1>

      <ul className="space-y-3">
        {data.items.map((item) => (
          <li key={item.cartItemId}>
            <Card>
              <CardContent className="flex flex-wrap items-center gap-4 pt-6">
                <Link
                  to="/product/$productId"
                  params={{ productId: item.productId }}
                  className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={item.name}
                >
                  {item.primaryImageUrl ? (
                    <img
                      src={item.primaryImageUrl}
                      alt={item.name}
                      className="size-20 rounded-md object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="flex size-20 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                      No image
                    </span>
                  )}
                </Link>
                <div className="min-w-40 flex-1">
                  <Link
                    to="/product/$productId"
                    params={{ productId: item.productId }}
                    className="font-medium hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(item.unitPrice)} each
                  </p>
                </div>
                <QuantityStepper
                  label={`Quantity for ${item.name}`}
                  value={item.quantity}
                  max={item.availableStock}
                  disabled={updateItem.isPending}
                  onChange={(quantity) =>
                    updateItem.mutate({ cartItemId: item.cartItemId, quantity })
                  }
                />
                <div className="w-24 text-right font-semibold">
                  {formatPrice(item.lineTotal)}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${item.name} from cart`}
                  disabled={removeItem.isPending}
                  onClick={() => removeItem.mutate(item.cartItemId)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5">
        <p className="text-sm text-muted-foreground">
          {data.itemCount} item{data.itemCount === 1 ? '' : 's'} in cart
        </p>
        <p className="text-lg">
          Cart total:{' '}
          <span className="font-bold" data-testid="cart-total">
            {formatPrice(data.total)}
          </span>
        </p>
        <Button variant="outline" asChild>
          <Link to="/">Continue shopping</Link>
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Checkout and payment are not part of this version — your cart is preserved
        for this session.
      </p>
    </div>
  );
}
