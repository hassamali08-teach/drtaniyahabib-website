"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Banknote, CreditCard, Landmark, Loader2 } from "lucide-react";
import type { PaymentMethod } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookAsPatient } from "@/lib/actions/patient-booking";
import { amountDue } from "@/lib/booking-amount";
import { formatPKR, toDateInput } from "@/lib/dashboard-utils";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { formatRate, type TaxSettings } from "@/lib/tax";
import { cn } from "@/lib/utils";
import { hasBankDetails, type BankDetails } from "@/components/account/bank-details";

type ServiceOption = {
  id: string;
  slug: string;
  name: string;
  price: number | null;
  priceNote: string | null;
  group: string | null;
};

type Props = {
  categories: { name: string; services: ServiceOption[] }[];
  preselectSlug?: string;
  workingDays: string[];
  openTime: string;
  closeTime: string;
  tax: TaxSettings;
  bank: BankDetails;
};

const METHOD_ICONS: Record<PaymentMethod, React.ComponentType<{ className?: string }>> = {
  CASH: Banknote,
  CARD: CreditCard,
  BANK_TRANSFER: Landmark,
};

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "10:00".."19:00" in half-hour steps, last slot 30 min before close. */
function timeOptions(open: string, close: string) {
  const toMins = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const out: string[] = [];
  for (let m = toMins(open); m <= toMins(close) - 30; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

function labelTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function PatientBookingForm({
  categories,
  preselectSlug,
  workingDays,
  openTime,
  closeTime,
  tax,
  bank,
}: Props) {
  const router = useRouter();
  const allServices = React.useMemo(() => categories.flatMap((c) => c.services), [categories]);
  const preselected = allServices.find((s) => s.slug === preselectSlug);

  const [serviceId, setServiceId] = React.useState(preselected?.id ?? "");
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("");
  const [method, setMethod] = React.useState<PaymentMethod | "">("");
  const [notes, setNotes] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const service = allServices.find((s) => s.id === serviceId) ?? null;
  const due = service ? amountDue(service.price, method || null, tax) : null;
  const times = React.useMemo(() => timeOptions(openTime, closeTime), [openTime, closeTime]);

  const minDate = toDateInput(new Date());
  const closedDay =
    date && workingDays.length > 0
      ? !workingDays.includes(DAY_LABELS[new Date(`${date}T12:00:00`).getDay()])
      : false;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!serviceId) return setError("Choose a treatment.");
    if (!date || !time) return setError("Choose a date and time.");
    if (!method) return setError("Choose how you'd like to pay.");
    setLoading(true);
    try {
      const { id } = await bookAsPatient({
        serviceId,
        date,
        time,
        intendedPaymentMethod: method,
        notes: notes || undefined,
      });
      router.push(`/account/bookings/${id}?new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {/* 1 — treatment */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <StepTitle n={1} title="Treatment" />
        <div className="mt-4">
          <Label htmlFor="booking-service">What would you like to book?</Label>
          <Select value={serviceId} onValueChange={(v) => setServiceId(v ?? "")}>
            <SelectTrigger id="booking-service" className="mt-1.5 h-11 w-full">
              <SelectValue placeholder="Choose a treatment">
                {(v: string | null) =>
                  allServices.find((s) => s.id === v)?.name ?? "Choose a treatment"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectGroup key={c.name}>
                  <SelectLabel>{c.name}</SelectLabel>
                  {c.services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                      {s.group ? (
                        <span className="ml-1.5 text-xs text-muted-foreground">· {s.group}</span>
                      ) : null}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Not sure? Book a consultation and we&apos;ll plan it together.
          </p>
        </div>
      </section>

      {/* 2 — when */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <StepTitle n={2} title="Date and time" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="booking-date">Date</Label>
            <Input
              id="booking-date"
              type="date"
              min={minDate}
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 h-11"
            />
            {closedDay && (
              <p className="mt-1.5 text-xs text-amber-700">
                The clinic is closed that day — open {workingDays.join(", ")}.
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="booking-time">Time</Label>
            <Select value={time} onValueChange={(v) => setTime(v ?? "")}>
              <SelectTrigger id="booking-time" className="mt-1.5 h-11 w-full">
                <SelectValue placeholder="Choose a time">
                  {(v: string | null) => (v ? labelTime(v) : "Choose a time")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {times.map((t) => (
                  <SelectItem key={t} value={t}>
                    {labelTime(t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* 3 — payment */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <StepTitle n={3} title="How you'll pay" />
        <p className="mt-1 text-sm text-muted-foreground">
          Nothing is charged now. This tells the clinic what to expect on the day.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {PAYMENT_METHODS.map((m) => {
            const Icon = METHOD_ICONS[m.value];
            const active = method === m.value;
            const taxed = tax.taxMethods.includes(m.value) && tax.taxRateBps > 0;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => setMethod(m.value)}
                aria-pressed={active}
                className={cn(
                  "cursor-pointer rounded-xl border p-4 text-left transition-colors",
                  active
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border hover:border-primary/40"
                )}
              >
                <Icon className={cn("size-5", active ? "text-primary" : "text-muted-foreground")} />
                <p className="mt-2.5 text-sm font-medium text-foreground">{m.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {m.value === "BANK_TRANSFER" ? "Send before your visit" : m.hint}
                  {taxed ? ` · +${formatRate(tax.taxRateBps)} ${tax.taxLabel.toLowerCase()}` : ""}
                </p>
              </button>
            );
          })}
        </div>

        {method === "BANK_TRANSFER" && (
          <p className="mt-4 rounded-lg bg-secondary/40 px-3 py-2.5 text-sm text-foreground">
            {hasBankDetails(bank)
              ? "You'll see the clinic's account details and the exact amount as soon as your booking is in."
              : "The clinic will send you their account details once they confirm your booking."}
          </p>
        )}
      </section>

      {/* 4 — notes */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <StepTitle n={4} title="Anything we should know?" optional />
        <Textarea
          id="booking-notes"
          rows={3}
          maxLength={1000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Allergies, previous treatments, questions for the doctor…"
          className="mt-4"
        />
      </section>

      {/* summary */}
      <div className="rounded-2xl border border-primary/30 bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Summary
            </p>
            <p className="mt-1 font-medium text-foreground">
              {service ? service.name : "No treatment chosen yet"}
            </p>
            <p className="text-sm text-muted-foreground">
              {date && time
                ? `${new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })} at ${labelTime(time)}`
                : "Pick a date and time"}
            </p>
          </div>
          <div className="text-right">
            {service && due ? (
              <>
                <p className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  {formatPKR(due.total)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {due.tax > 0
                    ? `${formatPKR(due.base)} + ${formatPKR(due.tax)} ${tax.taxLabel.toLowerCase()}`
                    : due.methodKnown
                      ? "No tax on this method"
                      : "Before any tax"}
                </p>
              </>
            ) : service ? (
              <p className="text-sm text-muted-foreground">
                Price confirmed at the clinic{service.priceNote ? ` (${service.priceNote})` : ""}
              </p>
            ) : null}
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={loading || closedDay}
          className="mt-5 w-full cursor-pointer rounded-full"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending your request…
            </>
          ) : (
            "Request this booking"
          )}
        </Button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          The clinic confirms by phone or WhatsApp. You can cancel from your account.
        </p>
      </div>
    </form>
  );
}

function StepTitle({ n, title, optional }: { n: number; title: string; optional?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-7 place-items-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary">
        {n}
      </span>
      <h2 className="font-heading text-base font-semibold text-foreground">
        {title}
        {optional && (
          <span className="ml-2 text-xs font-normal text-muted-foreground">optional</span>
        )}
      </h2>
    </div>
  );
}
