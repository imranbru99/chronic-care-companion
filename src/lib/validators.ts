import { isEnergy, type EnergyScore } from "@/lib/energy";
import { parseClock, parseDay, startOfDay, atTime } from "@/lib/dates";

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}

export function parseConditionStatus(value: FormDataEntryValue | null) {
  const status = String(value || "");
  if (status === "tracking" || status === "paused") return status;
  return null;
}

export function parseAppointmentStatus(value: FormDataEntryValue | null) {
  const status = String(value || "");
  if (status === "planned" || status === "kept" || status === "missed") return status;
  return null;
}

export type ConditionInput = {
  name: string;
  startedOn: Date | null;
  note: string;
  status: "tracking" | "paused";
};

export function parseCondition(formData: FormData): { ok: true; data: ConditionInput } | { ok: false; error: string } {
  const name = cleanText(formData.get("name"), 80);
  const note = cleanText(formData.get("note"), 800);
  const status = parseConditionStatus(formData.get("status"));
  const startedRaw = String(formData.get("startedOn") || "").trim();
  if (name.length < 2) return { ok: false, error: "Type the condition name you want to keep. Two characters at least." };
  if (!status) return { ok: false, error: "Choose tracking or paused." };
  let startedOn: Date | null = null;
  if (startedRaw) {
    startedOn = parseDay(startedRaw);
    if (!startedOn) return { ok: false, error: "The started date needs a real calendar day." };
    if (startedOn.getTime() > startOfDay(new Date()).getTime()) {
      return { ok: false, error: "The started date cannot sit in the future." };
    }
  }
  return { ok: true, data: { name, startedOn, note, status } };
}

export type CheckInInput = {
  day: Date;
  energy: EnergyScore;
  note: string;
  conditionId: string;
};

export function parseCheckIn(formData: FormData): { ok: true; data: CheckInInput } | { ok: false; error: string } {
  const day = parseDay(String(formData.get("day") || ""));
  const energy = Number(formData.get("energy"));
  const note = cleanText(formData.get("note"), 800);
  const conditionId = cleanText(formData.get("conditionId"), 40);
  if (!day) return { ok: false, error: "Choose the calendar day for this check-in." };
  if (day.getTime() > startOfDay(new Date()).getTime()) {
    return { ok: false, error: "A check-in cannot be dated in the future." };
  }
  if (!Number.isInteger(energy) || !isEnergy(energy)) {
    return { ok: false, error: "Energy is a whole number from 1 to 5." };
  }
  return { ok: true, data: { day, energy, note, conditionId } };
}

export type AppointmentInput = {
  title: string;
  startsAt: Date;
  place: string;
  note: string;
  status: "planned" | "kept" | "missed";
  conditionId: string;
};

export function parseAppointment(formData: FormData): { ok: true; data: AppointmentInput } | { ok: false; error: string } {
  const title = cleanText(formData.get("title"), 120);
  const place = cleanText(formData.get("place"), 160);
  const note = cleanText(formData.get("note"), 800);
  const status = parseAppointmentStatus(formData.get("status"));
  const day = parseDay(String(formData.get("day") || ""));
  const clock = parseClock(String(formData.get("time") || ""));
  const conditionId = cleanText(formData.get("conditionId"), 40);
  if (title.length < 2) return { ok: false, error: "Give the appointment a short title you will recognize." };
  if (!status) return { ok: false, error: "Choose planned, kept, or missed." };
  if (!day) return { ok: false, error: "Choose the appointment date." };
  if (!clock) return { ok: false, error: "Choose a time, using hours and minutes." };
  return { ok: true, data: { title, startsAt: atTime(day, clock.hours, clock.minutes), place, note, status, conditionId } };
}
