import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductGrid, ProductGridSkeleton } from '@/components/product-list';
import { categoriesQuery, productsQuery } from '@/lib/queries';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  const featured = useQuery(
    productsQuery({ featured: true, pageSize: 8, sort: 'newest' }),
  );
  const latest = useQuery(productsQuery({ pageSize: 8, sort: 'newest' }));
  const categories = useQuery(categoriesQuery());

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Everything you need, in one shop
        </h1>
        <p className="mt-2 max-w-xl text-primary-foreground/90">
          Browse the catalog by category or search for exactly what you want —
          then add it to your cart.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {categories.data?.slice(0, 4).map((c) => (
            <Button key={c.categoryId} variant="secondary" asChild>
              <Link to="/category/$categoryId" params={{ categoryId: c.categoryId }}>
                {c.name}
              </Link>
            </Button>
          ))}
        </div>
      </section>

      <section aria-labelledby="featured-heading">
        <h2 id="featured-heading" className="mb-4 text-xl font-semibold">
          Featured products
        </h2>
        {featured.isPending ? (
          <ProductGridSkeleton count={4} />
        ) : featured.isError ? (
          <p className="text-destructive">Could not load featured products.</p>
        ) : (
          <ProductGrid products={featured.data.items.slice(0, 4)} />
        )}
      </section>

      <section aria-labelledby="latest-heading">
        <h2 id="latest-heading" className="mb-4 text-xl font-semibold">
          Latest products
        </h2>
        {latest.isPending ? (
          <ProductGridSkeleton count={8} />
        ) : latest.isError ? (
          <p className="text-destructive">Could not load products.</p>
        ) : (
          <ProductGrid products={latest.data.items} />
        )}
      </section>

      {categories.isPending && <Skeleton className="h-24 w-full" />}
    </div>
  );
}
