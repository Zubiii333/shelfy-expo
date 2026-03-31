import { create } from 'zustand';
import { apiClient } from '@/lib/apiClient';

export interface CartItem {
  id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  barcode?: string;
  discount: number;
}

interface CartState {
  items: CartItem[];
  total: number;
  addItemByBarcode: (barcode: string) => Promise<{ error?: string }>;
  addItemDirect: (item: Omit<CartItem, 'quantity' | 'discount'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

function calcTotal(items: CartItem[]) {
  return items.reduce((sum, i) => sum + i.price * i.quantity - i.discount, 0);
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,

  addItemByBarcode: async (barcode) => {
    try {
      const product = await apiClient.get<{
        product_id: string; name: string; price: number; barcode: string; stock: number;
      }>(`/seller/inventory/barcode/${encodeURIComponent(barcode)}`);

      const { items } = get();
      const existing = items.find((i) => i.product_id === product.product_id);

      let updated: CartItem[];
      if (existing) {
        updated = items.map((i) =>
          i.product_id === product.product_id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        updated = [...items, {
          id: product.product_id,
          product_id: product.product_id,
          name: product.name,
          price: product.price,
          quantity: 1,
          barcode: product.barcode,
          discount: 0,
        }];
      }
      set({ items: updated, total: calcTotal(updated) });
      return {};
    } catch (err: any) {
      return { error: err.message || 'Product not found' };
    }
  },

  addItemDirect: (item) => {
    const { items } = get();
    const existing = items.find((i) => i.product_id === item.product_id);
    let updated: CartItem[];
    if (existing) {
      updated = items.map((i) =>
        i.product_id === item.product_id ? { ...i, quantity: i.quantity + 1 } : i
      );
    } else {
      updated = [...items, { ...item, quantity: 1, discount: 0 }];
    }
    set({ items: updated, total: calcTotal(updated) });
  },

  removeItem: (id) => {
    const updated = get().items.filter((i) => i.id !== id);
    set({ items: updated, total: calcTotal(updated) });
  },

  updateQuantity: (id, quantity) => {
    if (quantity <= 0) { get().removeItem(id); return; }
    const updated = get().items.map((i) => i.id === id ? { ...i, quantity } : i);
    set({ items: updated, total: calcTotal(updated) });
  },

  clearCart: () => set({ items: [], total: 0 }),
}));
