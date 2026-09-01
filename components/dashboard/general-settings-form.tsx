"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateClinicSettings } from "@/lib/actions/settings";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type ClinicSettingsInput = {
  phone: string;
  whatsappPhone: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  openTime: string;
  closeTime: string;
  workingDays: string[];
};

export function GeneralSettingsForm({
  initial,
}: {
  initial: ClinicSettingsInput;
}) {
  const [values, setValues] = React.useState(initial);
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [error, setError] = React.useState<string | null>(null);

  function set<K extends keyof ClinicSettingsInput>(key: K, value: ClinicSettingsInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setStatus("idle");
  }

  function toggleDay(day: string) {
    set(
      "workingDays",
      values.workingDays.includes(day)
        ? values.workingDays.filter((d) => d !== day)
        : [...values.workingDays, day]
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setError(null);
    try {
      await updateClinicSettings(values);
      setStatus("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Contact</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="whatsapp">WhatsApp number</Label>
            <Input
              id="whatsapp"
              value={values.whatsappPhone}
              onChange={(e) => set("whatsappPhone", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Social links</h2>
        <div className="mt-4 space-y-4">
          <div>
            <Label htmlFor="instagram">Instagram URL</Label>
            <Input
              id="instagram"
              value={values.instagramUrl}
              onChange={(e) => set("instagramUrl", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="facebook">Facebook URL</Label>
            <Input
              id="facebook"
              value={values.facebookUrl}
              onChange={(e) => set("facebookUrl", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="tiktok">TikTok URL</Label>
            <Input
              id="tiktok"
              value={values.tiktokUrl}
              onChange={(e) => set("tiktokUrl", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Working hours</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {DAYS.map((day) => {
            const active = values.workingDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-input text-muted-foreground hover:bg-accent/50"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="openTime">Opens</Label>
            <Input
              id="openTime"
              type="time"
              value={values.openTime}
              onChange={(e) => set("openTime", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="closeTime">Closes</Label>
            <Input
              id="closeTime"
              type="time"
              value={values.closeTime}
              onChange={(e) => set("closeTime", e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button
          type="submit"
          disabled={status === "saving"}
          className="cursor-pointer rounded-full px-8"
        >
          {status === "saving" && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          Save changes
        </Button>
        {status === "saved" && (
          <span className="flex items-center gap-1.5 text-sm text-primary">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Saved
          </span>
        )}
      </div>
    </form>
  );
}
