# Union Goods — Full-Stack Next.js E-Commerce Platform

A full-stack e-commerce web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Features

### Storefront (User Side)
- **Home & Discovery**: Featured products, category highlights, new arrivals, and static informational pages (`/about`, `/contact`, `/terms`).
- **Product Browsing**: Server-side pagination, search, sorting (newest, price, rating), and sidebar filters (category, subcategory, brand, price range) on `/products` and `/categories/[...slug]`.
- **Product Details (`/products/[id]`)**: Variant selector, quantity selector, stock awareness, Add to Cart, Wishlist toggle, Suspense-streamed verified buyer reviews, and related products.
- **Cart & Wishlist**: Guest cart persisted in `localStorage` via Zustand; automatic merge & sync with MongoDB on login; `/wishlist` page for saved items.
- **Checkout & Orders**: Cash on Delivery (COD) checkout with React Hook Form + Zod validation, server-side stock & price verification, order success page, `/orders` list with status filters, `/orders/[id]` timeline, and user-initiated Cancel / 7-day Return Request actions.
- **Verified Reviews**: Only customers with a `DELIVERED` order containing the product can submit, edit, or delete a review.

### Admin Panel (Admin Side — `/admin`)
- **Dashboard (`/admin`)**: Order statistics cards, ledger-backed Revenue cards (Today, Yesterday, This Week, Last Week, Net Total + 7-day chart), recent orders table, and low-stock alerts.
- **Orders Management (`/admin/orders`)**: Defaults to `PENDING` orders, status filter tabs, search by order number or customer email, pagination, and controlled status transition buttons with confirmation and required reason notes.
- **Products Management (`/admin/products`)**: Full CRUD with React Hook Form + Zod, `.bind(null, id)` on edit, soft-delete (`isActive: false`) when a product has existing orders, and on-demand storefront revalidation (`revalidatePath`).
- **Users & Reviews (`/admin/users`, `/admin/reviews`)**: Customer list with order counts and review moderation.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), TypeScript, Tailwind CSS |
| Database | MongoDB with Mongoose |
| Authentication | Auth.js (NextAuth v5) — Credentials + Google OAuth |
| Client State | Zustand (`persist` middleware for `localStorage`) |
| Forms & Validation | React Hook Form, `@hookform/resolvers`, Zod, Server Actions |
| Backend | Server Actions & App Router Route Handlers |

---

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your values:
   - `MONGODB_URI`: Your MongoDB Atlas or local MongoDB connection string.
   - `MONGODB_DB`: Dedicated database name (default: `ecommerce_final_store`) so all collections are isolated and never clash with existing `cluster0` data.
   - `AUTH_SECRET`: Random 32+ character secret for Auth.js.
   - `AUTH_URL`: `http://localhost:3000` (or your deployed URL).
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET`: Google OAuth credentials (optional for local credentials testing).

3. **Seed the database**
   Imports `data/product.json` and creates the initial admin & demo customer accounts (idempotent — does not drop existing data):
   ```bash
   npm run seed
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

---

## Test Accounts (Created by Seed Script)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@uniongoods.store` | `Admin@123456` |
| **Customer** | `user@uniongoods.store` | `User@123456` |

---

## Order Status Transition Table

Enforced on both the server and UI via `src/lib/order-status.ts`:

| From | To | Who | Notes |
| --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | — |
| `PENDING` | `REJECTED` | Admin | Reason required; restores stock |
| `PENDING` | `CANCELLED` | User or Admin | Reason required; restores stock |
| `CONFIRMED` | `SHIPPED` | Admin | — |
| `CONFIRMED` | `REJECTED` | Admin | Reason required; restores stock |
| `CONFIRMED` | `CANCELLED` | User or Admin | Reason required; restores stock |
| `SHIPPED` | `DELIVERED` | Admin | Sets `deliveredAt` and records `SALE` revenue entry |
| `DELIVERED` | `RETURN_REQUESTED` | User | Allowed within 7 days of `deliveredAt`; reason required |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Restores stock and records `REFUND` revenue entry |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Reason required |

Terminal statuses (no further transitions): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

Revenue is recorded in the `RevenueEntry` collection (`src/models/RevenueEntry.ts`) rather than inferred from mutable order statuses:
- **`DELIVERED`** → inserts a `SALE` entry with `+order.total`.
- **`RETURNED`** → inserts a `REFUND` entry with `-order.total`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do **not** affect revenue (Cash on Delivery).
- Dashboard cards aggregate `RevenueEntry.amount` by `createdAt` using consistent Monday-start week boundaries (`src/lib/date-ranges.ts`): Today, Yesterday, This Week, Last Week, and Net Total.

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist state must be accessible across the navbar badge, product cards, product detail pages, `/cart`, and `/wishlist`, and must survive page refreshes for guest users via `persist` (`localStorage`).
- **Why Local UI State Stays Local**: Ephemeral UI state (selected variant on a product page, quantity stepper before adding, modal confirmation open/closed, form inputs) is kept in React `useState` / `react-hook-form` so it does not pollute global stores.
- **Why No Redux/Context Provider Is Needed for Zustand**: Zustand stores are module-level hooks that subscribe components directly to slices of state without wrapping the tree in a state context provider (only `SessionProvider` from Auth.js is used for authentication state).
- **Why Backend Product Data Is Not Stored in Zustand**: Product catalog data, prices, and stock levels change frequently and are fetched on the server via Server Components and MongoDB. Keeping the database as the source of truth prevents stale prices or overselling.
- **How Cart Sync Works**:
  1. Guest carts live in `localStorage` (`union-goods-cart-storage`).
  2. Immediately after login, `CartSyncManager` (`src/components/providers/AppProviders.tsx`) sends local items to `syncCartOnLoginAction`, which merges them with the user's `Cart` document in MongoDB (combining quantities for matching `productId + variant`, capping at available stock, and dropping inactive products).
  3. While logged in, cart mutations update both Zustand and MongoDB (`saveCartToDbAction`), and `placeOrderAction` always reads items and prices from the database.
  4. On logout, the local Zustand cart is cleared while the user's database cart remains preserved for their next login.
