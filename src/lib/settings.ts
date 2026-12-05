import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function inspectEnabled() {
  return (await getSetting("inspectEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, plantName] = await Promise.all([
    getSetting("companyName", "Inspect Lane"),
    getSetting("supportEmail", "me@imrandev.bd"),
    getSetting("plantName", "North Shed"),
  ]);
  return { companyName, supportEmail, plantName };
}
