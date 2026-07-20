import { useEffect, useState } from "react";
import { X, Printer } from "lucide-react";
import { inr, formatDate } from "@/lib/format";

type PaperPreset = "a4" | "half_a4" | "thermal_4x6" | "mm_100x150" | "mm_80x100" | "custom";

const PRESETS: Record<Exclude<PaperPreset, "custom">, { label: string; w: number; h: number }> = {
  a4: { label: "A4", w: 210, h: 297 },
  half_a4: { label: "Half A4", w: 210, h: 148.5 },
  thermal_4x6: { label: "4×6 Thermal Label", w: 101.6, h: 152.4 },
  mm_100x150: { label: "100×150 mm", w: 100, h: 150 },
  mm_80x100: { label: "80×100 mm", w: 80, h: 100 },
};

const STYLE_TAG_ID = "print-slip-dynamic-style";

export function PrintSlipModal({
  order,
  storeName,
  logoUrl,
  onClose,
}: {
  order: any;
  storeName: string;
  logoUrl: string | null;
  onClose: () => void;
}) {
  const [preset, setPreset] = useState<PaperPreset>("a4");
  const [customW, setCustomW] = useState(100);
  const [customH, setCustomH] = useState(150);
  const [marginMm, setMarginMm] = useState(8);
  const [fontPt, setFontPt] = useState(10);
  const [logoMm, setLogoMm] = useState(14);
  const [showLogo, setShowLogo] = useState(true);
  const [showPrice, setShowPrice] = useState(true);
  const [showItemPrice, setShowItemPrice] = useState(true);

  const dims =
    preset === "custom" ? { w: customW, h: customH } : { w: PRESETS[preset].w, h: PRESETS[preset].h };

  useEffect(() => {
    let styleEl = document.getElementById(STYLE_TAG_ID) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = STYLE_TAG_ID;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      @page { size: ${dims.w}mm ${dims.h}mm; margin: 0; }
      @media print {
        body * { visibility: hidden !important; }
        #print-slip-root, #print-slip-root * { visibility: visible !important; }
        #print-slip-root {
          position: absolute; top: 0; left: 0;
          width: ${dims.w}mm; min-height: ${dims.h}mm;
          padding: ${marginMm}mm; margin: 0; box-shadow: none !important; border: none !important;
        }
      }
    `;
    return () => {
      styleEl?.remove();
    };
  }, [dims.w, dims.h, marginMm]);

  const addr = (order.shipping_address ?? {}) as any;
  const items = order.order_items ?? [];
  const isCod = order.payment_method === "cod";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 p-3 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="mx-auto max-w-5xl bg-white rounded-3xl p-5 md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-serif text-2xl">Print Shipping Slip</h3>
          <button onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-foreground/50 mb-1.5">
                Paper size
              </label>
              <select
                value={preset}
                onChange={(e) => setPreset(e.target.value as PaperPreset)}
                className="w-full rounded-xl border border-foreground/15 px-3 py-2 text-sm"
              >
                {Object.entries(PRESETS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
                <option value="custom">Custom size</option>
              </select>
            </div>

            {preset === "custom" && (
              <div className="grid grid-cols-2 gap-2">
                <NumberField label="Width (mm)" value={customW} onChange={setCustomW} min={30} max={400} />
                <NumberField label="Height (mm)" value={customH} onChange={setCustomH} min={30} max={400} />
              </div>
            )}

            <NumberField label="Margin (mm)" value={marginMm} onChange={setMarginMm} min={0} max={30} />
            <NumberField label="Font size (pt)" value={fontPt} onChange={setFontPt} min={7} max={18} />
            <NumberField label="Logo size (mm)" value={logoMm} onChange={setLogoMm} min={6} max={40} />

            <div className="space-y-2 pt-2 border-t border-foreground/8">
              <Toggle label="Show company logo" checked={showLogo} onChange={setShowLogo} />
              <Toggle label="Show total price" checked={showPrice} onChange={setShowPrice} />
              <Toggle label="Show product prices" checked={showItemPrice} onChange={setShowItemPrice} />
            </div>

            <div className="flex flex-col gap-2 pt-3">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs uppercase tracking-widest font-semibold text-white"
                style={{ background: "#143A2A" }}
              >
                <Printer className="h-4 w-4" /> Print
              </button>
              <button
                onClick={onClose}
                className="rounded-full px-4 py-2.5 text-xs uppercase tracking-widest border border-foreground/20"
              >
                Close
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="overflow-auto rounded-2xl bg-foreground/[0.03] p-4 md:p-6">
            <div
              id="print-slip-root"
              style={{
                width: `${dims.w}mm`,
                minHeight: `${dims.h}mm`,
                padding: `${marginMm}mm`,
                fontSize: `${fontPt}pt`,
                boxSizing: "border-box",
                background: "#fff",
                color: "#111",
              }}
              className="mx-auto border border-foreground/15 shadow-sm"
            >
              <div className="flex items-center justify-between" style={{ marginBottom: "3mm" }}>
                <div className="flex items-center gap-2">
                  {showLogo && logoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoUrl}
                      alt={storeName}
                      style={{ width: `${logoMm}mm`, height: `${logoMm}mm` }}
                      className="rounded object-cover"
                    />
                  )}
                  <div style={{ fontWeight: 700, fontSize: "1.2em" }}>{storeName}</div>
                </div>
                <span
                  style={{
                    border: "1px solid #111",
                    borderRadius: "3mm",
                    padding: "0.5mm 3mm",
                    fontSize: "0.85em",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                  }}
                >
                  {isCod ? "COD" : "PREPAID"}
                </span>
              </div>

              <div style={{ marginBottom: "3mm", fontSize: "0.9em" }}>
                <Row label="Order ID" value={order.order_number} />
                <Row label="Order Date" value={formatDate(order.created_at)} />
                <Row label="Payment Method" value={isCod ? "Cash on Delivery" : "Prepaid (Online)"} />
              </div>

              <div
                style={{ borderTop: "1px solid #ccc", borderBottom: "1px solid #ccc", padding: "2mm 0", marginBottom: "3mm" }}
              >
                <div style={{ fontWeight: 700, marginBottom: "1mm" }}>Ship To</div>
                <div>{order.customer_name}</div>
                <div>{order.customer_phone}</div>
                <div>
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ""}
                </div>
                <div>
                  {addr.city}, {addr.state} — {addr.pincode}
                </div>
              </div>

              <div style={{ marginBottom: "3mm" }}>
                <table style={{ width: "100%", fontSize: "0.9em", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #111" }}>
                      <th style={{ textAlign: "left", padding: "1mm 0" }}>Item</th>
                      <th style={{ textAlign: "center", padding: "1mm 0" }}>Qty</th>
                      {showItemPrice && (
                        <th style={{ textAlign: "right", padding: "1mm 0" }}>Total</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={showItemPrice ? 3 : 2} style={{ padding: "1mm 0" }}>
                          No items
                        </td>
                      </tr>
                    ) : (
                      items.map((it: any) => (
                        <tr key={it.id}>
                          <td style={{ padding: "1mm 0" }}>{it.product_name}</td>
                          <td style={{ textAlign: "center", padding: "1mm 0" }}>{it.quantity}</td>
                          {showItemPrice && (
                            <td style={{ textAlign: "right", padding: "1mm 0" }}>
                              {inr(Number(it.line_total))}
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {showPrice && (
                <div style={{ borderTop: "1px solid #111", paddingTop: "2mm", fontWeight: 700 }}>
                  <Row label="Total Payable" value={inr(Number(order.total))} />
                </div>
              )}

              <div style={{ marginTop: "5mm", textAlign: "center", fontSize: "0.8em", color: "#555" }}>
                Thank you for shopping with {storeName}.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-widest text-foreground/50 mb-1.5">
        {label}
      </span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full rounded-xl border border-foreground/15 px-3 py-2 text-sm"
      />
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 text-sm">
      <span className="text-foreground/70">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-5.5 w-10 rounded-full transition-colors ${checked ? "bg-[#143A2A]" : "bg-foreground/15"}`}
      >
        <span
          className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[18px]" : "translate-x-0.5"}`}
        />
      </button>
    </label>
  );
}
