import type { Metadata } from "next";
import { Suspense } from "react";

import { PatientSignupForm } from "@/components/account/patient-signup-form";
import { LogoBadge } from "@/components/logo-mark";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

export default function PatientSignupPage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-16">
      <LogoBadge className="mb-6 size-14" />
      <Suspense>
        <PatientSignupForm />
      </Suspense>
    </div>
  );
}
