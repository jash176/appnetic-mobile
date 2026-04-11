import apiClient from './apiClient';
import { ProductSortField } from '../types';
import type { Product, ApiProduct, ApiProductsResponse, PaginatedResponse, Category } from '../types';

function mapApiProduct(p: ApiProduct): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description || p.short_description || '',
    price: p.price,
    compareAtPrice: p.compare_at_price ?? undefined,
    images: (p.images ?? []).map((img) => img.url),
    categoryId: p.category_id ?? '',
    categoryName: '',
    inStock: p.stock_quantity > 0 || p.allow_backorder,
    stockCount: p.stock_quantity,
    rating: p.rating_average,
    reviewCount: p.rating_count,
    tags: [],
    createdAt: p.created_at,
  };
}

export async function getProducts(params?: {
  page?: number;
  pageSize?: number;
  categoryId?: string;
  search?: string;
  sort?: ProductSortField;
}): Promise<PaginatedResponse<Product>> {
  const res = await apiClient.get<ApiProductsResponse>('/api/products', { params });
  return {
    data: res.products.map(mapApiProduct),
    page: res.pagination.page,
    pageSize: res.pagination.limit,
    total: res.pagination.total,
    hasMore: res.pagination.page < res.pagination.total_pages,
  };
}

export async function getProductById(id: string): Promise<Product | null> {
  const res = await apiClient.get<ApiProduct>(`/api/products/${id}`);
  return res ? mapApiProduct(res) : null;
}

export async function getCategories(): Promise<Category[]> {
  return apiClient.get<Category[]>('/api/categories');
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  const res = await apiClient.get<ApiProductsResponse>(`/api/categories/${slug}/products`);
  return res.products.map(mapApiProduct);
}
