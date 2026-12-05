"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { flagOn, textValue, validatePassword, validatePersonName, validatePhone, validateTitle } from "@/lib/validators";
import { requireUser } from "@/server/session";

function fail(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

export async function updateProfileAction(formData: FormData) {
  const actor = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const title = textValue(formData.get("title"));
  if (validatePersonName(name)) fail("/profile", "name");
  if (validatePhone(phone)) fail("/profile", "phone");
  if (validateTitle(title)) fail("/profile", "title");
  await prisma.user.update({ where: { id: actor.id }, data: { name, phone, title } });
  await writeAudit(actor.id, "profile.update", "User", actor.id, `${actor.email} updated profile.`);
  redirect("/profile?notice=profile-saved");
}

export async function changePasswordAction(formData: FormData) {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  const confirm = String(formData.get("confirm") || "");
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) fail("/profile", "missing");
  const matches = await bcrypt.compare(current, user.passwordHash);
  if (!matches) fail("/profile", "current-password");
  if (validatePassword(next)) fail("/profile", "password");
  if (next !== confirm) fail("/profile", "password-match");
  await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  await writeAudit(actor.id, "profile.password", "User", actor.id, `${actor.email} changed password.`);
  redirect("/profile?notice=password-saved");
}

export async function updatePreferencesAction(formData: FormData) {
  const actor = await requireUser();
  const notifyOnFail = flagOn(formData, "notifyOnFail");
  await prisma.user.update({ where: { id: actor.id }, data: { notifyOnFail } });
  await writeAudit(actor.id, "profile.preferences", "User", actor.id, `Fail notices ${notifyOnFail ? "on" : "off"}.`);
  redirect("/preferences?notice=preferences-saved");
}

export async function markOwnNoticeReadAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const all = formData.get("all") === "yes";
  if (all) {
    await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
    redirect("/notifications?notice=notices-read");
  }
  const row = await prisma.notification.findFirst({ where: { id, userId: actor.id } });
  if (!row) fail("/notifications", "missing");
  await prisma.notification.update({ where: { id: row.id }, data: { read: true } });
  redirect("/notifications?notice=notice-read");
}
