import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/test/render-app.js';

describe('search', () => {
  it('shows autocomplete suggestions as the user types', async () => {
    const user = userEvent.setup();
    renderApp('/');
    const box = await screen.findByPlaceholderText(/search products/i);
    await user.type(box, 'head');
    expect(await screen.findByRole('option', { name: /Aurora Headphones/i })).toBeTruthy();
  });

  it('shows a no-results message for unmatched searches', async () => {
    renderApp('/search?q=zzzz');
    expect(await screen.findByText(/no results found/i)).toBeTruthy();
    expect(screen.getByText(/nothing matches/i)).toBeTruthy();
  });

  it('submitting the header search navigates to search results', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/');
    const box = await screen.findByPlaceholderText(/search products/i);
    await user.type(box, 'novel{Enter}');
    await waitFor(() => expect(router.state.location.pathname).toBe('/search'));
    expect(await screen.findByText('Midnight Novel')).toBeTruthy();
  });
});
