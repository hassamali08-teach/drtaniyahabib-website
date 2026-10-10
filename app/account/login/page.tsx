import type { Metadata } from "next";
import { Suspense } from "react";

import { PatientLoginForm } from "@/components/account/patient-login-form";
import { LogoBadge } from "@/components/logo-mark";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function PatientLoginPage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-16">
      <LogoBadge className="mb-6 size-14" />
      <Suspense>
        <PatientLoginForm />
      </Suspense>
    </div>
  );
}
