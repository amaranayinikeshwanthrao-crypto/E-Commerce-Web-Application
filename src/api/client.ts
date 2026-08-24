import { Product, Order, User, Coupon, AdminStats, OrderStatus } from '../types';

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP error! Status: ${res.status}`);
  }
  return data;
}

export const api = {
  // Auth
  async login(email: string): Promise<{ user: User; token: string; message: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return handleResponse(res);
  },

  async register(name: string, email: string, role: 'admin' | 'user' = 'user'): Promise<{ user: User; token: string; message: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, role })
    });
    return handleResponse(res);
  },

  async getDemoAccounts(): Promise<{ users: User[] }> {
    const res = await fetch('/api/auth/demo-accounts');
    return handleResponse(res);
  },

  // Products
  async getProducts(params?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    sort?: string;
  }): Promise<{ products: Product[]; total: number }> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'All') query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.minPrice !== undefined) query.append('minPrice', String(params.minPrice));
    if (params?.maxPrice !== undefined && params.maxPrice > 0) query.append('maxPrice', String(params.maxPrice));
    if (params?.inStockOnly) query.append('inStockOnly', 'true');
    if (params?.sort) query.append('sort', params.sort);

    const res = await fetch(`/api/products?${query.toString()}`);
    return handleResponse(res);
  },

  async getProductById(id: string): Promise<{ product: Product }> {
    const res = await fetch(`/api/products/${id}`);
    return handleResponse(res);
  },

  async createProduct(productData: Partial<Product>): Promise<{ product: Product; message: string }> {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    return handleResponse(res);
  },

  async updateProduct(id: string, productData: Partial<Product>): Promise<{ product: Product; message: string }> {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    return handleResponse(res);
  },

  async deleteProduct(id: string): Promise<{ message: string }> {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  async addReview(productId: string, review: { userId?: string; userName?: string; rating: number; comment: string }): Promise<{ product: Product; message: string }> {
    const res = await fetch(`/api/products/${productId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review)
    });
    return handleResponse(res);
  },

  // Categories
  async getCategories(): Promise<{ categories: { name: string; count: number }[] }> {
    const res = await fetch('/api/admin/categories');
    return handleResponse(res);
  },

  // Coupons
  async validateCoupon(code: string, subtotal: number): Promise<{ coupon: Coupon; discountAmount: number; message: string }> {
    const res = await fetch('/api/orders/validate-coupon', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    return handleResponse(res);
  },

  // Orders
  async getOrders(params?: { userId?: string; role?: string; status?: string; search?: string }): Promise<{ orders: Order[]; total: number }> {
    const query = new URLSearchParams();
    if (params?.userId) query.append('userId', params.userId);
    if (params?.role) query.append('role', params.role);
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);

    const res = await fetch(`/api/orders?${query.toString()}`);
    return handleResponse(res);
  },

  async getOrderById(id: string): Promise<{ order: Order }> {
    const res = await fetch(`/api/orders/${id}`);
    return handleResponse(res);
  },

  async placeOrder(orderData: any): Promise<{ order: Order; message: string }> {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    return handleResponse(res);
  },

  async updateOrderStatus(id: string, status: OrderStatus, trackingNumber?: string, carrier?: string, adminNotes?: string): Promise<{ order: Order; message: string }> {
    const res = await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, trackingNumber, carrier, adminNotes })
    });
    return handleResponse(res);
  },

  async cancelOrder(id: string, reason?: string): Promise<{ order: Order; message: string }> {
    const res = await fetch(`/api/orders/${id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
    return handleResponse(res);
  },

  // Admin
  async getAdminStats(): Promise<{ stats: AdminStats }> {
    const res = await fetch('/api/admin/analytics');
    return handleResponse(res);
  },

  async resetDemoData(): Promise<{ message: string }> {
    const res = await fetch('/api/admin/reset-demo', {
      method: 'POST'
    });
    return handleResponse(res);
  }
};
