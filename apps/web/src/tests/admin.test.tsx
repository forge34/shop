import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/test/render-app.js';

describe('admin area', () => {
  it('redirects unauthenticated visitors from /admin to the login page', async () => {
    renderApp('/admin');
    expect(await screen.findByText(/admin login/i)).toBeTruthy();
  });

  it('shows an error for a wrong password', async () => {
    const user = userEvent.setup();
    renderApp('/admin/login');
    await user.type(await screen.findByLabelText(/username/i), 'admin');
    await user.type(screen.getByLabelText(/password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/invalid username or password/i);
  });

  it('logs in and shows the dashboard with products and categories', async () => {
    const user = userEvent.setup();
    renderApp('/admin/login');
    await user.type(await screen.findByLabelText(/username/i), 'admin');
    await user.type(screen.getByLabelText(/password/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText(/signed in as admin/i)).toBeTruthy();
    expect(await screen.findByText('Aurora Headphones')).toBeTruthy();
    expect(screen.getAllByText('Electronics').length).toBeGreaterThan(0);
  });

  it('shows validation errors when creating a product with invalid data', async () => {
    const user = userEvent.setup();
    renderApp('/admin/login');
    await user.type(await screen.findByLabelText(/username/i), 'admin');
    await user.type(screen.getByLabelText(/password/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    await screen.findByText(/signed in as admin/i);

    await user.click(screen.getAllByRole('link', { name: /new product/i })[0]);
    await screen.findByRole('heading', { name: /create product/i });
    await user.click(screen.getByRole('button', { name: /create product/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  });
});
