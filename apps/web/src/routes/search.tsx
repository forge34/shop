import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import {
  PaginationControls,
  ProductGrid,
  ProductGridSkeleton,
  SORT_OPTIONS,
} from '@/components/product-list';
import { searchPageSearchSchema, type SearchPageSearch } from '@/lib/search-params';
import { productsQuery } from '@/lib/queries';

export const Route = createFileRoute('/search')({
  validateSearch: searchPageSearchSchema,
  component: SearchPage,
});

function SearchPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const products = useQuery(
    productsQuery({
      q: search.q || undefined,
      page: search.page,
      sort: search.sort,
      minPrice: search.minPrice,
      maxPrice: search.maxPrice,
      pageSize: 12,
    }),
  );

  const update = (patch: Partial<SearchPageSearch>) => {
    void navigate({ to: '/search', search: { ...search, ...patch } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Search results</h1>
          <p className="text-sm text-muted-foreground">
            {search.q
              ? `${products.data?.meta.total ?? '…'} result(s) for “${search.q}”`
              : 'Type a product name in the search box.'}
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="search-sort">Sort by</Label>
          <Select
            id="search-sort"
            value={search.sort}
            onChange={(e) =>
              update({ sort: e.target.value as SearchPageSearch['sort'], page: 1 })
            }
            className="w-48"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {products.isPending ? (
        <ProductGridSkeleton />
      ) : products.isError ? (
        <p className="text-destructive">Could not run the search. Please try again.</p>
      ) : products.data.items.length === 0 ? (
        <div className="rounded-md border border-dashed p-8 text-center">
          <p className="font-medium">No results found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Nothing matches “{search.q}”. Try a different spelling or browse the
            categories above.
          </p>
        </div>
      ) : (
        <>
          <ProductGrid products={products.data.items} />
          <PaginationControls
            meta={products.data.meta}
            onPage={(page) => update({ page })}
          />
        </>
      )}
    </div>
  );
}
