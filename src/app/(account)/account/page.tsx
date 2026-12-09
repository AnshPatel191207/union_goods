import Link from "next/link";
import { getCurrentUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500">
          Your Velora Store account information.
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <dt className="text-xs font-medium text-slate-500">Full Name</dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {user.name}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <dt className="text-xs font-medium text-slate-500">Email</dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {user.email}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <dt className="text-xs font-medium text-slate-500">Account Role</dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {user.role}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View My Orders
        </Link>
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-100"
          >
            Go to Admin Panel
          </Link>
        )}
      </div>
    </div>
  );
}
