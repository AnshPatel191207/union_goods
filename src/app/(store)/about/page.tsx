export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">About Velora Store</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Velora Store is a full-stack e-commerce platform built with Next.js App
          Router, TypeScript, Tailwind CSS, MongoDB with Mongoose, Auth.js, and
          Zustand. It demonstrates modern server-first rendering, secure server
          actions, role-based access control, and a ledger-based revenue and
          order workflow.
        </p>
        <p className="text-sm leading-relaxed text-slate-600">
          Every order supports Cash on Delivery with transparent status
          tracking from placement through delivery and optional 7-day returns.
        </p>
      </div>
    </div>
  );
}
