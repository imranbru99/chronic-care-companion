import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params }: Props) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <p className="kicker">{job.status}</p>
      <h1>{job.type}</h1>
      <p>Attempts {job.attempts}. Run at {formatDayTime(job.runAt)}. Created by {job.createdBy?.name || "unknown"}.</p>
      <h2>Payload</h2>
      <pre className="panel">{job.payload}</pre>
      <h2>Result</h2>
      <p>{job.result || "No result stored."}</p>
      {job.lastError ? <p className="note-bad">{job.lastError}</p> : null}
    </>
  );
}
