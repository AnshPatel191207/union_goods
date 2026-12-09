"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartOnLoginAction } from "@/actions/cart.actions";

function CartSyncManager() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s._hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;

    const userId = session?.user?.id;
    if (status === "authenticated" && userId) {
      if (syncedUserRef.current === userId) return;
      syncedUserRef.current = userId;

      const localItems = useCartStore.getState().items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }));

      syncCartOnLoginAction(localItems).then((res) => {
        if (res.success && res.data) {
          setItems(res.data.items);
        }
      });
    } else if (status === "unauthenticated") {
      syncedUserRef.current = null;
    }
  }, [status, session?.user?.id, hasHydrated, setItems]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
