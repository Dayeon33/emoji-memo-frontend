export const EP = {
  // Auth
  register: "/auth/register",
  login: "/auth/login",
  me: "/auth/me",

  // Products
  createProduct: "/products",
  listProducts: "/products",
  getProduct: (id) => `/products/${encodeURIComponent(id)}`,

  // Purchase
  purchase: (id) => `/products/${encodeURIComponent(id)}/purchase`,
};
