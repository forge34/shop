import { useQuery } from '@tanstack/react-query';
import { Outlet, createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminMeQuery } from '@/lib/queries';
import { useLogout } from '@/lib/mutations';

export const Route = createFileRoute('/admin')({
  beforeLoad: async ({ context, location }) => {
    if (location.pathname.startsWith('/admin/login')) return;
    try {
      await context.queryClient.ensureQueryData(adminMeQuery());
    } catch {
      throw redirect({ to: '/admin/login' });
    }
  },
  component: AdminLayout,
});

function AdminLayout() {
  const me = useQuery(adminMeQuery());
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin</h1>
          <p className="text-sm text-muted-foreground">
            {me.data ? `Signed in as ${me.data.username}` : 'Catalog management'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/admin">Dashboard</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/admin/products/new">New product</Link>
          </Button>
          <Button
            variant="ghost"
            onClick={async () => {
              await logout.mutateAsync().catch(() => undefined);
              void navigate({ to: '/admin/login' });
            }}
          >
            <LogOut aria-hidden /> Log out
          </Button>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
