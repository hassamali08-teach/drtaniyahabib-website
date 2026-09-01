"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  createTimeSlot,
  updateTimeSlot,
  toggleTimeSlotActive,
  deleteTimeSlot,
} from "@/lib/actions/settings";

type SlotRow = {
  id: string;
  label: string;
  timeRange: string;
  active: boolean;
};

export function TimeSlotsManager({ slots }: { slots: SlotRow[] }) {
  const router = useRouter();
  const [sheet, setSheet] = React.useState<
    { mode: "create" } | { mode: "edit"; slot: SlotRow } | null
  >(null);

  function refresh() {
    router.refresh();
  }

  return (
    <div>
      <div className="flex justify-end">
        <Button className="cursor-pointer rounded-full" onClick={() => setSheet({ mode: "create" })}>
          <Plus className="size-4" aria-hidden="true" />
          Add Time Slot
        </Button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
        {slots.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">No time slots yet.</p>
        )}
        {slots.map((slot) => (
          <div
            key={slot.id}
            className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground">{slot.label}</p>
                <Badge variant={slot.active ? "secondary" : "outline"}>
                  {slot.active ? "Active" : "Hidden"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{slot.timeRange}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                variant="outline"
                size="icon-sm"
                className="cursor-pointer"
                onClick={() => setSheet({ mode: "edit", slot })}
                aria-label={`Edit ${slot.label}`}
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </Button>
              <ToggleButton slot={slot} onDone={refresh} />
              <DeleteButton slot={slot} onDone={refresh} />
            </div>
          </div>
        ))}
      </div>

      <SlotSheet state={sheet} onClose={() => setSheet(null)} onDone={refresh} />
    </div>
  );
}

function ToggleButton({ slot, onDone }: { slot: SlotRow; onDone: () => void }) {
  const [loading, setLoading] = React.useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={loading}
      className="cursor-pointer"
      onClick={async () => {
        setLoading(true);
        try {
          await toggleTimeSlotActive(slot.id, !slot.active);
          onDone();
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : slot.active ? (
        "Hide"
      ) : (
        "Show"
      )}
    </Button>
  );
}

function DeleteButton({ slot, onDone }: { slot: SlotRow; onDone: () => void }) {
  const [loading, setLoading] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <Button
          variant="destructive"
          size="sm"
          disabled={loading}
          className="cursor-pointer"
          onClick={async () => {
            setLoading(true);
            try {
              await deleteTimeSlot(slot.id);
              onDone();
            } finally {
              setLoading(false);
            }
          }}
        >
          Confirm
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer"
          onClick={() => setConfirming(false)}
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="outline"
      size="icon-sm"
      className="cursor-pointer text-destructive hover:bg-destructive/10"
      onClick={() => setConfirming(true)}
      aria-label={`Delete ${slot.label}`}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
    </Button>
  );
}

function SlotSheet({
  state,
  onClose,
  onDone,
}: {
  state: { mode: "create" } | { mode: "edit"; slot: SlotRow } | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [label, setLabel] = React.useState("");
  const [timeRange, setTimeRange] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (state?.mode === "edit") {
      setLabel(state.slot.label);
      setTimeRange(state.slot.timeRange);
    } else {
      setLabel("");
      setTimeRange("");
    }
    setError(null);
  }, [state]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (state?.mode === "edit") {
        await updateTimeSlot(state.slot.id, { label, timeRange });
      } else {
        await createTimeSlot({ label, timeRange });
      }
      onDone();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={!!state} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">
            {state?.mode === "edit" ? "Edit Time Slot" : "Add Time Slot"}
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}
          <div>
            <Label htmlFor="slot-label">Label</Label>
            <Input
              id="slot-label"
              required
              placeholder="Morning"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="slot-range">Time range</Label>
            <Input
              id="slot-range"
              required
              placeholder="9am – 12pm"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="mt-1.5 h-10"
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
