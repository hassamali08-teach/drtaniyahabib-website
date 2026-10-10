import type { PaymentMethod } from "@prisma/client";

/**
 * How the clinic takes money today. An online gateway (JazzCash, EasyPaisa,
 * card-on-web) is deliberately not here yet — when one is added it becomes
 * another entry plus a value on the PaymentMethod enum, and the rest of the
 * billing flow works unchanged.
 */
export const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  hint: string;
  /** Settled at the counter, so it needs no later confirmation. */
  settlesImmediately: boolean;
}[] = [
  {
    value: "CASH",
    label: "Cash",
    hint: "Taken at the clinic",
    settlesImmediately: true,
  },
  {
    value: "CARD",
    label: "Card — POS machine",
    hint: "Taken at the clinic",
    settlesImmediately: true,
  },
  {
    value: "BANK_TRANSFER",
    label: "Bank transfer",
    hint: "Confirm once it reaches the account",
    settlesImmediately: false,
  },
];

export function methodLabel(method: PaymentMethod) {
  return PAYMENT_METHODS.find((m) => m.value === method)?.label ?? method;
}

export function settlesImmediately(method: PaymentMethod) {
  return PAYMENT_METHODS.find((m) => m.value === method)?.settlesImmediately ?? true;
}
