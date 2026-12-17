import { Link } from '@tanstack/react-router';

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>Shop — a simple storefront. Browse, search, and fill your cart.</p>
        <nav aria-label="Footer" className="flex gap-4">
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
          <Link to="/cart" className="hover:text-foreground">
            Cart
          </Link>
          <Link to="/admin" className="hover:text-foreground">
            Admin
          </Link>
        </nav>
      </div>
    </footer>
  );
}
