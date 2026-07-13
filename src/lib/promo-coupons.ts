import { PRODUCTS } from "@/lib/products";

export const STARTER_KIT_PRICE = PRODUCTS.STARTER_KIT.price;

const VDG10_RATE = 10;

type PromoCoupon = {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue?: number;
  minQuantity?: number;
  computeDiscount: (subtotal: number) => number;
};

const PROMO_COUPONS: Record<string, PromoCoupon> = {
  ROHIT5: {
    id: "rohit5",
    code: "ROHIT5",
    discountType: "fixed",
    minQuantity: 2,
    computeDiscount: (subtotal) => Math.max(0, subtotal - STARTER_KIT_PRICE),
  },
  VDG10: {
    id: "vdg10",
    code: "VDG10",
    discountType: "percentage",
    discountValue: VDG10_RATE,
    computeDiscount: (subtotal) => Math.round((subtotal * VDG10_RATE) / 100),
  },
};

export function getPromoCoupon(code: string): PromoCoupon | undefined {
  return PROMO_COUPONS[code.toUpperCase()];
}
