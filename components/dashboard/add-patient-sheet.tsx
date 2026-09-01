"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { createPatient } from "@/lib/actions/patients";

export function AddPatientSheet() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [age, setAge] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const patientId = await createPatient({
        name,
        age: age ? Number(age) : undefined,
        phone,
      });
      setOpen(false);
      setName("");
      setAge("");
      setPhone("");
      router.push(`/dashboard/patients/${patientId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button className="cursor-pointer rounded-full" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden="true" />
        Add Patient
      </Button>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">Add Patient</SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}
          <div>
            <Label htmlFor="patient-name">Full name</Label>
            <Input
              id="patient-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="patient-age">Age (optional)</Label>
            <Input
              id="patient-age"
              type="number"
              min={0}
              max={130}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="patient-phone">Phone</Label>
            <Input
              id="patient-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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
              Create
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
