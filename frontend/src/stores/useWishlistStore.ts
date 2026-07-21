import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "../services/queries";

interface WishlistState {
  items: Product[];
  toggleItem: (product: Product) => void;
  hasItem: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (product) => {
        const currentItems = get().items;
        const exists = currentItems.some((item) => item.id === product.id);

        if (exists) {
          set({
            items: currentItems.filter((item) => item.id !== product.id),
          });
        } else {
          set({
            items: [...currentItems, product],
          });
        }
      },
      hasItem: (productId) => {
        return get().items.some((item) => item.id === productId);
      },
    }),
    {
      name: "aura-wishlist-store",
    }
  )
);
