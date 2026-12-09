"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import {
  getAllowedNextTransitions,
  type TransitionRule,
} from "@/lib/order-status";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus, UserRole } from "@/types";

export function OrderActionButtons({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeRule, setActiveRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const allowedRules = getAllowedNextTransitions(
    currentStatus,
    role,
    deliveredAt
  );

  if (allowedRules.length === 0) {
    return null;
  }

  const handleConfirm = () => {
    if (!activeRule) return;
    setError(null);

    if (activeRule.requiresReason && reason.trim().length < 3) {
      setError("Please provide a short reason (at least 3 characters).");
      return;
    }

    startTransition(async () => {
      const res = await updateOrderStatusAction({
        orderId,
        nextStatus: activeRule.to,
        reason: reason.trim() || undefined,
      });

      if (!res.success) {
        setError(res.message);
        return;
      }

      setActiveRule(null);
      setReason("");
      router.refresh();
    });
  };

  const getButtonStyle = (to: OrderStatus) => {
    if (to === "CANCELLED" || to === "REJECTED" || to === "RETURN_REJECTED") {
      return "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100";
    }
    if (to === "RETURN_REQUESTED") {
      return "border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100";
    }
    return "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {allowedRules.map((rule) => (
          <button
            key={rule.to}
            type="button"
            disabled={isPending}
            onClick={() => {
              setError(null);
              setReason("");
              setActiveRule(rule);
            }}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${getButtonStyle(
              rule.to
            )}`}
          >
            {rule.label}
          </button>
        ))}
      </div>

      {activeRule && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {activeRule.label}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {activeRule.requiresReason
              ? "Please provide a reason for this action. This will be recorded in the order timeline."
              : "Are you sure you want to proceed with this status update?"}
          </p>

          {activeRule.requiresReason && (
            <div className="mt-3">
              <label
                htmlFor="status-reason"
                className="block text-xs font-medium text-slate-700"
              >
                Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="status-reason"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={handleConfirm}
              className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {isPending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setActiveRule(null);
                setError(null);
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
