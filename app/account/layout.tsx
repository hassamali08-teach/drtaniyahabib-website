import { auth } from "@/lib/auth";
import { AccountNav } from "@/components/account/account-nav";

/**
 * Wraps the patient area. The proxy already turns away anyone who isn't a
 * signed-in patient on the protected routes; this just adds the account bar
 * when there is one, and leaves the login and signup pages plain.
 */
export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const session = await auth();
  const patient = session?.user?.kind === "patient" ? session.user : null;

  return (
    <>
      {patient && <AccountNav name={patient.name ?? "there"} />}
      {children}
    </>
  );
}
