import { create } from 'zustand';
import type { CartItem } from '../types';

interface CartState {
  items: CartItem[];
  isLoading: boolean;

  // Actions
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
  setLoading: (loading: boolean) => void;

  // Computed
  getSubtotal: () => number;
  getItemCount: () => number;
  getTax: (taxRate: number) => number;
  getShipping: (freeThreshold: number) => number;
  getTotal: (taxRate: number, freeThreshold: number) => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,

  addItem: (item) => {
    const { items } = get();
    const existing = items.find(
      (i) => i.productId === item.productId && i.variantId === item.variantId
    );

    if (existing) {
      set({
        items: items.map((i) =>
          i.id === existing.id
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        ),
      });
    } else {
      const newItem: CartItem = {
        ...item,
        id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      set({ items: [...items, newItem] });
    }
  },

  removeItem: (itemId) => {
    set({ items: get().items.filter((i) => i.id !== itemId) });
  },

  updateQuantity: (itemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(itemId);
      return;
    }
    set({
      items: get().items.map((i) =>
        i.id === itemId ? { ...i, quantity } : i
      ),
    });
  },

  clearCart: () => set({ items: [] }),

  setItems: (items) => set({ items }),

  setLoading: (loading) => set({ isLoading: loading }),

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },

  getTax: (taxRate: number) => {
    return get().getSubtotal() * taxRate;
  },

  getShipping: (freeThreshold: number) => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal >= freeThreshold ? 0 : 9.99;
  },

  getTotal: (taxRate: number, freeThreshold: number) => {
    const subtotal = get().getSubtotal();
    const tax = get().getTax(taxRate);
    const shipping = get().getShipping(freeThreshold);
    return subtotal + tax + shipping;
  },
}));
