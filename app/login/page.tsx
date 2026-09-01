import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { LogoMark } from "@/components/logo-mark";

export const metadata: Metadata = {
  title: "Staff Login",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-16">
      <LogoMark className="mb-6 size-12 text-lg" />
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
