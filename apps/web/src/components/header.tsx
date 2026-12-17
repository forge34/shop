import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { Menu, Moon, ShoppingCart, Store, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cartQuery, categoriesQuery, suggestionsQuery } from '@/lib/queries';

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  );
}

function SearchBox({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const [raw, setRaw] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(raw.trim()), 250);
    return () => clearTimeout(t);
  }, [raw]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const { data: suggestions } = useQuery({
    ...suggestionsQuery(debounced),
    enabled: debounced.length > 0,
  });

  const goSearch = (q: string) => {
    setOpen(false);
    onNavigate?.();
    void navigate({ to: '/search', search: { q, page: 1, sort: 'newest' } });
  };

  return (
    <div ref={boxRef} className="relative w-full max-w-md" role="search">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goSearch(raw.trim());
        }}
      >
        <label className="sr-only" htmlFor="site-search">
          Search products
        </label>
        <Input
          id="site-search"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggestions"
          autoComplete="off"
          placeholder="Search products…"
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
        />
      </form>
      {open && debounced.length > 0 && suggestions && suggestions.length > 0 && (
        <ul
          id="search-suggestions"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute z-50 mt-1 max-h-80 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md"
        >
          {suggestions.map((s) => (
            <li key={s.productId}>
              <button
                type="button"
                role="option"
                aria-selected="false"
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => {
                  void navigate({ to: '/product/$productId', params: { productId: s.productId } });
                  setOpen(false);
                  onNavigate?.();
                }}
              >
                {s.primaryImageUrl && (
                  <img
                    src={s.primaryImageUrl}
                    alt=""
                    className="size-8 rounded object-cover"
                    loading="lazy"
                  />
                )}
                <span>{s.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Header() {
  const { data: categories } = useQuery(categoriesQuery());
  const { data: cart } = useQuery(cartQuery());
  const [mobileOpen, setMobileOpen] = useState(false);
  const itemCount = cart?.itemCount ?? 0;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <Menu aria-hidden />
        </Button>
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1"
        >
          <Store className="size-6 text-primary" aria-hidden />
          Shop
        </Link>
        <div className="order-3 w-full min-w-0 sm:order-none sm:w-auto sm:flex-1 sm:px-2">
          <div className="mx-auto w-full max-w-md">
            <SearchBox onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <Button variant="ghost" size="icon" asChild className="relative">
            <Link to="/cart" aria-label={`Cart, ${itemCount} items`}>
              <ShoppingCart aria-hidden />
              {itemCount > 0 && (
                <span
                  data-testid="cart-count"
                  className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground"
                >
                  {itemCount}
                </span>
              )}
            </Link>
          </Button>
        </div>
      </div>
      <nav aria-label="Categories" className="hidden border-t md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-1 px-4 py-1.5">
          <Link
            to="/"
            className="rounded-md px-2.5 py-1 text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            activeProps={{ className: 'bg-accent font-semibold' }}
          >
            Home
          </Link>
          {categories?.map((c) => (
            <Link
              key={c.categoryId}
              to="/category/$categoryId"
              params={{ categoryId: c.categoryId }}
              className="rounded-md px-2.5 py-1 text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              activeProps={{ className: 'bg-accent font-semibold' }}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </nav>
      {mobileOpen && (
        <nav aria-label="Mobile categories" className="border-t px-4 py-2 md:hidden">
          <ul className="space-y-1">
            <li>
              <Link
                to="/"
                className="block rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                Home
              </Link>
            </li>
            {categories?.map((c) => (
              <li key={c.categoryId}>
                <Link
                  to="/category/$categoryId"
                  params={{ categoryId: c.categoryId }}
                  className="block rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                  onClick={() => setMobileOpen(false)}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

