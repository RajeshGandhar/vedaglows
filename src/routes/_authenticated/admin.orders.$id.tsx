import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminGetOrder,
  adminUpdateOrderStatus,
  adminUpdateOrderNotes,
  adminUpdatePaymentStatus,
} from "@/lib/admin.functions";
import { adminGetSettings } from "@/lib/settings.functions";
import { inr, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PrintSlipModal } from "@/components/admin/PrintSlipModal";
import { WHATSAPP_ACTIONS, buildWhatsAppUrl, getWhatsAppMessage } from "@/lib/whatsapp";
import {
  ArrowLeft,
  MapPin,
  User,
  Phone,
  MessageCircle,
  Mail,
  CreditCard,
  Ticket,
  StickyNote,
  Printer,
} from "lucide-react";
import { toast } from "sonner";
import { ImmersiveLoader } from "@/components/ImmersiveLoader";

export const Route = createFileRoute("/_authenticated/admin/orders/$id")({
  component: AdminOrderDetail,
});

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const PAY_STATUSES = ["pending", "paid", "failed", "refunded"];

function AdminOrderDetail() {
  const { id } = Route.useParams();
  const get = useServerFn(adminGetOrder);
  const upStatus = useServerFn(adminUpdateOrderStatus);
  const upPay = useServerFn(adminUpdatePaymentStatus);
  const upNotes = useServerFn(adminUpdateOrderNotes);
  const getSettings = useServerFn(adminGetSettings);
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-order", id],
    queryFn: () => get({ data: { id } }),
  });
  const { data: settingsData } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => getSettings(),
  });
  const order: any = data?.order;
  const [notes, setNotes] = useState("");
  const [printOpen, setPrintOpen] = useState(false);
  useEffect(() => {
    if (order?.notes !== undefined) setNotes(order.notes ?? "");
  }, [order?.notes]);

  if (!order) return <ImmersiveLoader message="Loading order…" />;

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-order", id] });
  const setStatus = async (status: string) => {
    try {
      await upStatus({ data: { id, status } });
      toast.success("Status updated");
      refresh();
    } catch (e: any) {
      toast.error(e.message);
    }
  };
  const setPay = async (payment_status: string) => {
    try {
      await upPay({ data: { id, payment_status } });
      toast.success("Payment updated");
      refresh();
    } catch (e: any) {
      toast.error(e.message);
    }
  };
  const saveNotes = async () => {
    try {
      await upNotes({ data: { id, notes } });
      toast.success("Notes saved");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const addr = (order.shipping_address ?? {}) as any;
  const whatsappNumber = addr.whatsapp || order.customer_phone;
  const storeName = settingsData?.settings?.store_name ?? "VedaGlows";
  const logoUrl = settingsData?.settings?.logo_url || "/favicon.png";

  return (
    <div className="space-y-5">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-foreground/55 hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
      </Link>

      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div>
          <div className="font-mono text-sm text-foreground/60">{order.order_number}</div>
          <h2 className="font-serif text-3xl">{order.customer_name}</h2>
          <div className="text-xs text-foreground/55">{formatDate(order.created_at)}</div>
        </div>
        <div className="text-right">
          <div className="font-serif text-3xl">{inr(Number(order.total))}</div>
          <div className="mt-1 flex gap-2 justify-end">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.payment_status} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card title="Order Summary">
            <div className="divide-y divide-foreground/5">
              {(order.order_items ?? []).map((it: any) => (
                <div key={it.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium">{it.product_name}</div>
                    <div className="text-[11px] text-foreground/55 font-mono">
                      {it.product_sku} · qty {it.quantity}
                      {it.variant ? ` · ${it.variant}` : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div>{inr(Number(it.line_total))}</div>
                    <div className="text-[11px] text-foreground/55">
                      {inr(Number(it.unit_price))} each
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-foreground/8 space-y-1 text-sm">
              <Row label="Subtotal" value={inr(Number(order.subtotal))} />
              {Number(order.discount) > 0 && (
                <Row
                  label={`Discount${order.coupon_code ? ` (${order.coupon_code})` : ""}`}
                  value={`− ${inr(Number(order.discount))}`}
                  accent="text-emerald-700"
                />
              )}
              <Row
                label="Shipping"
                value={Number(order.shipping) > 0 ? inr(Number(order.shipping)) : "FREE"}
                accent={Number(order.shipping) > 0 ? "" : "text-emerald-700"}
              />
              <div className="pt-2 mt-2 border-t border-foreground/8 flex justify-between font-serif text-xl">
                <span>Final Payable Amount</span>
                <span>{inr(Number(order.total))}</span>
              </div>
              {order.payment_method === "cod" && (
                <div className="pt-2 space-y-1">
                  <Row
                    label="Advance Paid (Razorpay)"
                    value={inr(Math.min(Number(order.total), 40))}
                    accent="text-emerald-700 font-medium"
                  />
                  <Row
                    label="Balance Due on Delivery"
                    value={inr(Math.max(0, Number(order.total) - 40))}
                    accent="text-amber-600 font-bold"
                  />
                </div>
              )}
            </div>
            {addr.note && (
              <div className="mt-4 pt-4 border-t border-foreground/8">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-foreground/50 mb-1.5">
                  <StickyNote className="h-3.5 w-3.5" /> Customer Notes
                </div>
                <p className="text-sm text-foreground/75">{addr.note}</p>
              </div>
            )}
          </Card>

          <Card title="Payment Information">
            <div className="text-sm space-y-1.5">
              <Row
                label="Payment Method"
                value={order.payment_method === "cod" ? "Cash on Delivery" : "Online (Prepaid)"}
              />
              <Row label="Payment Status" value={order.payment_status} />
              <Row label="Coupon Applied" value={order.coupon_code ?? "—"} />
              <Row
                label="Discount"
                value={Number(order.discount) > 0 ? `− ${inr(Number(order.discount))}` : "—"}
              />
              <Row
                label="Shipping Charges"
                value={Number(order.shipping) > 0 ? inr(Number(order.shipping)) : "FREE"}
              />
              {order.razorpay_order_id && (
                <div className="text-[10px] text-foreground/50 pt-1 truncate">
                  RZP Order: {order.razorpay_order_id}
                </div>
              )}
              {order.razorpay_payment_id && (
                <div className="text-[10px] text-foreground/50 truncate">
                  RZP Pay: {order.razorpay_payment_id}
                </div>
              )}
            </div>
          </Card>

          <Card title="Order Timeline">
            <ol className="relative border-l border-foreground/10 ml-2 space-y-4 text-sm">
              <Step label="Order placed" date={formatDate(order.created_at)} done />
              <Step
                label="Payment"
                date={order.payment_status}
                done={["paid", "refunded"].includes(order.payment_status)}
              />
              <Step
                label="Processing"
                done={["processing", "shipped", "delivered"].includes(order.status)}
              />
              <Step label="Shipped" done={["shipped", "delivered"].includes(order.status)} />
              <Step label="Delivered" done={order.status === "delivered"} />
            </ol>
          </Card>

          <Card title="WhatsApp Actions">
            <p className="text-xs text-foreground/55 mb-3">
              Opens WhatsApp with a pre-filled message to {whatsappNumber || "the customer"}. Nothing
              is sent automatically — review and press Send yourself.
            </p>
            <div className="flex flex-wrap gap-2">
              {WHATSAPP_ACTIONS.map((action) => {
                const message = getWhatsAppMessage(action.key, order.customer_name, order.order_number);
                const url = whatsappNumber ? buildWhatsAppUrl(whatsappNumber, message) : null;
                return (
                  <a
                    key={action.key}
                    href={url ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!url}
                    onClick={(e) => {
                      if (!url) {
                        e.preventDefault();
                        toast.error("No valid phone number on this order");
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium border transition-colors ${
                      url
                        ? "border-[#3F8E5E]/30 bg-[#3F8E5E]/10 text-[#0F4A2C] hover:bg-[#3F8E5E]/20"
                        : "border-foreground/10 text-foreground/40 cursor-not-allowed"
                    }`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> {action.label}
                  </a>
                );
              })}
            </div>
          </Card>

          <Card title="Print Actions">
            <button
              onClick={() => setPrintOpen(true)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs uppercase tracking-widest font-semibold text-white"
              style={{ background: "#143A2A" }}
            >
              <Printer className="h-4 w-4" /> Print Shipping Slip
            </button>
          </Card>

          <Card title="Internal Notes">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-foreground/15 bg-white px-3 py-2 text-sm"
              placeholder="Add a note about this order…"
            />
            <div className="mt-2 flex justify-end">
              <button
                onClick={saveNotes}
                className="rounded-full px-4 py-2 text-xs uppercase tracking-widest text-white"
                style={{ background: "#143A2A" }}
              >
                Save
              </button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Customer Details">
            <div className="text-sm space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-foreground/50" />
                {order.customer_name}
              </div>
              <div className="inline-flex items-center gap-2 text-foreground/70">
                <Mail className="h-3.5 w-3.5 text-foreground/50" />
                {order.customer_email}
              </div>
              <div className="inline-flex items-center gap-2 text-foreground/70">
                <Phone className="h-3.5 w-3.5 text-foreground/50" />
                {order.customer_phone}
              </div>
              <div className="inline-flex items-center gap-2 text-foreground/70">
                <MessageCircle className="h-3.5 w-3.5 text-foreground/50" />
                {addr.whatsapp ? addr.whatsapp : "Same as mobile number"}
              </div>
            </div>
          </Card>

          <Card title="Shipping Information">
            <div className="text-sm text-foreground/70 space-y-1.5">
              <div className="inline-flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-foreground/50 mt-0.5 shrink-0" />
                <span>{addr.line1}</span>
              </div>
              <Row label="Landmark" value={addr.line2 || "—"} />
              <Row label="City" value={addr.city || "—"} />
              <Row label="State" value={addr.state || "—"} />
              <Row label="Pincode" value={addr.pincode || "—"} />
              <Row label="Country" value={addr.country || "—"} />
            </div>
          </Card>

          <Card title="Manage Order">
            <label className="block text-xs">
              <span className="text-[10px] uppercase tracking-widest text-foreground/55">
                Order status
              </span>
              <select
                value={order.status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 w-full rounded-xl border border-foreground/15 px-3 py-2 text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs mt-3">
              <span className="text-[10px] uppercase tracking-widest text-foreground/55">
                Payment status
              </span>
              <select
                value={order.payment_status}
                onChange={(e) => setPay(e.target.value)}
                className="mt-1 w-full rounded-xl border border-foreground/15 px-3 py-2 text-sm"
              >
                {PAY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <div className="text-xs text-foreground/60 pt-3 mt-3 border-t border-foreground/8 space-y-1">
              <div className="inline-flex items-center gap-2">
                <CreditCard className="h-3.5 w-3.5" />
                Payment: {order.payment_method.toUpperCase()}
              </div>
              {order.coupon_code && (
                <div className="inline-flex items-center gap-2">
                  <Ticket className="h-3.5 w-3.5" />
                  Coupon: {order.coupon_code}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {printOpen && (
        <PrintSlipModal
          order={order}
          storeName={storeName}
          logoUrl={logoUrl}
          onClose={() => setPrintOpen(false)}
        />
      )}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-5 border border-foreground/8">
      <h3 className="font-serif text-lg mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Row({ label, value, accent = "" }: { label: string; value: string; accent?: string }) {
  return (
    <div className={`flex justify-between gap-3 ${accent || "text-foreground/70"}`}>
      <span>{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
function Step({ label, date, done }: { label: string; date?: string; done?: boolean }) {
  return (
    <li className="ml-4">
      <span
        className={`absolute -left-[7px] h-3 w-3 rounded-full ${done ? "bg-[#143A2A]" : "bg-foreground/15"}`}
      />
      <div className={`font-medium ${done ? "" : "text-foreground/50"}`}>{label}</div>
      {date && <div className="text-[11px] text-foreground/55">{date}</div>}
    </li>
  );
}
