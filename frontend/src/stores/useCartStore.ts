import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "../services/queries";

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  addItem: (product: Product, quantity: number, size: string, color: string) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  applyCoupon: (code: string | null) => void;
  clearCart: () => void;
  getTotals: () => {
    subtotal: number;
    shipping: number;
    discount: number;
    total: number;
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,

      addItem: (product, quantity, size, color) => {
        const currentItems = get().items;
        const existingItemIndex = currentItems.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.size === size &&
            item.color === color
        );

        if (existingItemIndex > -1) {
          const updatedItems = [...currentItems];
          updatedItems[existingItemIndex].quantity += quantity;
          set({ items: updatedItems });
        } else {
          set({ items: [...currentItems, { product, quantity, size, color }] });
        }
      },

      removeItem: (productId, size, color) => {
        set({
          items: get().items.filter(
            (item) =>
              !(
                item.product.id === productId &&
                item.size === size &&
                item.color === color
              )
          ),
        });
      },

      updateQuantity: (productId, size, color, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, size, color);
          return;
        }

        set({
          items: get().items.map((item) =>
            item.product.id === productId &&
            item.size === size &&
            item.color === color
              ? { ...item, quantity }
              : item
          ),
        });
      },

      applyCoupon: (code) => {
        set({ couponCode: code ? code.toUpperCase() : null });
      },

      clearCart: () => {
        set({ items: [], couponCode: null });
      },

      getTotals: () => {
        const items = get().items;
        const couponCode = get().couponCode;

        const subtotal = items.reduce((acc, item) => {
          const price = item.product.promotionalPrice ?? item.product.price;
          return acc + price * item.quantity;
        }, 0);

        // Frete grátis para compras a partir de R$ 1.000,00, caso contrário R$ 30,00
        const shipping = subtotal >= 1000 || subtotal === 0 ? 0 : 30;

        // Descontos
        let discount = 0;
        if (couponCode === "AURA10") {
          discount = Math.round(subtotal * 0.10 * 100) / 100; // 10%
        } else if (couponCode === "BEMVINDA") {
          discount = subtotal > 0 ? Math.min(subtotal, 100) : 0; // R$ 100,00
        }

        const total = Math.max(0, subtotal + shipping - discount);

        return {
          subtotal,
          shipping,
          discount,
          total,
        };
      },
    }),
    {
      name: "aura-cart-store",
    }
  )
);
