"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  addAppointmentAddOn,
  removeAppointmentAddOn,
  setAppointmentStatus,
  setVisitPaymentStatus,
  deleteAppointment,
} from "@/lib/actions/appointments";

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
};

const PAYMENT_LABELS: Record<string, string> = {
  UNPAID: "Unpaid",
  PARTIAL: "Part-paid",
  PAID: "Paid",
};

export function AppointmentStatusSelect({
  appointmentId,
  status,
}: {
  appointmentId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  return (
    <Select
      value={status}
      disabled={pending}
      onValueChange={async (v) => {
        if (!v || v === status) return;
        setPending(true);
        try {
          await setAppointmentStatus(appointmentId, v as never);
          router.refresh();
        } finally {
          setPending(false);
        }
      }}
    >
      <SelectTrigger className="h-9 w-[150px]">
        <SelectValue>{(value: string) => STATUS_LABELS[value] ?? "Scheduled"}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function VisitPaymentSelect({
  appointmentId,
  paymentStatus,
}: {
  appointmentId: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  return (
    <Select
      value={paymentStatus}
      disabled={pending}
      onValueChange={async (v) => {
        if (!v || v === paymentStatus) return;
        setPending(true);
        try {
          await setVisitPaymentStatus(appointmentId, v as never);
          router.refresh();
        } finally {
          setPending(false);
        }
      }}
    >
      <SelectTrigger className="h-9 w-[140px]">
        <SelectValue>{(value: string) => PAYMENT_LABELS[value] ?? "Unpaid"}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {Object.entries(PAYMENT_LABELS).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function AddOnManager({
  appointmentId,
  services,
  addOns,
}: {
  appointmentId: string;
  services: { id: string; name: string }[];
  addOns: { id: string; label: string; service: { name: string } | null }[];
}) {
  const router = useRouter();
  const [adding, setAdding] = React.useState(false);
  const [serviceId, setServiceId] = React.useState("custom");
  const [label, setLabel] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const resolvedLabel =
    serviceId === "custom" ? label : (services.find((s) => s.id === serviceId)?.name ?? "");

  async function save() {
    if (!resolvedLabel.trim()) return;
    setLoading(true);
    try {
      await addAppointmentAddOn(appointmentId, {
        serviceId: serviceId === "custom" ? undefined : serviceId,
        label: resolvedLabel,
      });
      setLabel("");
      setServiceId("custom");
      setAdding(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="space-y-2">
        {addOns.length === 0 && !adding && (
          <p className="text-sm text-muted-foreground">No add-ons on this visit.</p>
        )}
        {addOns.map((a) => (
          <div
            key={a.id}
            className="flex items-center justify-between gap-3 rounded-xl bg-secondary/40 px-3 py-2"
          >
            <span className="text-sm">{a.service?.name ?? a.label}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${a.service?.name ?? a.label}`}
              className="cursor-pointer text-muted-foreground hover:text-destructive"
              onClick={async () => {
                await removeAppointmentAddOn(a.id, appointmentId);
                router.refresh();
              }}
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>

      {adding ? (
        <div className="mt-3 space-y-3 rounded-xl border border-border p-3">
          <div>
            <Label htmlFor="addon-service">Add-on</Label>
            <Select value={serviceId} onValueChange={(v) => setServiceId(v ?? "custom")}>
              <SelectTrigger id="addon-service" className="mt-1.5 h-10 w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "custom"
                      ? "Something else…"
                      : (services.find((s) => s.id === value)?.name ?? "Something else…")
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="custom">Something else…</SelectItem>
                {services.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {serviceId === "custom" && (
            <div>
              <Label htmlFor="addon-label">Describe it</Label>
              <Input
                id="addon-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Extra vitamin drip"
                className="mt-1.5 h-10"
              />
            </div>
          )}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => {
                setAdding(false);
                setLabel("");
              }}
            >
              Cancel
            </Button>
            <Button
              disabled={loading || !resolvedLabel.trim()}
              className="flex-1 cursor-pointer rounded-full"
              onClick={save}
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Add
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="mt-3 cursor-pointer rounded-full"
          onClick={() => setAdding(true)}
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Add-on
        </Button>
      )}
    </div>
  );
}

export function DeleteAppointmentButton({ appointmentId }: { appointmentId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  if (!confirming) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="cursor-pointer text-muted-foreground hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        Delete
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Delete this booking?</span>
      <Button
        variant="ghost"
        size="sm"
        className="cursor-pointer"
        onClick={() => setConfirming(false)}
      >
        Keep
      </Button>
      <Button
        variant="destructive"
        size="sm"
        disabled={loading}
        className="cursor-pointer"
        onClick={async () => {
          setLoading(true);
          try {
            await deleteAppointment(appointmentId);
            router.push("/dashboard/appointments");
          } finally {
            setLoading(false);
          }
        }}
      >
        {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
        Delete
      </Button>
    </div>
  );
}
