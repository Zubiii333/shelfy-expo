export type UserRole = 'user' | 'seller';

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  barcode?: string;
}

export interface Shop {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  ownerId: string;
}

export interface Order {
  id: string;
  userId: string;
  shopId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface InventoryItem {
  id: string;
  shopId: string;
  productId: string;
  stock: number;
  price: number;
}
