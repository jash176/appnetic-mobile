import apiClient from './apiClient';
import type { Order } from '../types';

export async function getOrders(): Promise<Order[]> {
  return apiClient.get<Order[]>('/api/orders');
}

export async function getOrderById(id: string): Promise<Order | null> {
  return apiClient.get<Order>(`/api/orders/${id}`);
}

export async function createOrder(orderData: {
  items: Array<{ productId: string; quantity: number; variantId?: string }>;
  shippingAddress: any;
  email?: string;
}): Promise<Order> {
  return apiClient.post<Order>('/api/orders', orderData);
}
