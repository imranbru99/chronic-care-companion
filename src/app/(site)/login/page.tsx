import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/auth-forms";
import { one } from "@/lib/format";
import { getSessionUser } from "@/server/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const query = await searchParams;
  const next = one(query.next) || "/dashboard";
  const safe = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: 640 }}>
      <PageIntro kicker="Sign in" title="Open your day log." lede="Use the email and password for this Steady Day install." />
      <LoginForm next={safe} />
      <div className="panel" style={{ marginTop: "1rem" }}>
        <h2>Demo accounts</h2>
        <p>Admin: admin@steadyday.test / Admin12345!</p>
        <p>Staff: staff@steadyday.test / Staff12345!</p>
        <p>Member: user@steadyday.test / User12345!</p>
        <p className="muted">The member log is seeded with a 5-day check-in streak.</p>
      </div>
      <p>
        No account yet? <Link href="/register">Create one</Link>.
      </p>
    </div>
  );
}
