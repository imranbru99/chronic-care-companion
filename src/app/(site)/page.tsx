import Link from "next/link";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, plans, quotes, posts] = await Promise.all([
    publicBrand(),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
  ]);
  const sample = [
    ["Mon", "3"],
    ["Tue", "4"],
    ["Wed", "2"],
    ["Thu", "4"],
    ["Fri", "3"],
    ["Sat", "—"],
    ["Sun", "—"],
  ];

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">{brand.companyName}</p>
          <h1>A steady day starts with the name you already use.</h1>
          <p className="lede">{brand.studioLine} Check in with energy from 1 to 5 and a short note. Keep the appointment dates you do not want to lose. A streak counts consecutive days that have a check-in.</p>
          <div className="disclaimer">
            <strong>Not medical advice.</strong> Steady Day does not change medicines or give treatment plans. It stores the words and dates you type.
          </div>
          <div className="actions">
            <Link className="btn" href="/register">
              Open a day log
            </Link>
            <Link className="btn btn-line" href="/how-it-works">
              See how a day is kept
            </Link>
          </div>
        </div>
        <aside className="sample-card">
          <p className="kicker">Sample ribbon</p>
          <p className="streak-num">5</p>
          <p>Consecutive days with a check-in. This card is an illustration, not a chart of health.</p>
          <ol className="ribbon" aria-label="Sample week">
            {sample.map(([label, energy]) => (
              <li key={label}>
                <span>{label}</span>
                <b>{energy}</b>
              </li>
            ))}
          </ol>
        </aside>
      </section>

      <section className="card-grid" style={{ marginTop: "1.5rem" }}>
        <article className="card">
          <h2>Name it</h2>
          <p>Type the condition name you use at home. Pause it when you are not tracking that name. The name is text, not a diagnosis from this app.</p>
        </article>
        <article className="card">
          <h2>Check in</h2>
          <p>One check-in per day. Energy is 1 to 5, plus a note in your own words. Missing a day ends the consecutive run. It does not erase older notes.</p>
        </article>
        <article className="card">
          <h2>Keep the date</h2>
          <p>Save an appointment title, place, and time. Mark it planned, kept, or missed afterward. The log does not tell you what to say in the room.</p>
        </article>
      </section>

      <section style={{ marginTop: "2.4rem" }}>
        <p className="kicker">Pricing</p>
        <h2>Quiet plans for one install</h2>
        <div className="plan-grid">
          {plans.map((plan) => (
            <article key={plan.id} className={plan.highlighted ? "card highlight" : "card"}>
              <h3>{plan.name}</h3>
              <p className="streak-num" style={{ fontSize: "2.4rem" }}>{plan.price}</p>
              <p className="muted">{plan.period}</p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p>
          <Link href="/pricing">Compare the full plans</Link>
        </p>
      </section>

      <section style={{ marginTop: "2rem" }}>
        <p className="kicker">From people using the log</p>
        <div className="card-grid">
          {quotes.map((quote) => (
            <blockquote key={quote.id} className="card">
              <p className="quote">{quote.quote}</p>
              <p>
                <strong>{quote.name}</strong>
                <br />
                <span className="muted">{quote.role}</span>
              </p>
            </blockquote>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "2rem", marginBottom: "1rem" }}>
        <p className="kicker">Journal</p>
        <h2>Notes on keeping a day</h2>
        <div className="card-grid">
          {posts.map((post) => (
            <article key={post.id} className="card">
              <h3>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h3>
              <p>{post.excerpt}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
