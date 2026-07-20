export type WhatsAppOrderStatus =
  | "confirmed"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

/**
 * Normalizes an Indian mobile number to the digits-only, country-coded
 * format wa.me expects (91XXXXXXXXXX). Accepts numbers already carrying
 * a +91/91/0 prefix, or a bare 10-digit number.
 */
export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 13 && digits.startsWith("091")) return digits.slice(1);
  return digits.length >= 10 ? digits : null;
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const normalized = normalizeIndianPhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

const TEMPLATES: Record<WhatsAppOrderStatus, (name: string, orderNumber: string) => string> = {
  confirmed: (name, orderNumber) =>
    `Hello ${name},\n\nYour VedaGlows order *${orderNumber}* has been confirmed.\n\nWe have started preparing your order.\n\nThank you for shopping with VedaGlows.`,
  packed: (_name, orderNumber) =>
    `Good News!\n\nYour order *${orderNumber}* has been packed and will be shipped soon.\n\nThank you for choosing VedaGlows.`,
  shipped: (_name, orderNumber) =>
    `Your order *${orderNumber}* has been shipped.\n\nWe will share tracking details shortly.`,
  out_for_delivery: () =>
    `Your order is out for delivery today.\n\nPlease keep your phone available.`,
  delivered: () =>
    `Your order has been delivered successfully.\n\nThank you for trusting VedaGlows.\n\nWe would love your feedback.`,
  cancelled: () =>
    `Your order has been cancelled.\n\nIf you have any questions, please contact our support.`,
};

export const WHATSAPP_ACTIONS: { key: WhatsAppOrderStatus; label: string }[] = [
  { key: "confirmed", label: "Confirm Order" },
  { key: "packed", label: "Order Packed" },
  { key: "shipped", label: "Order Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

export function getWhatsAppMessage(
  status: WhatsAppOrderStatus,
  customerName: string,
  orderNumber: string,
): string {
  return TEMPLATES[status](customerName, orderNumber);
}
