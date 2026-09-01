"use client";

import * as React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updatePatientNotes } from "@/lib/actions/patients";

export function PatientNotesEditor({
  patientId,
  initialNotes,
}: {
  patientId: string;
  initialNotes: string;
}) {
  const [value, setValue] = React.useState(initialNotes);
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [error, setError] = React.useState<string | null>(null);

  async function onSave() {
    setStatus("saving");
    setError(null);
    try {
      await updatePatientNotes(patientId, value);
      setStatus("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <div>
      <Textarea
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setStatus("idle");
        }}
        placeholder="Write detailed consultation and treatment notes here…"
        className="min-h-[60vh] resize-y text-base leading-relaxed"
      />
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <div className="mt-4 flex items-center gap-3">
        <Button
          onClick={onSave}
          disabled={status === "saving"}
          className="cursor-pointer rounded-full px-8"
        >
          {status === "saving" && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          Save notes
        </Button>
        {status === "saved" && (
          <span className="flex items-center gap-1.5 text-sm text-primary">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Saved
          </span>
        )}
      </div>
    </div>
  );
}
