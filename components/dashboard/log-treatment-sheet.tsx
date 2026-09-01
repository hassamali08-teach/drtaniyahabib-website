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
import { logTreatment } from "@/lib/actions/patients";

type ServiceOption = { id: string; name: string; categoryName: string };

export function LogTreatmentSheet({
  patientId,
  services,
  staff,
  currentUserId,
}: {
  patientId: string;
  services: ServiceOption[];
  staff: { id: string; name: string }[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [serviceId, setServiceId] = React.useState("");
  const [performedById, setPerformedById] = React.useState(currentUserId);
  const [performedAt, setPerformedAt] = React.useState(
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = React.useState("");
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

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await logTreatment(patientId, { serviceId, performedById, performedAt, notes });
      setOpen(false);
      setServiceId("");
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
      <Button size="sm" className="cursor-pointer rounded-full" onClick={() => setOpen(true)}>
        <Plus className="size-3.5" aria-hidden="true" />
        Log Treatment
      </Button>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">Log Treatment</SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}
          <div>
            <Label htmlFor="treatment-service">Service</Label>
            <Select value={serviceId} onValueChange={(v) => setServiceId(v ?? "")}>
              <SelectTrigger id="treatment-service" className="mt-1.5 h-10 w-full">
                <SelectValue placeholder="Select a service">
                  {(value: string) =>
                    services.find((s) => s.id === value)?.name ?? "Select a service"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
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
          <div>
            <Label htmlFor="treatment-staff">Performed by</Label>
            <Select
              value={performedById}
              onValueChange={(v) => setPerformedById(v ?? currentUserId)}
            >
              <SelectTrigger id="treatment-staff" className="mt-1.5 h-10 w-full">
                <SelectValue>
                  {(value: string) => staff.find((m) => m.id === value)?.name ?? "Select staff"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {staff.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="treatment-date">Date performed</Label>
            <Input
              id="treatment-date"
              type="date"
              required
              value={performedAt}
              onChange={(e) => setPerformedAt(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="treatment-notes">Notes (optional)</Label>
            <Textarea
              id="treatment-notes"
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
              disabled={loading || !serviceId}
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
