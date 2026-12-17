import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/test/render-app.js';

describe('home page', () => {
  it('shows featured and latest products', async () => {
    renderApp('/');
    expect((await screen.findAllByText('Aurora Headphones')).length).toBeGreaterThan(0);
    expect(screen.getByText('Featured products')).toBeTruthy();
    expect(screen.getByText('Latest products')).toBeTruthy();
    expect(screen.getAllByText('Midnight Novel').length).toBeGreaterThan(0);
  });

  it('marks out-of-stock products and disables quick add for them', async () => {
    renderApp('/');
    await screen.findByText('Echo Speaker');
    expect(screen.queryByRole('button', { name: /Add Echo Speaker to cart/i })).not.toBeTruthy();
    expect(screen.getAllByText(/out of stock/i).length).toBeGreaterThan(0);
  });

  it('adds a product from its card and updates the header cart badge', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findAllByText('Aurora Headphones');
    await user.click(screen.getAllByRole('button', { name: /Add Aurora Headphones to cart/i })[0]);
    await waitFor(() =>
      expect(screen.getByTestId('cart-count').textContent).toBe('1'),
    );
  });
});
