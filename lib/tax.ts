import type { PaymentMethod } from "@prisma/client";

/**
 * Sales tax is additive: the menu price is the base, and the tax is added on
 * top to reach what the patient pays — matching how the practice described
 * it ("the base payment plus the 15%, so the final payable amount is clear").
 *
 * Both the rate and which payment methods attract tax live in ClinicSettings,
 * so the practice can change either without a code change. That matters here
 * because they were still deciding whether tax applies to every payment or
 * only to documented card and online ones.
 */
export type TaxSettings = {
  taxRateBps: number;
  taxLabel: string;
  taxMethods: string[];
};

export const DEFAULT_TAX: TaxSettings = {
  taxRateBps: 1500,
  taxLabel: "Sales tax",
  taxMethods: ["CARD", "ONLINE"],
};

export function taxApplies(method: PaymentMethod, settings: TaxSettings) {
  return settings.taxMethods.includes(method);
}

export type TaxBreakdown = {
  base: number;
  tax: number;
  total: number;
  rateBps: number;
  applied: boolean;
};

/**
 * Work out the split from a base (pre-tax) amount.
 * Rounded to whole rupees — the clinic doesn't handle paisa.
 */
export function taxFromBase(
  base: number,
  method: PaymentMethod,
  settings: TaxSettings,
  override?: boolean
): TaxBreakdown {
  const applied = override ?? taxApplies(method, settings);
  const rateBps = applied ? settings.taxRateBps : 0;
  const tax = applied ? Math.round((base * rateBps) / 10_000) : 0;
  return { base, tax, total: base + tax, rateBps, applied };
}

/**
 * Work the split backwards out of a tax-inclusive total, for when the front
 * desk types what the patient actually handed over.
 */
export function taxFromTotal(
  total: number,
  method: PaymentMethod,
  settings: TaxSettings,
  override?: boolean
): TaxBreakdown {
  const applied = override ?? taxApplies(method, settings);
  const rateBps = applied ? settings.taxRateBps : 0;
  if (!applied) return { base: total, tax: 0, total, rateBps: 0, applied };
  const base = Math.round((total * 10_000) / (10_000 + rateBps));
  return { base, tax: total - base, total, rateBps, applied };
}

/** "15%" from 1500 basis points. */
export function formatRate(rateBps: number) {
  const pct = rateBps / 100;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(2)}%`;
}

/** "INV-000123" */
export function formatReceiptNo(receiptNo: number) {
  return `INV-${String(receiptNo).padStart(6, "0")}`;
}
