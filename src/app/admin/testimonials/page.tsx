import { SavedNote } from "@/components/bits";
import { TestimonialForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <p className="kicker">Quotes</p>
      <h1>Public quotes</h1>
      <SavedNote flag={one(query.saved)} text="Quote saved." />
      <SavedNote flag={one(query.deleted)} text="Quote removed." />
      <TestimonialForm />
      <div className="fields" style={{ marginTop: "1rem" }}>
        {rows.map((row) => (
          <section key={row.id} className="panel">
            <TestimonialForm item={row} />
            <form action={deleteTestimonial}>
              <input type="hidden" name="id" value={row.id} />
              <button className="btn btn-line" type="submit">Remove</button>
            </form>
          </section>
        ))}
      </div>
    </>
  );
}
