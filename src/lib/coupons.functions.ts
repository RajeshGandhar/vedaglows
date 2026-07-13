import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { optionalSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getPromoCoupon } from "@/lib/promo-coupons";

export const validateCoupon = createServerFn({ method: "POST" })
  .middleware([optionalSupabaseAuth])
  .inputValidator((input: { code: string; subtotal: number; quantity?: number }) =>
    z
      .object({
        code: z
          .string()
          .min(1)
          .max(64)
          .regex(/^[A-Z0-9_-]+$/i),
        subtotal: z.number().positive(),
        quantity: z.number().int().nonnegative().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const promo = getPromoCoupon(data.code);
    if (promo) {
      if (promo.minQuantity && (data.quantity ?? 0) < promo.minQuantity) {
        return {
          ok: false as const,
          error: `${promo.code} requires ${promo.minQuantity} Starter Kits in cart`,
        };
      }
      const discount = promo.computeDiscount(data.subtotal);
      return {
        ok: true as const,
        coupon: {
          id: promo.id,
          code: promo.code,
          discount_type: promo.discountType,
          discount_value: promo.discountType === "fixed" ? discount : promo.discountValue,
        },
        discount,
      };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: coupon, error } = await supabaseAdmin
      .from("coupons")
      .select("*")
      .eq("code", data.code.toUpperCase())
      .maybeSingle();

    if (error || !coupon) return { ok: false as const, error: "Invalid coupon code" };
    if (!coupon.active) return { ok: false as const, error: "Coupon is inactive" };
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date())
      return { ok: false as const, error: "Coupon has expired" };
    if (coupon.max_uses != null && coupon.used_count >= coupon.max_uses)
      return { ok: false as const, error: "Coupon limit reached" };

    const discount =
      coupon.discount_type === "percentage"
        ? Math.round((data.subtotal * Number(coupon.discount_value)) / 100)
        : Math.min(Number(coupon.discount_value), data.subtotal);

    return {
      ok: true as const,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: Number(coupon.discount_value),
      },
      discount,
    };
  });
