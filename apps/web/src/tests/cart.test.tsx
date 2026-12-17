import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { seedCartItem }
from '@/test/handlers.js';
import { renderApp } from '@/test/render-app.js';

describe('cart page', () => {
  it('shows an empty state with a link back to products', async () => {
    renderApp('/cart');
    expect(await screen.findByText(/your cart is empty/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /continue shopping/i })).toBeTruthy();
  });

  it('updates quantity and recalculates totals, then removes the item', async () => {
    const user = userEvent.setup();
    seedCartItem(1, 1);
    renderApp('/cart');

    expect(await screen.findByText('Aurora Headphones')).toBeTruthy();
    expect(screen.getByTestId('cart-total').textContent).toContain('$199.99');

    await user.click(screen.getByRole('button', { name: /increase quantity/i }));
    await waitFor(() =>
      expect(screen.getByTestId('cart-total').textContent).toContain('$399.98'),
    );

    await user.click(screen.getByRole('button', { name: /remove Aurora Headphones from cart/i }));
    await waitFor(() =>
      expect(screen.getByText(/your cart is empty/i)).toBeTruthy(),
    );
  });
});
