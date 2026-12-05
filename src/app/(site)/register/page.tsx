import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/auth-forms";
import { getSessionUser } from "@/server/session";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: 640 }}>
      <PageIntro
        kicker="Register"
        title="Open a personal day log."
        lede="A new account is a member. It can name a condition, check in, and save appointment dates. It cannot edit roles or other people."
      />
      <p className="disclaimer">
        <strong>Not medical advice.</strong> Creating an account does not start a treatment plan and does not change any medicine.
      </p>
      <RegisterForm />
      <p>
        Already registered? <Link href="/login">Sign in</Link>.
      </p>
    </div>
  );
}
