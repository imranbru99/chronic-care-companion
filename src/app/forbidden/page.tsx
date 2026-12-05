import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Steady Day</p>
      <h1>That action is not on your role</h1>
      <p className="lede">Staff cannot edit roles or delete accounts. Members stay inside their own log. Ask an admin if a permission is missing.</p>
      <Link className="btn" href="/dashboard">
        Back to your day
      </Link>
    </main>
  );
}
