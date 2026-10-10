import type { PaymentMethod } from "@prisma/client";

import { taxFromBase, type TaxSettings } from "@/lib/tax";

export type AmountDue = {
  base: number;
  tax: number;
  total: number;
  rateBps: number;
  /** False when the method isn't chosen yet, so tax can't be known. */
  methodKnown: boolean;
};

/**
 * What a patient owes for a booking, worked out from the service's stored
 * price and the way they said they'd pay. Null when the service has no
 * price yet (quoted at the clinic), so the caller shows that instead of a
 * misleading zero.
 *
 * The public price list may be switched off, but this is the patient's own
 * booking — they need to know what to transfer — so it never consults that
 * setting.
 */
export function amountDue(
  price: number | null | undefined,
  method: PaymentMethod | null | undefined,
  settings: TaxSettings
): AmountDue | null {
  if (price == null) return null;
  if (!method) {
    return { base: price, tax: 0, total: price, rateBps: 0, methodKnown: false };
  }
  const split = taxFromBase(price, method, settings);
  return { ...split, methodKnown: true };
}
