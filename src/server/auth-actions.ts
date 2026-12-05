"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/server/session";
import {
  landingPath,
  parseBounded,
  safeNext,
  textValue,
  validateEmail,
  validatePassword,
  validatePersonName,
} from "@/lib/validators";

function bounce(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

export async function loginAction(formData: FormData) {
  const email = textValue(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") || "");
  const nextPath = safeNext(textValue(formData.get("next")) || "/lane");
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !matches || !user.active) {
    await writeAudit(user?.id ?? null, "auth.login_failed", "User", user?.id ?? null, "Failed sign-in attempt.");
    const reason = user && !user.active ? "inactive" : "credentials";
    redirect(`/login?error=${reason}&next=${encodeURIComponent(nextPath)}`);
  }

  const token = await signSession({ sub: user.id, email: user.email, role: user.role.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.login", "User", user.id, `${user.email} signed in.`);
  redirect(landingPath(user.role.name, textValue(formData.get("next"))));
}

export async function registerAction(formData: FormData) {
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (validatePersonName(name)) bounce("/register", "name");
  if (validateEmail(email)) bounce("/register", "email");
  if (validatePassword(password)) bounce("/register", "password");
  if (password !== confirm) bounce("/register", "password-match");

  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) bounce("/register", "fields");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) bounce("/register", "taken");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      title: "Inspector",
      roleId: role.id,
    },
  });
  const token = await signSession({ sub: user.id, email: user.email, role: "USER" });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.register", "User", user.id, `${email} registered as an inspector.`);
  redirect("/lane?notice=registered");
}

export async function logoutAction() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  jar.delete(SESSION_COOKIE);
  if (token) {
    const { readSession } = await import("@/lib/auth");
    const session = await readSession(token);
    if (session) {
      await writeAudit(session.sub, "auth.logout", "User", session.sub, `${session.email} signed out.`);
    }
  }
  redirect("/");
}

export async function contactAction(formData: FormData) {
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const subject = textValue(formData.get("subject"));
  const message = textValue(formData.get("message"));
  if (validatePersonName(name)) bounce("/contact", "name");
  if (validateEmail(email)) bounce("/contact", "email");
  const subjectText = parseBounded(subject, 3, 120);
  const messageText = parseBounded(message, 10, 4000);
  if (!subjectText) bounce("/contact", "subject");
  if (!messageText) bounce("/contact", "message");
  const user = await getSessionUser();
  await prisma.contactMessage.create({
    data: { name, email, subject: subjectText, message: messageText, userId: user?.id },
  });
  await writeAudit(user?.id ?? null, "contact.create", "ContactMessage", null, `${email} wrote about ${subjectText}.`);
  redirect("/contact?notice=contact-sent");
}
