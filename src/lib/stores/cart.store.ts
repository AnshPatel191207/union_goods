"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ICartItemDTO } from "@/types";

interface CartState {
  items: ICartItemDTO[];
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  addItem: (item: Omit<ICartItemDTO, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: ICartItemDTO[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),

      addItem: (incoming) =>
        set((state) => {
          const qtyToAdd = Math.max(1, incoming.quantity ?? 1);
          const maxStock = incoming.stock ?? 99;
          if (maxStock <= 0) return state;

          const existingIdx = state.items.findIndex(
            (i) =>
              i.productId === incoming.productId &&
              i.variant === incoming.variant
          );

          if (existingIdx > -1) {
            const updated = [...state.items];
            const current = updated[existingIdx];
            const nextQty = Math.min(current.quantity + qtyToAdd, maxStock);
            updated[existingIdx] = {
              ...current,
              price: incoming.price,
              stock: maxStock,
              quantity: Math.max(1, nextQty),
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                price: incoming.price,
                image: incoming.image,
                variant: incoming.variant,
                stock: maxStock,
                quantity: Math.min(qtyToAdd, maxStock),
              },
            ],
          };
        }),

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),

      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId === productId && i.variant === variant) {
              const maxStock = i.stock ?? 99;
              return { ...i, quantity: Math.min(i.quantity + 1, maxStock) };
            }
            return i;
          }),
        })),

      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId === productId && i.variant === variant) {
              return { ...i, quantity: Math.max(1, i.quantity - 1) };
            }
            return i;
          }),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),
    }),
    {
      name: "union-goods-cart-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({ items: state.items }),
    }
  )
);
