import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/session";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { toCsv } from "@/lib/csv";
import { formatDayTime } from "@/lib/format";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const where: Prisma.AppointmentWhereInput = {};
  if (scope === "all") {
    if (!can(user, "export.data")) return new NextResponse("Not allowed", { status: 403 });
  } else {
    where.userId = user.id;
  }
  const rows = await prisma.appointment.findMany({
    where,
    include: { user: { select: { name: true, email: true } }, condition: { select: { name: true } } },
    orderBy: { startsAt: "asc" },
  });
  const csv = toCsv([
    ["starts_at", "title", "place", "status", "note", "condition", "person", "email"],
    ...rows.map((row) => [
      formatDayTime(row.startsAt),
      row.title,
      row.place,
      row.status,
      row.note,
      row.condition?.name || "",
      row.user.name,
      row.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="steadyday-appointments.csv"',
    },
  });
}
