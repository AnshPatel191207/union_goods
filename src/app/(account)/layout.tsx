import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { Heart, Package, User as UserIcon } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    const hdrs = await headers();
    const pathname = hdrs.get("x-invoke-path") || hdrs.get("referer") || "/orders";
    const callback = pathname.startsWith("http")
      ? new URL(pathname).pathname
      : pathname;
    redirect(`/login?callbackUrl=${encodeURIComponent(callback || "/orders")}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
        <aside className="md:col-span-1">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-sm font-bold text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <nav className="mt-4 space-y-1" aria-label="Account navigation">
              <Link
                href="/orders"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                <Package className="h-4 w-4" />
                My Orders
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                <Heart className="h-4 w-4" />
                Wishlist
              </Link>
              <Link
                href="/account"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                <UserIcon className="h-4 w-4" />
                Profile
              </Link>
            </nav>
          </div>
        </aside>
        <div className="md:col-span-3">{children}</div>
      </div>
    </div>
  );
}
