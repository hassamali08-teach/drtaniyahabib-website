"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { AlertCircle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerPatient } from "@/lib/actions/patient-auth";

export function PatientSignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account/book";

  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      await registerPatient({ name, phone, email, password });
      // Sign them straight in — no second form to fill.
      const res = await signIn("patient", { email, password, redirect: false });
      if (res?.error) {
        router.push("/account/login");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-sm"
    >
      <h1 className="font-heading text-2xl font-semibold text-foreground">Create an account</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Book visits, see what&apos;s coming up, and keep your history in one place.
      </p>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <div className="mt-6 space-y-4">
        <div>
          <Label htmlFor="su-name">Full name</Label>
          <Input id="su-name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11" />
        </div>
        <div>
          <Label htmlFor="su-phone">Phone</Label>
          <Input id="su-phone" type="tel" autoComplete="tel" required placeholder="+92 3XX XXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 h-11" />
          <p className="mt-1 text-xs text-muted-foreground">
            If you&apos;ve visited before, use the number the clinic has for you and we&apos;ll link your history.
          </p>
        </div>
        <div>
          <Label htmlFor="su-email">Email</Label>
          <Input id="su-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-11" />
        </div>
        <div>
          <Label htmlFor="su-password">Password</Label>
          <Input id="su-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 h-11" />
        </div>
        <div>
          <Label htmlFor="su-confirm">Confirm password</Label>
          <Input id="su-confirm" type="password" autoComplete="new-password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-1.5 h-11" />
        </div>
      </div>

      <Button type="submit" size="lg" disabled={loading} className="mt-6 w-full cursor-pointer rounded-full">
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Creating your account…
          </>
        ) : (
          "Create account"
        )}
      </Button>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have one?{" "}
        <Link href="/account/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
