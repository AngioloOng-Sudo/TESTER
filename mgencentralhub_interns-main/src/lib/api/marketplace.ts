// lib/api/marketplace.ts
const API_BASE = `${process.env.NEXT_PUBLIC_API_URL || "/api"}/marketplace`;

export interface ApiProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  monthlyPrice?: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  features: string[];
  image: string;
  popular: boolean;
  featured: boolean;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  monthlyPrice?: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  features: string[];
  image: string;
  popular: boolean;
  featured: boolean;
  inStock: boolean;
}

export const marketplaceAPI = {
  // Transform API response to frontend format
  transformProduct(apiProduct: ApiProduct): Product {
    return {
      id: apiProduct.id,
      name: apiProduct.name,
      description: apiProduct.description,
      category: apiProduct.category,
      price: apiProduct.price,
      monthlyPrice: apiProduct.monthlyPrice,
      rating: apiProduct.rating,
      reviewCount: apiProduct.reviewCount,
      tags: apiProduct.tags,
      features: apiProduct.features,
      image: apiProduct.image,
      popular: apiProduct.popular,
      featured: apiProduct.featured,
      inStock: apiProduct.inStock,
    };
  },

  // Get featured products
  async getFeaturedProducts(): Promise<Product[]> {
    const response = await fetch(`${API_BASE}/products/featured/`);
    if (!response.ok) throw new Error('Failed to fetch featured products');
    const apiProducts: ApiProduct[] = await response.json();
    return apiProducts.map(this.transformProduct);
  },

  // Get popular products
  async getPopularProducts(): Promise<Product[]> {
    const response = await fetch(`${API_BASE}/products/popular/`);
    if (!response.ok) throw new Error('Failed to fetch popular products');
    const apiProducts: ApiProduct[] = await response.json();
    return apiProducts.map(this.transformProduct);
  },

  // Get all products with filters
  async getProducts(filters?: {
    category?: string;
    featured?: boolean;
    popular?: boolean;
    inStock?: boolean;
    sortBy?: string;
  }): Promise<Product[]> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.featured) params.append('featured', 'true');
    if (filters?.popular) params.append('popular', 'true');
    if (filters?.inStock) params.append('in_stock', 'true');
    if (filters?.sortBy) params.append('sort_by', filters.sortBy);
    
    const response = await fetch(`${API_BASE}/products/?${params}`);
    if (!response.ok) throw new Error('Failed to fetch products');
    const data = await response.json();
    const apiProducts: ApiProduct[] = data.products || data;
    return apiProducts.map(this.transformProduct);
  },

  // Get product by ID
  async getProduct(id: string): Promise<Product> {
    const response = await fetch(`${API_BASE}/products/${id}/`);
    if (!response.ok) throw new Error('Failed to fetch product');
    const apiProduct: ApiProduct = await response.json();
    return this.transformProduct(apiProduct);
  },

  // Add to cart
  async addToCart(productId: string, quantity: number = 1): Promise<any> {
    const token = localStorage.getItem('accessToken');
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(`${API_BASE}/cart/add/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ product_id: productId, quantity })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add to cart');
    }

    return response.json();
  }
};