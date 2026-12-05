import { energyLabel } from "@/lib/energy";

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function formatDayTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatEnergy(value: number) {
  return `${value} · ${energyLabel(value)}`;
}

export function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function statusLabel(status: string) {
  if (status === "tracking") return "Tracking";
  if (status === "paused") return "Paused";
  if (status === "planned") return "Planned";
  if (status === "kept") return "Kept";
  if (status === "missed") return "Missed";
  if (status === "pending") return "Pending";
  if (status === "processing") return "Processing";
  if (status === "completed") return "Completed";
  if (status === "failed") return "Failed";
  return status;
}
