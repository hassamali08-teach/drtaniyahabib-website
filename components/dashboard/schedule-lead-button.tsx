"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CalendarPlus, Loader2 } from "lucide-react";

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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { scheduleFromLead } from "@/lib/actions/appointments";
import { DURATION_OPTIONS } from "@/lib/validation/schedule-schema";
import { formatDuration } from "@/lib/dashboard-utils";

/**
 * Turns an enquiry into a booking with a real clock time. The lead itself
 * only ever captured "morning"/"afternoon", so the slot is shown as a hint
 * while the front desk picks the actual time.
 */
export function ScheduleLeadButton({
  leadId,
  timeSlotHint,
  defaultDate,
  defaultTime,
  existingAppointmentId,
}: {
  leadId: string;
  timeSlotHint?: string;
  defaultDate: string;
  defaultTime: string;
  existingAppointmentId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState(defaultDate);
  const [time, setTime] = React.useState(defaultTime);
  const [durationMins, setDurationMins] = React.useState(30);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  if (existingAppointmentId) {
    return (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        className="cursor-pointer rounded-full"
        render={<a href={`/dashboard/appointments/${existingAppointmentId}`} />}
      >
        <CalendarPlus className="size-3.5" aria-hidden="true" />
        View appointment
      </Button>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { id } = await scheduleFromLead(leadId, { date, time, durationMins });
      setOpen(false);
      router.push(`/dashboard/appointments/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        variant="outline"
        size="sm"
        className="cursor-pointer rounded-full"
        onClick={() => setOpen(true)}
      >
        <CalendarPlus className="size-3.5" aria-hidden="true" />
        Schedule
      </Button>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">Schedule Appointment</SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          {timeSlotHint && (
            <p className="rounded-lg bg-secondary/40 px-3 py-2 text-sm text-muted-foreground">
              They asked for{" "}
              <strong className="capitalize text-foreground">{timeSlotHint}</strong>.
              Pick the exact time below.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="sched-date">Date</Label>
              <Input
                id="sched-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 h-10"
              />
            </div>
            <div>
              <Label htmlFor="sched-time">Start time</Label>
              <Input
                id="sched-time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 h-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="sched-duration">Duration</Label>
            <Select
              value={String(durationMins)}
              onValueChange={(v) => setDurationMins(Number(v ?? 30))}
            >
              <SelectTrigger id="sched-duration" className="mt-1.5 h-10 w-full">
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

          <p className="text-xs text-muted-foreground">
            Booking this also moves the enquiry to Confirmed.
          </p>

          <div className="mt-2 flex gap-2">
            <SheetClose
              render={<Button type="button" variant="outline" className="cursor-pointer" />}
            >
              Cancel
            </SheetClose>
            <Button
              type="submit"
              disabled={loading || !date || !time}
              className="flex-1 cursor-pointer rounded-full"
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Book
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
