import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <AuthSessionProvider>
      <div className="flex min-h-screen bg-secondary/20">
        <div className="print:hidden">
          <DashboardSidebar
          user={{
              name: session.user.name ?? "Staff",
              email: session.user.email ?? "",
              role: session.user.role ?? "STAFF",
            }}
          />
        </div>
        <main className="flex-1 overflow-x-hidden px-6 py-8 sm:px-10 print:p-0">
          {children}
        </main>
      </div>
    </AuthSessionProvider>
  );
}
