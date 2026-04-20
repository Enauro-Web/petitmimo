import { create } from "zustand";

export type CartItem = {
  id: string;
  quantity: number;
  personalizationData: Record<string, unknown> | null;
  variantId: string;
  variantName: string;
  color: string | null;
  size: string | null;
  stock: number;
  price: number;
  productId: string;
  productName: string;
  productSlug: string;
  productImage: { url: string; alt: string | null } | null;
  categorySlug: string;
};

type CartState = {
  isOpen: boolean;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  count: number;
  loading: boolean;
  openCart: () => void;
  closeCart: () => void;
  setCartData: (data: Pick<CartState, "items" | "subtotal" | "shipping" | "total" | "count">) => void;
  setLoading: (v: boolean) => void;
};

export const useCartStore = create<CartState>((set) => ({
  isOpen: false,
  items: [],
  subtotal: 0,
  shipping: 0,
  total: 0,
  count: 0,
  loading: false,
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  setCartData: (data) => set(data),
  setLoading: (v) => set({ loading: v }),
}));
