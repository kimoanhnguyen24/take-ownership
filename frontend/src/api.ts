import type { AdminOverview, MetaResponse, Order, OrderStatus, Product } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message =
      typeof body.detail === 'string'
        ? body.detail
        : Array.isArray(body.detail)
          ? body.detail.map((d: { msg?: string }) => d.msg).join(', ')
          : `Request failed (${res.status})`;
    throw new Error(message);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const api = {
  getMeta: () => request<MetaResponse>('/api/meta'),

  getProducts: (params?: { q?: string; category?: string; grade?: string; sort?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.category) qs.set('category', params.category);
    if (params?.grade) qs.set('grade', params.grade);
    if (params?.sort) qs.set('sort', params.sort);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<Product[]>(`/api/products${suffix}`);
  },

  getProduct: (id: string) => request<Product>(`/api/products/${id}`),

  createProduct: (payload: Omit<Product, 'id'>) =>
    request<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProduct: (id: string, payload: Omit<Product, 'id'>) =>
    request<Product>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteProduct: (id: string) =>
    request<void>(`/api/products/${id}`, { method: 'DELETE' }),

  createOrder: (payload: {
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    customer_address: string;
    items: { product_id: string; quantity: number }[];
  }) =>
    request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getOrders: (phone?: string) => {
    const suffix = phone?.trim() ? `?phone=${encodeURIComponent(phone.trim())}` : '';
    return request<Order[]>(`/api/orders${suffix}`);
  },

  updateOrderStatus: (orderId: number, status: OrderStatus) =>
    request<Order>(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getAdminOverview: () => request<AdminOverview>('/api/admin/overview'),
};
