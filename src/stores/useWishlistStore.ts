import { create } from 'zustand';
import type { Product } from '../types';

interface WishlistState {
  items: Product[];
  isLoading: boolean;

  // Actions
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  toggleItem: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  setItems: (items: Product[]) => void;
  setLoading: (loading: boolean) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  isLoading: false,

  addItem: (product) => {
    const { items } = get();
    if (!items.find((i) => i.id === product.id)) {
      set({ items: [...items, product] });
    }
  },

  removeItem: (productId) => {
    set({ items: get().items.filter((i) => i.id !== productId) });
  },

  toggleItem: (product) => {
    const { items } = get();
    if (items.find((i) => i.id === product.id)) {
      set({ items: items.filter((i) => i.id !== product.id) });
    } else {
      set({ items: [...items, product] });
    }
  },

  isInWishlist: (productId) => {
    return get().items.some((i) => i.id === productId);
  },

  setItems: (items) => set({ items }),

  setLoading: (loading) => set({ isLoading: loading }),

  clearWishlist: () => set({ items: [] }),
}));
