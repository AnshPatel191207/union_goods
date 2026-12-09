import { getCurrentUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const cart = await getUserCart(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-500">
          Review your items and enter your delivery address.
        </p>
      </div>

      <CheckoutForm
        initialName={user.name}
        items={cart.items}
        subtotal={cart.subtotal}
        shippingFee={cart.shippingFee}
        total={cart.total}
      />
    </div>
  );
}
