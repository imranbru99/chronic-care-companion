import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/session";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/dates";
import { energyLabel } from "@/lib/energy";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const where: Prisma.CheckInWhereInput = {};
  if (scope === "all") {
    if (!can(user, "export.data")) return new NextResponse("Not allowed", { status: 403 });
  } else {
    where.userId = user.id;
  }
  const rows = await prisma.checkIn.findMany({
    where,
    include: { user: { select: { name: true, email: true } }, condition: { select: { name: true } } },
    orderBy: [{ day: "desc" }],
  });
  const csv = toCsv([
    ["day", "energy", "energy_label", "note", "condition", "person", "email"],
    ...rows.map((row) => [
      isoDate(row.day),
      row.energy,
      energyLabel(row.energy),
      row.note,
      row.condition?.name || "",
      row.user.name,
      row.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="steadyday-check-ins.csv"',
    },
  });
}
