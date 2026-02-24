// types/orders.ts
export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "paid" | "pending" | "failed";

export interface OrderItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  image: string;
  category: string;
}

export interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  total_amount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  items: OrderItem[];
  shipping_address?: ShippingAddress;
  tracking_number?: string;
  estimated_delivery?: string;
  delivered_date?: string;
  payment_method?: string;
}

export interface ShippingAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  phone: string;
  email: string;
}