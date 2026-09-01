"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { convertLeadToPatient } from "@/lib/actions/patients";

export function ConvertToPatientButton({
  leadId,
  existingPatientId,
}: {
  leadId: string;
  existingPatientId?: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (existingPatientId) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="cursor-pointer rounded-full"
        nativeButton={false}
        render={<Link href={`/dashboard/patients/${existingPatientId}`} />}
      >
        View patient record
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Button>
    );
  }

  return (
    <div>
      <Button
        size="sm"
        disabled={loading}
        className="cursor-pointer rounded-full"
        onClick={async () => {
          setLoading(true);
          setError(null);
          try {
            const patientId = await convertLeadToPatient(leadId);
            router.push(`/dashboard/patients/${patientId}`);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
            setLoading(false);
          }
        }}
      >
        {loading ? (
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <UserPlus className="size-3.5" aria-hidden="true" />
        )}
        Convert to Patient
      </Button>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
