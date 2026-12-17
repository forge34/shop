import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { dollarsToCents } from '@shop/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import {
  PaginationControls,
  ProductGrid,
  ProductGridSkeleton,
  SORT_OPTIONS,
} from '@/components/product-list';
import {
  productListSearchSchema,
  type ProductListSearch,
} from '@/lib/search-params';
import { categoriesQuery, productsQuery } from '@/lib/queries';

export const Route = createFileRoute('/category/$categoryId')({
  params: { parse: (p) => ({ categoryId: Number(p.categoryId) }) },
  validateSearch: productListSearchSchema,
  component: CategoryPage,
});

function CategoryPage() {
  const { categoryId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [minDollars, setMinDollars] = useState(
    search.minPrice !== undefined ? String(search.minPrice / 100) : '',
  );
  const [maxDollars, setMaxDollars] = useState(
    search.maxPrice !== undefined ? String(search.maxPrice / 100) : '',
  );

  const categories = useQuery(categoriesQuery());
  const category = categories.data?.find((c) => c.categoryId === categoryId);

  const products = useQuery(
    productsQuery({
      categoryId,
      page: search.page,
      sort: search.sort,
      minPrice: search.minPrice,
      maxPrice: search.maxPrice,
      pageSize: 12,
    }),
  );

  const updateSearch = (patch: Partial<ProductListSearch>) => {
    void navigate({
      to: '/category/$categoryId',
      params: { categoryId },
      search: { ...search, ...patch },
    });
  };

  const applyPrice = () => {
    const min = minDollars.trim() === '' ? undefined : dollarsToCents(Number(minDollars));
    const max = maxDollars.trim() === '' ? undefined : dollarsToCents(Number(maxDollars));
    updateSearch({
      page: 1,
      ...(min !== undefined && Number.isFinite(min) ? { minPrice: min } : {}),
      ...(max !== undefined && Number.isFinite(max) ? { maxPrice: max } : {}),
    });
  };

  const clearPrice = () => {
    setMinDollars('');
    setMaxDollars('');
    void navigate({
      to: '/category/$categoryId',
      params: { categoryId },
      search: { page: 1, sort: search.sort },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {category ? category.name : 'Category'}
        </h1>
        {category && (
          <p className="text-sm text-muted-foreground">
            {category.productCount} products
            {category.description ? ` · ${category.description}` : ''}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="min-price">Min price ($)</Label>
          <Input
            id="min-price"
            type="number"
            min={0}
            step="0.01"
            value={minDollars}
            onChange={(e) => setMinDollars(e.target.value)}
            className="w-32"
            placeholder="Any"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="max-price">Max price ($)</Label>
          <Input
            id="max-price"
            type="number"
            min={0}
            step="0.01"
            value={maxDollars}
            onChange={(e) => setMaxDollars(e.target.value)}
            className="w-32"
            placeholder="Any"
          />
        </div>
        <Button onClick={applyPrice}>Apply filter</Button>
        {(search.minPrice !== undefined || search.maxPrice !== undefined) && (
          <Button variant="outline" onClick={clearPrice}>
            Clear filter
          </Button>
        )}
        <div className="ml-auto space-y-1.5">
          <Label htmlFor="sort">Sort by</Label>
          <Select
            id="sort"
            value={search.sort}
            onChange={(e) =>
              updateSearch({ sort: e.target.value as ProductListSearch['sort'], page: 1 })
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
        <p className="text-destructive">Could not load products in this category.</p>
      ) : products.data.items.length === 0 ? (
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          No products in this category yet.
        </p>
      ) : (
        <>
          <ProductGrid products={products.data.items} />
          <PaginationControls
            meta={products.data.meta}
            onPage={(page) => updateSearch({ page })}
          />
        </>
      )}
    </div>
  );
}
