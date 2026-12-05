import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function streakEnabled() {
  return (await getSetting("streakEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, studioLine] = await Promise.all([
    getSetting("companyName", "Steady Day"),
    getSetting("supportEmail", "hello@steadyday.test"),
    getSetting("studioLine", "A quiet log for the condition name you type."),
  ]);
  return { companyName, supportEmail, studioLine };
}
