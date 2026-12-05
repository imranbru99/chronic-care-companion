import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";

const PUBLIC = [
  ["/about", "About"],
  ["/how-it-works", "How it works"],
  ["/features", "Features"],
  ["/pricing", "Pricing"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand">
      <span className="leaf" aria-hidden="true" />
      <strong>Steady Day</strong>
    </Link>
  );
}

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Logo />
        <nav className="public-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/dashboard">
              Your day
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <p style={{ maxWidth: "38rem", margin: 0 }}>
          Steady Day is not medical advice. It does not change medicines or give treatment plans. Software contact: Imran
          Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Studio mail: {supportEmail}.
        </p>
        <nav className="footer-nav" aria-label="Footer">
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/accessibility">Access</Link>
          <Link href="/energy">Energy scale</Link>
          <Link href="/rhythm">A sample day</Link>
          <a href="https://github.com/imranbru99">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}

const DESK = [
  ["/dashboard", "Dashboard"],
  ["/today", "Today"],
  ["/conditions", "Conditions"],
  ["/check-ins", "Check-ins"],
  ["/check-ins/new", "New check-in"],
  ["/appointments", "Appointments"],
  ["/streak", "Streak"],
  ["/calendar", "Calendar"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Preferences"],
] as const;

function current(path: string, href: string, hrefs: readonly string[]) {
  if (path === href) return true;
  if (!path.startsWith(`${href}/`)) return false;
  return !hrefs.some((other) => other !== href && other.length > href.length && (path === other || path.startsWith(`${other}/`)));
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  const hrefs = DESK.map(([href]) => href);
  return (
    <div className="desk">
      <aside className="side">
        <Logo href="/dashboard" />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p className="muted" style={{ margin: 0 }}>{user.role}</p>
        <nav aria-label="Day log">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href, hrefs) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin">
              Studio
            </Link>
          ) : null}
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="btn btn-line" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="sheet">
        <div className="sheet-pad">
          <p className="disclaimer">
            Steady Day is not medical advice. It does not change medicines or give treatment plans. Energy, notes, and
            dates are records you keep.
          </p>
          <div id="main">{children}</div>
        </div>
      </div>
    </div>
  );
}

const ADMIN = [
  ["/admin", "Overview"],
  ["/admin/streaks", "Streaks"],
  ["/admin/conditions", "Conditions"],
  ["/admin/check-ins", "Check-ins"],
  ["/admin/appointments", "Appointments"],
  ["/admin/users", "Accounts"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/audit", "Audit"],
  ["/admin/jobs", "Jobs"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/notifications", "Notices"],
  ["/admin/contacts", "Messages"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Pricing"],
  ["/admin/media", "Media"],
  ["/admin/export", "CSV"],
] as const;

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  const hrefs = ADMIN.map(([href]) => href);
  return (
    <div className="studio">
      <aside className="side studio-side">
        <Logo href="/admin" />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p style={{ margin: 0, opacity: 0.8 }}>{user.role}</p>
        <nav aria-label="Studio">
          {ADMIN.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href, hrefs) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          <Link className="nav-link" href="/dashboard">
            Day log
          </Link>
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="btn btn-line" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div>
        <div className="band">
          <span>Studio desk</span>
          <span>No treatment plans. No medicine changes.</span>
        </div>
        <div className="sheet-pad" id="main">
          {children}
        </div>
      </div>
    </div>
  );
}
