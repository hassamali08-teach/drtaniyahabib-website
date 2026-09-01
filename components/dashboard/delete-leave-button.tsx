"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { deleteStaffLeave } from "@/lib/actions/staff-leave";

export function DeleteLeaveButton({
  leaveId,
  staffId,
}: {
  leaveId: string;
  staffId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      disabled={loading}
      className="cursor-pointer text-muted-foreground hover:text-destructive"
      aria-label="Remove leave record"
      onClick={async () => {
        setLoading(true);
        try {
          await deleteStaffLeave(leaveId, staffId);
          router.refresh();
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <X className="size-3.5" aria-hidden="true" />
      )}
    </Button>
  );
}
