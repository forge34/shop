import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { formatPrice, type CategoryDTO } from '@shop/shared';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useCreateCategory,
  useDeleteCategory,
  useDeleteProduct,
  useUpdateCategory,
} from '@/lib/mutations';
import { adminCategoriesQuery, adminProductsQuery } from '@/lib/queries';

export const Route = createFileRoute('/admin/')({
  component: DashboardPage,
});

function ConfirmButton({
  label,
  confirmLabel = 'Confirm',
  onConfirm,
  disabled,
}: {
  label: string;
  confirmLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => setConfirming(true)}
      >
        <Trash2 aria-hidden /> {label}
      </Button>
    );
  }
  return (
    <span className="flex items-center gap-1">
      <Button
        variant="destructive"
        size="sm"
        disabled={disabled}
        onClick={onConfirm}
      >
        {confirmLabel}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
    </span>
  );
}

function CategoryRow({ category }: { category: CategoryDTO }) {
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description ?? '');

  if (!editing) {
    return (
      <li className="flex flex-wrap items-center gap-3 rounded-md border px-3 py-2">
        <span className="font-medium">{category.name}</span>
        <span className="text-sm text-muted-foreground">
          {category.productCount} products
        </span>
        <span className="ml-auto flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setName(category.name);
              setDescription(category.description ?? '');
              setEditing(true);
            }}
          >
            <Pencil aria-hidden /> Edit
          </Button>
          <ConfirmButton
            label="Delete"
            confirmLabel="Confirm delete"
            disabled={deleteCategory.isPending}
            onConfirm={() => deleteCategory.mutate(category.categoryId)}
          />
        </span>
      </li>
    );
  }

  return (
    <li className="space-y-2 rounded-md border px-3 py-2">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`cat-name-${category.categoryId}`}>Name</Label>
          <Input
            id={`cat-name-${category.categoryId}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`cat-desc-${category.categoryId}`}>Description</Label>
          <Input
            id={`cat-desc-${category.categoryId}`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>
      <div className="flex gap-1">
        <Button
          size="sm"
          disabled={updateCategory.isPending}
          onClick={async () => {
            await updateCategory.mutateAsync({
              categoryId: category.categoryId,
              body: { name, description: description.trim() ? description : null },
            });
            setEditing(false);
          }}
        >
          Save
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </div>
    </li>
  );
}

function DashboardPage() {
  const [page, setPage] = useState(1);
  const products = useQuery(adminProductsQuery(page, 10));
  const categories = useQuery(adminCategoriesQuery());
  const deleteProduct = useDeleteProduct();
  const createCategory = useCreateCategory();
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');

  return (
    <div className="space-y-8">
      <section aria-labelledby="products-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="products-heading" className="text-lg font-semibold">
            Products
          </h2>
          <Button asChild>
            <Link to="/admin/products/new">
              <Plus aria-hidden /> New product
            </Link>
          </Button>
        </div>
        {products.isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : products.isError ? (
          <p className="text-destructive">Could not load products.</p>
        ) : (
          <>
            <ul className="space-y-2">
              {products.data.items.map((p) => (
                <li
                  key={p.productId}
                  className="flex flex-wrap items-center gap-3 rounded-md border px-3 py-2"
                >
                  {p.primaryImageUrl && (
                    <img
                      src={p.primaryImageUrl}
                      alt=""
                      className="size-10 rounded object-cover"
                      loading="lazy"
                    />
                  )}
                  <span className="min-w-48 flex-1">
                    <span className="block font-medium">{p.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {p.categoryName} · {formatPrice(p.price)} · stock {p.stockQuantity}
                    </span>
                  </span>
                  {p.isFeatured && <Badge>Featured</Badge>}
                  {!p.inStock && <Badge variant="destructive">Out of stock</Badge>}
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      to="/admin/products/$productId/edit"
                      params={{ productId: p.productId }}
                    >
                      <Pencil aria-hidden /> Edit
                    </Link>
                  </Button>
                  <ConfirmButton
                    label="Delete"
                    confirmLabel="Confirm delete"
                    disabled={deleteProduct.isPending}
                    onConfirm={() => deleteProduct.mutate(p.productId)}
                  />
                </li>
              ))}
            </ul>
            {products.data.meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Prev
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {products.data.meta.page} of {products.data.meta.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= products.data.meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="mb-3 text-lg font-semibold">
          Categories
        </h2>
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div>
            {categories.isPending ? (
              <Skeleton className="h-32 w-full" />
            ) : categories.isError ? (
              <p className="text-destructive">Could not load categories.</p>
            ) : (
              <ul className="space-y-2">
                {categories.data.map((c) => (
                  <CategoryRow key={c.categoryId} category={c} />
                ))}
              </ul>
            )}
          </div>
          <Card>
            <CardHeader>
              <CardTitle>New category</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  createCategory.mutate({
                    name: newName,
                    description: newDescription.trim() ? newDescription : null,
                  });
                  setNewName('');
                  setNewDescription('');
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="new-category-name">Name</Label>
                  <Input
                    id="new-category-name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-category-desc">Description</Label>
                  <Input
                    id="new-category-desc"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={createCategory.isPending}>
                  <Plus aria-hidden /> Add category
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
