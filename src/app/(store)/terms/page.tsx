export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">
          Terms &amp; Conditions
        </h1>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
          <li>
            All orders are fulfilled on a Cash on Delivery (COD) basis. Payment
            is collected upon delivery.
          </li>
          <li>
            Orders may be cancelled by the customer while in{" "}
            <strong>Pending</strong> or <strong>Confirmed</strong> status. Once
            shipped, cancellation is no longer available.
          </li>
          <li>
            Delivered items may be requested for return within 7 days of
            delivery, subject to admin inspection and approval.
          </li>
          <li>
            Product reviews are restricted to customers with a verified
            delivered order containing the reviewed product.
          </li>
        </ul>
      </div>
    </div>
  );
}
