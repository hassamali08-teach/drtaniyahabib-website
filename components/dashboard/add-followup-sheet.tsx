"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { addFollowUp } from "@/lib/actions/patients";

export function AddFollowUpSheet({
  patientId,
  treatments,
  nextSequenceLabel,
}: {
  patientId: string;
  treatments: { id: string; label: string }[];
  nextSequenceLabel: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [treatmentId, setTreatmentId] = React.useState<string>("none");
  const [notes, setNotes] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await addFollowUp(patientId, {
        date,
        treatmentId: treatmentId === "none" ? undefined : treatmentId,
        notes,
      });
      setOpen(false);
      setNotes("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button size="sm" variant="outline" className="cursor-pointer rounded-full" onClick={() => setOpen(true)}>
        <Plus className="size-3.5" aria-hidden="true" />
        Add Follow-up
      </Button>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">
            Add Follow-up
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          <p className="rounded-lg bg-secondary/40 px-3 py-2 text-sm text-muted-foreground">
            This will be recorded as the <strong>{nextSequenceLabel}</strong>{" "}
            for this patient.
          </p>
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}
          <div>
            <Label htmlFor="followup-date">Date</Label>
            <Input
              id="followup-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          {treatments.length > 0 && (
            <div>
              <Label htmlFor="followup-treatment">Related treatment (optional)</Label>
              <Select value={treatmentId} onValueChange={(v) => setTreatmentId(v ?? "none")}>
                <SelectTrigger id="followup-treatment" className="mt-1.5 h-10 w-full">
                  <SelectValue>
                    {(value: string) =>
                      value === "none"
                        ? "Not linked to a specific treatment"
                        : (treatments.find((t) => t.id === value)?.label ??
                          "Not linked to a specific treatment")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not linked to a specific treatment</SelectItem>
                  {treatments.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <Label htmlFor="followup-notes">Notes (optional)</Label>
            <Textarea
              id="followup-notes"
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
              disabled={loading}
              className="flex-1 cursor-pointer rounded-full"
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Save
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
