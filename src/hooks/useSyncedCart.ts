"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { saveCartToDbAction } from "@/actions/cart.actions";
import type { ICartItemDTO } from "@/types";

export function useSyncedCart() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s._hasHydrated);
  const addItemLocal = useCartStore((s) => s.addItem);
  const removeItemLocal = useCartStore((s) => s.removeItem);
  const increaseLocal = useCartStore((s) => s.increaseQuantity);
  const decreaseLocal = useCartStore((s) => s.decreaseQuantity);
  const clearLocal = useCartStore((s) => s.clearCart);
  const setItems = useCartStore((s) => s.setItems);

  const persistIfLoggedIn = useCallback(
    async (nextItems: ICartItemDTO[]) => {
      if (!isAuthenticated) return;
      const res = await saveCartToDbAction(
        nextItems.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        }))
      );
      if (res.success && res.data) {
        setItems(res.data.items);
      }
    },
    [isAuthenticated, setItems]
  );

  const addItem = useCallback(
    async (item: Omit<ICartItemDTO, "quantity"> & { quantity?: number }) => {
      addItemLocal(item);
      const updated = useCartStore.getState().items;
      await persistIfLoggedIn(updated);
    },
    [addItemLocal, persistIfLoggedIn]
  );

  const removeItem = useCallback(
    async (productId: string, variant: string) => {
      removeItemLocal(productId, variant);
      const updated = useCartStore.getState().items;
      await persistIfLoggedIn(updated);
    },
    [removeItemLocal, persistIfLoggedIn]
  );

  const increaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      increaseLocal(productId, variant);
      const updated = useCartStore.getState().items;
      await persistIfLoggedIn(updated);
    },
    [increaseLocal, persistIfLoggedIn]
  );

  const decreaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      decreaseLocal(productId, variant);
      const updated = useCartStore.getState().items;
      await persistIfLoggedIn(updated);
    },
    [decreaseLocal, persistIfLoggedIn]
  );

  const clearCart = useCallback(async () => {
    clearLocal();
    await persistIfLoggedIn([]);
  }, [clearLocal, persistIfLoggedIn]);

  const totalCount = hasHydrated
    ? items.reduce((sum, i) => sum + i.quantity, 0)
    : 0;

  return {
    items,
    hasHydrated,
    totalCount,
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    setItems,
  };
}
