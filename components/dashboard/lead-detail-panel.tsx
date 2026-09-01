"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { LeadStatus } from "@prisma/client";
import { Loader2, Send } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updateLeadStatus, assignLead, addLeadNote } from "@/lib/actions/leads";

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function LeadDetailPanel({
  leadId,
  status,
  assignedToId,
  staff,
  notes,
}: {
  leadId: string;
  status: LeadStatus;
  assignedToId: string | null;
  staff: { id: string; name: string }[];
  notes: { id: string; body: string; createdAt: Date; author: { name: string } }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [noteBody, setNoteBody] = React.useState("");
  const [noteSubmitting, setNoteSubmitting] = React.useState(false);

  function onStatusChange(value: string | null) {
    if (!value) return;
    startTransition(async () => {
      await updateLeadStatus(leadId, value as LeadStatus);
      router.refresh();
    });
  }

  function onAssignChange(value: string | null) {
    startTransition(async () => {
      await assignLead(leadId, !value || value === "unassigned" ? null : value);
      router.refresh();
    });
  }

  async function onAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteBody.trim()) return;
    setNoteSubmitting(true);
    try {
      await addLeadNote(leadId, noteBody);
      setNoteBody("");
      router.refresh();
    } finally {
      setNoteSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Status</h2>
        <Select value={status} onValueChange={onStatusChange} disabled={isPending}>
          <SelectTrigger className="mt-2 h-10 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <h2 className="mt-5 text-sm font-semibold text-foreground">Assigned to</h2>
        <Select
          value={assignedToId ?? "unassigned"}
          onValueChange={onAssignChange}
          disabled={isPending}
        >
          <SelectTrigger className="mt-2 h-10 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {staff.map((member) => (
              <SelectItem key={member.id} value={member.id}>
                {member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Internal notes</h2>
        <p className="text-xs text-muted-foreground">
          Only visible to staff — never shared with the patient.
        </p>

        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
          {notes.length === 0 && (
            <p className="text-sm text-muted-foreground">No notes yet.</p>
          )}
          {notes.map((note) => (
            <div key={note.id} className="rounded-xl bg-secondary/40 p-3">
              <p className="text-sm text-foreground">{note.body}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {note.author.name} ·{" "}
                {note.createdAt.toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            </div>
          ))}
        </div>

        <form onSubmit={onAddNote} className="mt-4 flex flex-col gap-2">
          <Textarea
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder="Add an internal note…"
            rows={2}
          />
          <Button
            type="submit"
            size="sm"
            disabled={noteSubmitting || !noteBody.trim()}
            className="cursor-pointer self-end rounded-full"
          >
            {noteSubmitting ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-3.5" aria-hidden="true" />
            )}
            Add note
          </Button>
        </form>
      </div>
    </div>
  );
}
