export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
          Help &amp; Support
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Contact Union Goods
        </h1>
        <p className="text-sm text-slate-600">
          Have a question about an order, delivery, or return? Reach out to our
          customer care team.
        </p>
        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Customer Support
            </h2>
            <p className="mt-1 text-sm font-medium text-sky-600">
              support@uniongoods.store
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Mon &ndash; Sat, 9:00 AM &ndash; 6:00 PM
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Headquarters
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Ahmedabad, Gujarat
            </p>
            <p className="mt-1 text-xs text-slate-500">India</p>
          </div>
        </div>
      </div>
    </div>
  );
}
