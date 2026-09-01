"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { createStaffLeave } from "@/lib/actions/staff-leave";

export function AddLeaveSheet({ staffId }: { staffId: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [startDate, setStartDate] = React.useState(
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await createStaffLeave(staffId, { startDate, endDate, reason });
      setOpen(false);
      setReason("");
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
        Add Leave
      </Button>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">Add Leave Record</SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="leave-start">Start date</Label>
              <Input
                id="leave-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 h-10"
              />
            </div>
            <div>
              <Label htmlFor="leave-end">End date</Label>
              <Input
                id="leave-end"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1.5 h-10"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="leave-reason">Reason (optional)</Label>
            <Textarea
              id="leave-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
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
