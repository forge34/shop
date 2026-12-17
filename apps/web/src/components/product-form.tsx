import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import {
  CreateProductBodySchema,
  dollarsToCents,
  type CreateProductBody,
  type ProductDetailDTO,
} from '@shop/shared';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { categoriesQuery } from '@/lib/queries';
import { useCreateProduct, useUpdateProduct } from '@/lib/mutations';

interface ProductFormValues {
  name: string;
  description: string;
  priceDollars: string;
  stockQuantity: string;
  categoryId: number;
  isFeatured: boolean;
  images: string[];
}

export function ProductForm({
  initial,
  productId,
}: {
  initial?: ProductDetailDTO;
  productId?: number;
}) {
  const navigate = useNavigate();
  const categories = useQuery(categoriesQuery());
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const [errors, setErrors] = useState<string[]>([]);

  const form = useForm({
    defaultValues: {
      name: initial?.name ?? '',
      description: initial?.description ?? '',
      priceDollars: initial ? String(initial.price / 100) : '',
      stockQuantity: initial ? String(initial.stockQuantity) : '0',
      categoryId: initial?.categoryId ?? 0,
      isFeatured: initial?.isFeatured ?? false,
      images: initial?.images.map((i) => i.imageUrl) ?? [''],
    } satisfies ProductFormValues as ProductFormValues,
    onSubmit: async ({ value }) => {
      const payload: CreateProductBody = {
        name: value.name,
        description: value.description.trim() ? value.description : null,
        price: dollarsToCents(Number(value.priceDollars)),
        stockQuantity: Number(value.stockQuantity),
        isFeatured: value.isFeatured,
        categoryId: Number(value.categoryId),
        images: value.images.map((s) => s.trim()).filter(Boolean),
      };
      const parsed = productId
        ? CreateProductBodySchema.partial().safeParse(payload)
        : CreateProductBodySchema.safeParse(payload);
      if (!parsed.success) {
        setErrors(parsed.error.issues.map((i) => i.message));
        return;
      }
      setErrors([]);
      if (productId) {
        await updateProduct.mutateAsync({ productId, body: payload });
      } else {
        await createProduct.mutateAsync(payload);
      }
      void navigate({ to: '/admin' });
    },
  });

  const pending = createProduct.isPending || updateProduct.isPending;

  return (
    <form
      className="max-w-2xl space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="name">
        {(field) => (
          <div className="space-y-1.5">
            <Label htmlFor="p-name">Name</Label>
            <Input
              id="p-name"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </div>
        )}
      </form.Field>

      <form.Field name="description">
        {(field) => (
          <div className="space-y-1.5">
            <Label htmlFor="p-description">Description</Label>
            <Textarea
              id="p-description"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </div>
        )}
      </form.Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <form.Field name="priceDollars">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor="p-price">Price ($)</Label>
              <Input
                id="p-price"
                type="number"
                min="0"
                step="0.01"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>
        <form.Field name="stockQuantity">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor="p-stock">Stock quantity</Label>
              <Input
                id="p-stock"
                type="number"
                min="0"
                step="1"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>
        <form.Field name="categoryId">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor="p-category">Category</Label>
              <Select
                id="p-category"
                value={field.state.value}
                onChange={(e) => field.handleChange(Number(e.target.value))}
              >
                <option value={0} disabled>
                  Select a category
                </option>
                {categories.data?.map((c) => (
                  <option key={c.categoryId} value={c.categoryId}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </form.Field>
      </div>

      <form.Field name="isFeatured">
        {(field) => (
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={field.state.value}
              onChange={(e) => field.handleChange(e.target.checked)}
            />
            Featured product
          </label>
        )}
      </form.Field>

      <form.Field name="images">
        {(field) => (
          <div className="space-y-2">
            <Label>Image URLs (first is primary)</Label>
            {field.state.value.map((url, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  aria-label={`Image ${index + 1} URL`}
                  value={url}
                  onChange={(e) => {
                    const next = [...field.state.value];
                    next[index] = e.target.value;
                    field.handleChange(next);
                  }}
                  placeholder="/images/products/example.svg or https://…"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Remove image ${index + 1}`}
                  disabled={field.state.value.length <= 1}
                  onClick={() =>
                    field.handleChange(field.state.value.filter((_, i) => i !== index))
                  }
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={field.state.value.length >= 6}
              onClick={() => field.handleChange([...field.state.value, ''])}
            >
              <Plus aria-hidden /> Add image
            </Button>
          </div>
        )}
      </form.Field>

      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 text-sm text-destructive">
          {errors.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : productId ? 'Save changes' : 'Create product'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => void navigate({ to: '/admin' })}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
