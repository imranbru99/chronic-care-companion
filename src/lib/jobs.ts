import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { streakEnabled } from "@/lib/settings";
import { consecutiveStreak } from "@/lib/streak";

const JOB_TYPE = "STREAK_COUNT";

export function streakPayload(userId: string) {
  return JSON.stringify({ userId });
}

export function parseStreakPayload(payload: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch {
    throw new Error("STREAK_COUNT payload is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || !("userId" in parsed) || typeof parsed.userId !== "string" || !parsed.userId) {
    throw new Error("STREAK_COUNT payload needs a userId.");
  }
  return { userId: parsed.userId };
}

export async function countStreakForUser(userId: string, actorId: string | null) {
  if (!(await streakEnabled())) {
    throw new Error("streakEnabled is off. Turn the flag on in settings before counting streaks.");
  }
  const person = await prisma.user.findUnique({ where: { id: userId } });
  if (!person || !person.active) throw new Error("That person is not available for a streak count.");

  const rows = await prisma.checkIn.findMany({ where: { userId }, select: { day: true } });
  const { count, through } = consecutiveStreak(rows.map((row) => isoDate(row.day)));
  await prisma.user.update({
    where: { id: userId },
    data: { streakCount: count, streakThrough: through },
  });

  if (person.notifyOnStreak) {
    const body = through
      ? `Your check-in streak is ${count} day${count === 1 ? "" : "s"}, through ${through}. This counts days with a check-in. It is not medical advice.`
      : "Your check-in streak is 0 days. A streak starts when a day has a check-in. It is not medical advice.";
    const recent = await prisma.notification.findFirst({
      where: { userId, title: "Streak counted", body },
      orderBy: { createdAt: "desc" },
    });
    if (!recent) {
      await prisma.notification.create({
        data: { userId, title: "Streak counted", body },
      });
    }
  }

  await writeAudit(
    actorId,
    "job.streak_count",
    "User",
    userId,
    `Stored streak ${count} through ${through || "none"} for ${person.email}.`,
  );
  return `Counted ${count} consecutive check-in day${count === 1 ? "" : "s"} for ${person.name}${through ? ` through ${through}` : ""}.`;
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== JOB_TYPE) throw new Error(`No handler is registered for job type ${type}.`);
  const parsed = parseStreakPayload(payload);
  return countStreakForUser(parsed.userId, actorId);
}

export async function enqueueStreakCount(userId: string, createdById: string | null) {
  const payload = streakPayload(userId);
  const pending = await prisma.job.findFirst({
    where: { type: JOB_TYPE, status: "pending", payload },
  });
  if (pending) return pending;
  return prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload,
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
