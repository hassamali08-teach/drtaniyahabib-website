"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, AlertTriangle, Loader2, Plus } from "lucide-react";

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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  createAppointment,
  updateAppointment,
  checkClashes,
} from "@/lib/actions/appointments";
import { DURATION_OPTIONS } from "@/lib/validation/schedule-schema";
import { formatDuration, formatTime } from "@/lib/dashboard-utils";

type ServiceOption = { id: string; name: string; categoryName: string };
type Option = { id: string; name: string };

export type AppointmentDefaults = {
  id?: string;
  contactName?: string;
  contactPhone?: string;
  patientId?: string;
  serviceId?: string;
  date: string;
  time: string;
  durationMins?: number;
  isFollowUp?: boolean;
  assignedToId?: string;
  notes?: string;
};

type Clash = {
  id: string;
  contactName: string;
  startAt: string;
  durationMins: number;
};

export function BookAppointmentSheet({
  services,
  staff,
  patients,
  defaults,
  mode = "create",
  triggerLabel = "Book Appointment",
  triggerVariant = "default",
}: {
  services: ServiceOption[];
  staff: Option[];
  patients: Option[];
  defaults: AppointmentDefaults;
  mode?: "create" | "edit";
  triggerLabel?: string;
  triggerVariant?: "default" | "outline";
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  const [contactName, setContactName] = React.useState(defaults.contactName ?? "");
  const [contactPhone, setContactPhone] = React.useState(defaults.contactPhone ?? "");
  const [patientId, setPatientId] = React.useState(defaults.patientId ?? "none");
  const [serviceId, setServiceId] = React.useState(defaults.serviceId ?? "none");
  const [date, setDate] = React.useState(defaults.date);
  const [time, setTime] = React.useState(defaults.time);
  const [durationMins, setDurationMins] = React.useState(defaults.durationMins ?? 30);
  const [isFollowUp, setIsFollowUp] = React.useState(defaults.isFollowUp ?? false);
  const [assignedToId, setAssignedToId] = React.useState(defaults.assignedToId ?? "none");
  const [notes, setNotes] = React.useState(defaults.notes ?? "");

  const [clashes, setClashes] = React.useState<Clash[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const categories = React.useMemo(() => {
    const map = new Map<string, ServiceOption[]>();
    for (const s of services) {
      if (!map.has(s.categoryName)) map.set(s.categoryName, []);
      map.get(s.categoryName)!.push(s);
    }
    return Array.from(map.entries());
  }, [services]);

  // Warn about double-booking as soon as the slot is complete, without
  // blocking — the clinic sometimes overlaps deliberately.
  React.useEffect(() => {
    if (!open || !date || !time) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const found = await checkClashes(date, time, durationMins, defaults.id);
        if (!cancelled) setClashes(found);
      } catch {
        if (!cancelled) setClashes([]);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [open, date, time, durationMins, defaults.id]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = {
        contactName,
        contactPhone,
        patientId: patientId === "none" ? undefined : patientId,
        serviceId: serviceId === "none" ? undefined : serviceId,
        date,
        time,
        durationMins,
        isFollowUp,
        assignedToId: assignedToId === "none" ? undefined : assignedToId,
        notes,
      };
      if (mode === "edit" && defaults.id) {
        await updateAppointment(defaults.id, payload);
      } else {
        await createAppointment(payload);
      }
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        size="sm"
        variant={triggerVariant}
        className="cursor-pointer rounded-full"
        onClick={() => setOpen(true)}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        {triggerLabel}
      </Button>
      <SheetContent side="right" className="w-[400px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">
            {mode === "edit" ? "Edit Appointment" : "Book Appointment"}
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-8">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          <div>
            <Label htmlFor="appt-name">Patient name</Label>
            <Input
              id="appt-name"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>

          <div>
            <Label htmlFor="appt-phone">Phone</Label>
            <Input
              id="appt-phone"
              type="tel"
              required
              placeholder="+92 3XX XXXXXXX"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>

          {patients.length > 0 && (
            <div>
              <Label htmlFor="appt-patient">Link to patient record (optional)</Label>
              <Select value={patientId} onValueChange={(v) => setPatientId(v ?? "none")}>
                <SelectTrigger id="appt-patient" className="mt-1.5 h-10 w-full">
                  <SelectValue>
                    {(value: string) =>
                      value === "none"
                        ? "Not linked"
                        : (patients.find((p) => p.id === value)?.name ?? "Not linked")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not linked</SelectItem>
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="appt-service">Treatment</Label>
            <Select value={serviceId} onValueChange={(v) => setServiceId(v ?? "none")}>
              <SelectTrigger id="appt-service" className="mt-1.5 h-10 w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "none"
                      ? "Consultation / not set"
                      : (services.find((s) => s.id === value)?.name ??
                        "Consultation / not set")
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Consultation / not set</SelectItem>
                {categories.map(([categoryName, items]) => (
                  <SelectGroup key={categoryName}>
                    <SelectLabel>{categoryName}</SelectLabel>
                    {items.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="appt-date">Date</Label>
              <Input
                id="appt-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 h-10"
              />
            </div>
            <div>
              <Label htmlFor="appt-time">Start time</Label>
              <Input
                id="appt-time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 h-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="appt-duration">Duration</Label>
            <Select
              value={String(durationMins)}
              onValueChange={(v) => setDurationMins(Number(v ?? 30))}
            >
              <SelectTrigger id="appt-duration" className="mt-1.5 h-10 w-full">
                <SelectValue>
                  {(value: string) => formatDuration(Number(value))}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {DURATION_OPTIONS.map((d) => (
                  <SelectItem key={d} value={String(d)}>
                    {formatDuration(d)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {clashes.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <p className="flex items-center gap-2 font-medium">
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                Overlaps {clashes.length === 1 ? "another booking" : "other bookings"}
              </p>
              <ul className="mt-1.5 space-y-0.5 pl-6">
                {clashes.map((c) => (
                  <li key={c.id}>
                    {c.contactName} · {formatTime(new Date(c.startAt))} (
                    {formatDuration(c.durationMins)})
                  </li>
                ))}
              </ul>
              <p className="mt-1.5 pl-6 text-xs">You can still save this booking.</p>
            </div>
          )}

          <div>
            <Label htmlFor="appt-staff">Seen by (optional)</Label>
            <Select value={assignedToId} onValueChange={(v) => setAssignedToId(v ?? "none")}>
              <SelectTrigger id="appt-staff" className="mt-1.5 h-10 w-full">
                <SelectValue>
                  {(value: string) =>
                    value === "none"
                      ? "Unassigned"
                      : (staff.find((m) => m.id === value)?.name ?? "Unassigned")
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {staff.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-secondary/30 p-3">
            <input
              type="checkbox"
              id="appt-followup"
              checked={isFollowUp}
              onChange={(e) => setIsFollowUp(e.target.checked)}
              className="size-4 cursor-pointer accent-primary"
            />
            <span className="text-sm">
              This is a follow-up visit
              <span className="block text-xs text-muted-foreground">
                Marks the booking as a return step rather than a first appointment.
              </span>
            </span>
          </label>

          <div>
            <Label htmlFor="appt-notes">Notes (optional)</Label>
            <Textarea
              id="appt-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="mt-1.5"
            />
          </div>

          <div className="mt-2 flex gap-2">
            <SheetClose
              render={<Button type="button" variant="outline" className="cursor-pointer" />}
            >
              Cancel
            </SheetClose>
            <Button
              type="submit"
              disabled={loading || !contactName || !contactPhone || !date || !time}
              className="flex-1 cursor-pointer rounded-full"
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {mode === "edit" ? "Save changes" : "Book"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
