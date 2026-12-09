export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
        <p className="text-sm text-slate-600">
          Have a question about an order, delivery, or return? Reach out to our
          support team.
        </p>
        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Customer Support
            </h2>
            <p className="mt-1 text-sm text-slate-600">support@velora.store</p>
            <p className="mt-1 text-xs text-slate-500">
              Mon &ndash; Sat, 9:00 AM &ndash; 6:00 PM
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Headquarters
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              420 Market Street, Suite 300
            </p>
            <p className="mt-1 text-xs text-slate-500">San Francisco, CA</p>
          </div>
        </div>
      </div>
    </div>
  );
}
