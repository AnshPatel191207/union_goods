import type { OrderStatus, UserRole } from "@/types";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const TERMINAL_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const RETURN_WINDOW_DAYS = 7;

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: UserRole[];
  label: string;
  requiresReason: boolean;
}

export const ALLOWED_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      label: "Confirm Order",
      requiresReason: false,
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      label: "Mark Shipped",
      requiresReason: false,
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      label: "Mark Delivered",
      requiresReason: false,
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      label: "Request Return",
      requiresReason: true,
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      label: "Approve Return",
      requiresReason: false,
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Return",
      requiresReason: true,
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-sky-100 text-sky-800 border-sky-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-700 border-slate-200",
  REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
  RETURN_REQUESTED: "bg-orange-100 text-orange-800 border-orange-200",
  RETURNED: "bg-purple-100 text-purple-800 border-purple-200",
  RETURN_REJECTED: "bg-red-100 text-red-800 border-red-200",
};

export const STOCK_RESTORE_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate =
    typeof deliveredAt === "string" ? new Date(deliveredAt) : deliveredAt;
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxMs;
}

export function getAllowedNextTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (
      currentStatus === "DELIVERED" &&
      rule.to === "RETURN_REQUESTED" &&
      !isWithinReturnWindow(deliveredAt)
    ) {
      return false;
    }
    return true;
  });
}

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): { allowed: boolean; rule?: TransitionRule; reason?: string } {
  const rules = ALLOWED_TRANSITIONS[from] ?? [];
  const rule = rules.find((r) => r.to === to);
  if (!rule) {
    return {
      allowed: false,
      reason: `Transition from ${from} to ${to} is not permitted.`,
    };
  }
  if (!rule.allowedRoles.includes(role)) {
    return {
      allowed: false,
      reason: `Role ${role} is not authorized to transition from ${from} to ${to}.`,
    };
  }
  if (
    from === "DELIVERED" &&
    to === "RETURN_REQUESTED" &&
    !isWithinReturnWindow(deliveredAt)
  ) {
    return {
      allowed: false,
      reason: `Return window of ${RETURN_WINDOW_DAYS} days after delivery has expired.`,
    };
  }
  return { allowed: true, rule };
}
