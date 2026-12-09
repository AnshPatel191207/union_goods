import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";
import type { OrderStatus } from "@/types";

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,18}$/, "Please enter a valid phone number"),
  addressLine: z
    .string()
    .trim()
    .min(5, "Address line must be at least 5 characters")
    .max(250, "Address line is too long"),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\-\s]{4,12}$/, "Please enter a valid postal / pincode"),
});

export const orderStatusUpdateSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  nextStatus: z.enum(ORDER_STATUSES as [OrderStatus, ...OrderStatus[]]),
  reason: z.string().trim().max(500).optional(),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
