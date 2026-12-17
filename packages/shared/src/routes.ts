export const API_ROUTES = {
  categories: '/api/categories',
  products: '/api/products',
  productSuggestions: '/api/products/suggestions',
  productById: (productId: number) => `/api/products/${productId}`,
  cart: '/api/cart',
  cartItems: '/api/cart/items',
  cartItemById: (cartItemId: number) => `/api/cart/items/${cartItemId}`,
  adminLogin: '/api/admin/login',
  adminLogout: '/api/admin/logout',
  adminMe: '/api/admin/me',
  adminProducts: '/api/admin/products',
  adminProductById: (productId: number) => `/api/admin/products/${productId}`,
  adminCategories: '/api/admin/categories',
  adminCategoryById: (categoryId: number) =>
    `/api/admin/categories/${categoryId}`,
} as const;
