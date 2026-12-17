import { createFileRoute } from '@tanstack/react-router';
import { ProductForm } from '@/components/product-form';

export const Route = createFileRoute('/admin/products/new')({
  component: NewProductPage,
});

function NewProductPage() {
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold">Create product</h2>
      <ProductForm />
    </div>
  );
}
