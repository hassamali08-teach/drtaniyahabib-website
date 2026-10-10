"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateClinicSettings } from "@/lib/actions/settings";
import { formatPKR } from "@/lib/dashboard-utils";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

type Props = {
  base: {
    phone: string;
    whatsappPhone: string;
    email: string;
    instagramUrl: string;
    facebookUrl: string;
    tiktokUrl: string;
    openTime: string;
    closeTime: string;
    workingDays: string[];
  };
  initial: {
    showPublicPrices: boolean;
    offerActive: boolean;
    offerHeadline: string;
    offerBody: string;
    taxRatePercent: number;
    taxLabel: string;
    taxMethods: string[];
    taxNumber: string;
    receiptName: string;
    bankName: string;
    bankAccountName: string;
    bankAccountNumber: string;
    bankIban: string;
    bankInstructions: string;
  };
};

/**
 * Billing, tax and public-pricing controls. These are settings rather than
 * hardcoded values because the practice was still deciding the tax rules and
 * whether to publish prices — changing either is a toggle here, not a code
 * change.
 */
export function BillingSettingsForm({ base, initial }: Props) {
  const router = useRouter();
  const [showPublicPrices, setShowPublicPrices] = React.useState(initial.showPublicPrices);
  const [offerActive, setOfferActive] = React.useState(initial.offerActive);
  const [offerHeadline, setOfferHeadline] = React.useState(initial.offerHeadline);
  const [offerBody, setOfferBody] = React.useState(initial.offerBody);
  const [taxRatePercent, setTaxRatePercent] = React.useState(String(initial.taxRatePercent));
  const [taxLabel, setTaxLabel] = React.useState(initial.taxLabel);
  const [taxMethods, setTaxMethods] = React.useState<string[]>(initial.taxMethods);
  const [taxNumber, setTaxNumber] = React.useState(initial.taxNumber);
  const [receiptName, setReceiptName] = React.useState(initial.receiptName);
  const [bankName, setBankName] = React.useState(initial.bankName);
  const [bankAccountName, setBankAccountName] = React.useState(initial.bankAccountName);
  const [bankAccountNumber, setBankAccountNumber] = React.useState(initial.bankAccountNumber);
  const [bankIban, setBankIban] = React.useState(initial.bankIban);
  const [bankInstructions, setBankInstructions] = React.useState(initial.bankInstructions);

  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const rate = Number(taxRatePercent) || 0;
  const example = Math.round(45000 * (rate / 100));

  function toggleMethod(value: string) {
    setTaxMethods((prev) =>
      prev.includes(value) ? prev.filter((m) => m !== value) : [...prev, value]
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      await updateClinicSettings({
        ...base,
        showPublicPrices,
        offerActive,
        offerHeadline,
        offerBody,
        taxRateBps: Math.round(rate * 100),
        taxLabel,
        taxMethods,
        taxNumber,
        receiptName,
        bankName,
        bankAccountName,
        bankAccountNumber,
        bankIban,
        bankInstructions,
      });
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* --- Tax --- */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">Sales tax</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Added on top of the treatment price and shown as its own line on the receipt.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="tax-rate">Rate (%)</Label>
            <Input
              id="tax-rate"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={taxRatePercent}
              onChange={(e) => setTaxRatePercent(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="tax-label">Label on receipts</Label>
            <Input
              id="tax-label"
              value={taxLabel}
              onChange={(e) => setTaxLabel(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium text-foreground">
            Charge tax on these payment methods
          </legend>
          <p className="mt-1 text-xs text-muted-foreground">
            Staff can still override this on an individual payment.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((m) => {
              const on = taxMethods.includes(m.value);
              return (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => toggleMethod(m.value)}
                  aria-pressed={on}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition-colors ${
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <p className="mt-4 rounded-lg bg-secondary/40 px-3 py-2 text-sm text-muted-foreground">
          A {formatPKR(45000)} treatment becomes{" "}
          <strong className="text-foreground">{formatPKR(45000 + example)}</strong> when tax
          applies ({formatPKR(example)} tax).
        </p>
      </section>

      {/* --- Receipts --- */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">Receipts</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="receipt-name">Name printed on receipts</Label>
            <Input
              id="receipt-name"
              value={receiptName}
              onChange={(e) => setReceiptName(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="tax-number">NTN / STRN (optional)</Label>
            <Input
              id="tax-number"
              value={taxNumber}
              onChange={(e) => setTaxNumber(e.target.value)}
              placeholder="Leave blank to omit"
              className="mt-1.5 h-10"
            />
          </div>
        </div>
      </section>

      {/* --- Bank transfer details --- */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Bank transfer details
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Shown to patients who choose to pay by bank transfer when booking. Leave blank
          to hide the option until the details are ready.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="bank-name">Bank</Label>
            <Input id="bank-name" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. Meezan Bank" className="mt-1.5 h-10" />
          </div>
          <div>
            <Label htmlFor="bank-account-name">Account title</Label>
            <Input id="bank-account-name" value={bankAccountName} onChange={(e) => setBankAccountName(e.target.value)} placeholder="Name on the account" className="mt-1.5 h-10" />
          </div>
          <div>
            <Label htmlFor="bank-account-number">Account number</Label>
            <Input id="bank-account-number" value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} className="mt-1.5 h-10 font-mono" />
          </div>
          <div>
            <Label htmlFor="bank-iban">IBAN</Label>
            <Input id="bank-iban" value={bankIban} onChange={(e) => setBankIban(e.target.value)} placeholder="PK..." className="mt-1.5 h-10 font-mono" />
          </div>
        </div>
        <div className="mt-4">
          <Label htmlFor="bank-instructions">Instructions for the patient (optional)</Label>
          <Textarea id="bank-instructions" value={bankInstructions} onChange={(e) => setBankInstructions(e.target.value)} rows={3} placeholder="e.g. Please send a screenshot of the transfer on WhatsApp so we can confirm it." className="mt-1.5" />
        </div>
      </section>

      {/* --- Public pricing --- */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Public pricing
        </h2>
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-secondary/30 p-4">
          <input
            type="checkbox"
            id="show-prices"
            checked={showPublicPrices}
            onChange={(e) => setShowPublicPrices(e.target.checked)}
            className="mt-0.5 size-4 cursor-pointer accent-primary"
          />
          <span className="text-sm">
            Show treatment prices on the public website
            <span className="block text-xs text-muted-foreground">
              Prices are always stored and always visible to staff. This only controls
              whether patients see them before a consultation.
            </span>
          </span>
        </label>
      </section>

      {/* --- Offer --- */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Introductory offer
        </h2>
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-secondary/30 p-4">
          <input
            type="checkbox"
            id="offer-active"
            checked={offerActive}
            onChange={(e) => setOfferActive(e.target.checked)}
            className="mt-0.5 size-4 cursor-pointer accent-primary"
          />
          <span className="text-sm">
            Show the offer on the website
            <span className="block text-xs text-muted-foreground">
              Appears as a card on the home page.
            </span>
          </span>
        </label>

        <div className="mt-4 space-y-4">
          <div>
            <Label htmlFor="offer-headline">Headline</Label>
            <Input
              id="offer-headline"
              value={offerHeadline}
              onChange={(e) => setOfferHeadline(e.target.value)}
              placeholder="25% off"
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="offer-body">Details</Label>
            <Textarea
              id="offer-body"
              value={offerBody}
              onChange={(e) => setOfferBody(e.target.value)}
              rows={3}
              className="mt-1.5"
            />
          </div>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={loading} className="cursor-pointer rounded-full">
          {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Save billing settings
        </Button>
        {saved && !loading && (
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Check className="size-4 text-primary" aria-hidden="true" />
            Saved
          </span>
        )}
      </div>
    </form>
  );
}
