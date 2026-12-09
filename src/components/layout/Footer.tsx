import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-sky-600 text-xs font-extrabold text-white">
                U
              </span>
              <h3 className="text-lg font-extrabold tracking-tight text-white">
                Union <span className="text-sky-400">Goods</span>
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Curated electronics, apparel, home essentials, and everyday carry
              with Cash on Delivery and hassle-free 7-day returns.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-slate-300">
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-1">
                <Truck className="h-3 w-3 text-sky-400" /> Free $100+
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-1">
                <RotateCcw className="h-3 w-3 text-sky-400" /> 7-Day Returns
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-1">
                <ShieldCheck className="h-3 w-3 text-sky-400" /> COD Available
              </span>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Shop Departments
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link href="/products" className="text-slate-400 transition hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-slate-400 transition hover:text-white">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/categories/electronics" className="text-slate-400 transition hover:text-white">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/categories/fashion" className="text-slate-400 transition hover:text-white">
                  Fashion
                </Link>
              </li>
              <li>
                <Link href="/categories/home" className="text-slate-400 transition hover:text-white">
                  Home &amp; Kitchen
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Customer Care
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link href="/cart" className="text-slate-400 transition hover:text-white">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className="text-slate-400 transition hover:text-white">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-slate-400 transition hover:text-white">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-slate-400 transition hover:text-white">
                  My Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Company
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-slate-400 transition hover:text-white">
                  About Union Goods
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 transition hover:text-white">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-400 transition hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Union Goods. All rights reserved.</p>
          <p>Curated Tech, Apparel, Home &amp; Everyday Carry</p>
        </div>
      </div>
    </footer>
  );
}
