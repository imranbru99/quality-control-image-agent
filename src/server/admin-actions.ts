"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueLotDecision, processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import {
  flagOn,
  parseBounded,
  parseSortOrder,
  textValue,
  validateEmail,
  validateMediaPath,
  validatePassword,
  validatePersonName,
  validatePhone,
  validateSlug,
  validateTitle,
} from "@/lib/validators";
import { requirePermission, requireStaff } from "@/server/session";

function fail(path: string, code: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}error=${code}`);
}

function done(path: string, code: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}notice=${code}`);
}

export async function createUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const title = textValue(formData.get("title"));
  const password = String(formData.get("password") || "");
  const roleId = textValue(formData.get("roleId"));
  const active = flagOn(formData, "active");
  const notifyOnFail = flagOn(formData, "notifyOnFail");
  if (validatePersonName(name)) fail("/admin/users/new", "name");
  if (validateEmail(email)) fail("/admin/users/new", "email");
  if (validatePhone(phone)) fail("/admin/users/new", "phone");
  if (validateTitle(title)) fail("/admin/users/new", "title");
  if (validatePassword(password)) fail("/admin/users/new", "password");
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) fail("/admin/users/new", "role");
  if (actor.role !== "ADMIN" && role.name === "ADMIN") fail("/admin/users/new", "admin-locked");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) fail("/admin/users/new", "taken");
  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      title,
      active,
      notifyOnFail,
      roleId: role.id,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", user.id, `${email} created as ${role.name}.`);
  done(`/admin/users/${user.id}`, "user-created");
}

export async function updateUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("userId"));
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) fail("/admin/users", "missing");
  const back = `/admin/users/${target.id}`;
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const title = textValue(formData.get("title"));
  const password = String(formData.get("password") || "");
  const roleId = textValue(formData.get("roleId"));
  const active = flagOn(formData, "active");
  const notifyOnFail = flagOn(formData, "notifyOnFail");
  if (validatePersonName(name)) fail(back, "name");
  if (validateEmail(email)) fail(back, "email");
  if (validatePhone(phone)) fail(back, "phone");
  if (validateTitle(title)) fail(back, "title");
  if (password && validatePassword(password)) fail(back, "password");
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) fail(back, "role");
  if (actor.role !== "ADMIN" && (target.role.name === "ADMIN" || role.name === "ADMIN")) fail(back, "admin-locked");
  if (actor.id === target.id && role.id !== target.roleId) fail(back, "self");
  const clash = await prisma.user.findFirst({ where: { email, NOT: { id: target.id } } });
  if (clash) fail(back, "taken");

  const wasLastAdmin =
    target.role.name === "ADMIN" && target.active && (!active || role.name !== "ADMIN");
  if (wasLastAdmin) {
    const others = await prisma.user.count({
      where: { active: true, role: { name: "ADMIN" }, NOT: { id: target.id } },
    });
    if (others === 0) fail(back, "last-admin");
  }

  await prisma.user.update({
    where: { id: target.id },
    data: {
      name,
      email,
      phone,
      title,
      active,
      notifyOnFail,
      roleId: role.id,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(actor.id, "user.update", "User", target.id, `${email} updated. Role ${role.name}. Active ${active}.`);
  done(back, "user-saved");
}

export async function deleteUserAction(formData: FormData) {
  const actor = await requirePermission("users.delete");
  const id = textValue(formData.get("userId"));
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) fail("/admin/users", "missing");
  if (target.id === actor.id) fail(`/admin/users/${target.id}`, "self");
  if (target.role.name === "ADMIN") {
    const others = await prisma.user.count({
      where: { active: true, role: { name: "ADMIN" }, NOT: { id: target.id } },
    });
    if (others === 0) fail(`/admin/users/${target.id}`, "last-admin");
  }
  const holding = await prisma.lot.count({ where: { inspectorId: target.id } });
  if (holding > 0) fail(`/admin/users/${target.id}`, "holding");
  await prisma.user.delete({ where: { id: target.id } });
  await writeAudit(actor.id, "user.delete", "User", target.id, `${target.email} deleted.`);
  done("/admin/users", "user-deleted");
}

export async function updateRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = textValue(formData.get("roleId"));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) fail("/admin/roles", "missing");
  if (role.name === "ADMIN") fail(`/admin/roles/${role.id}`, "admin-role");
  const description = parseBounded(textValue(formData.get("description")), 8, 400);
  if (!description) fail(`/admin/roles/${role.id}`, "fields");
  const keys = formData.getAll("permission").map(String);
  const allowedKeys =
    role.name === "STAFF" ? keys.filter((key) => key !== "users.delete" && key !== "roles.write") : keys;
  const permissions = await prisma.permission.findMany({ where: { key: { in: allowedKeys } } });
  await prisma.$transaction([
    prisma.role.update({ where: { id: role.id }, data: { description } }),
    prisma.rolePermission.deleteMany({ where: { roleId: role.id } }),
    prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
    }),
  ]);
  await writeAudit(actor.id, "role.update", "Role", role.id, `${role.name} now holds ${permissions.length} permissions.`);
  done(`/admin/roles/${role.id}`, "role-saved");
}

export async function updateSettingsAction(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = parseBounded(textValue(formData.get("companyName")), 2, 80);
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const plantName = parseBounded(textValue(formData.get("plantName")), 2, 80);
  if (!companyName || !plantName || validateEmail(supportEmail)) fail("/admin/settings", "setting");
  const inspectFlag = flagOn(formData, "inspectEnabled") ? "true" : "false";
  const pairs = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["plantName", plantName],
    ["inspectEnabled", inspectFlag],
  ] as const;
  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `inspectEnabled=${inspectFlag}. Plant ${plantName}.`);
  done("/admin/settings", "settings-saved");
}

export async function savePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("postId"));
  const title = parseBounded(textValue(formData.get("title")), 3, 140);
  const slug = textValue(formData.get("slug")).toLowerCase();
  const excerpt = parseBounded(textValue(formData.get("excerpt")), 10, 280);
  const content = parseBounded(textValue(formData.get("content")), 40, 20000);
  const authorName = parseBounded(textValue(formData.get("authorName")), 2, 80);
  const published = flagOn(formData, "published");
  const back = id ? `/admin/blog/${id}` : "/admin/blog/new";
  if (!title) fail(back, "title");
  if (validateSlug(slug)) fail(back, "slug");
  if (!excerpt) fail(back, "excerpt");
  if (!content) fail(back, "content");
  if (!authorName) fail(back, "name");
  const clash = await prisma.blogPost.findFirst({ where: id ? { slug, NOT: { id } } : { slug } });
  if (clash) fail(back, "slug-taken");
  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) fail("/admin/blog", "missing");
    await prisma.blogPost.update({
      where: { id },
      data: { title, slug, excerpt, content, authorName, published },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `${slug} saved. Published ${published}.`);
    done(`/admin/blog/${id}`, "post-saved");
  }
  const post = await prisma.blogPost.create({
    data: { title, slug, excerpt, content, authorName, published },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", post.id, `${slug} created.`);
  done(`/admin/blog/${post.id}`, "post-created");
}

export async function deletePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("postId"));
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) fail("/admin/blog", "missing");
  await prisma.blogPost.delete({ where: { id: post.id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", post.id, `${post.slug} deleted.`);
  done("/admin/blog", "post-deleted");
}

export async function saveTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = parseBounded(textValue(formData.get("name")), 2, 80);
  const role = parseBounded(textValue(formData.get("role")), 2, 80);
  const quote = parseBounded(textValue(formData.get("quote")), 12, 500);
  const sortOrder = parseSortOrder(textValue(formData.get("sortOrder")) || "0");
  const published = flagOn(formData, "published");
  if (!name || !role || !quote || sortOrder == null) fail("/admin/testimonials", "quote");
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, sortOrder, published } });
  } else {
    await prisma.testimonial.create({ data: { name, role, quote, sortOrder, published } });
  }
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, `${name} quote saved.`);
  done("/admin/testimonials", "quote-saved");
}

export async function deleteTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Testimonial removed.");
  done("/admin/testimonials", "quote-deleted");
}

export async function savePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = parseBounded(textValue(formData.get("name")), 2, 40);
  const price = parseBounded(textValue(formData.get("price")), 1, 20);
  const period = parseBounded(textValue(formData.get("period")), 1, 40);
  const description = parseBounded(textValue(formData.get("description")), 8, 240);
  const features = parseBounded(textValue(formData.get("features")), 4, 1000);
  const sortOrder = parseSortOrder(textValue(formData.get("sortOrder")) || "0");
  const highlighted = flagOn(formData, "highlighted");
  if (!name || !price || !period || !description || !features || sortOrder == null) fail("/admin/pricing", "plan");
  if (id) {
    await prisma.pricingPlan.update({
      where: { id },
      data: { name, price, period, description, features, sortOrder, highlighted },
    });
  } else {
    await prisma.pricingPlan.create({
      data: { name, price, period, description, features, sortOrder, highlighted },
    });
  }
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, `${name} plan saved.`);
  done("/admin/pricing", "plan-saved");
}

export async function deletePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Plan removed.");
  done("/admin/pricing", "plan-deleted");
}

export async function saveMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = parseBounded(textValue(formData.get("name")), 2, 80);
  const path = textValue(formData.get("path"));
  const mime = parseBounded(textValue(formData.get("mime")), 3, 80);
  const note = textValue(formData.get("note")).slice(0, 300);
  if (!name || !mime || !validateMediaPath(path)) fail("/admin/media", "media");
  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data: { name, path, mime, note } });
  } else {
    await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  }
  await writeAudit(actor.id, "media.save", "MediaAsset", id || null, `${name} registered at ${path}.`);
  done("/admin/media", "media-saved");
}

export async function deleteMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Media row removed.");
  done("/admin/media", "media-deleted");
}

export async function deleteMessageAction(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = textValue(formData.get("id"));
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "message.delete", "ContactMessage", id, "Contact message removed.");
  done("/admin/messages", "message-deleted");
}

export async function markNoticeReadAction(formData: FormData) {
  const actor = await requirePermission("notifications.read");
  const id = textValue(formData.get("id"));
  if (formData.get("all") === "yes") {
    await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
    await writeAudit(actor.id, "notice.read_all", "Notification", null, "All notices marked read.");
    done("/admin/notifications", "notices-read");
  }
  await prisma.notification.update({ where: { id }, data: { read: true } });
  await writeAudit(actor.id, "notice.read", "Notification", id, "Notice marked read.");
  done("/admin/notifications", "notice-read");
}

export async function processJobsAction() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "jobs.process",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  redirect(
    `/admin/jobs?notice=jobs-ran&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`,
  );
}

export async function enqueueFromAdminAction(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const code = textValue(formData.get("code")).toUpperCase();
  const lot = await prisma.lot.findUnique({ where: { code } });
  if (!lot) fail("/admin/jobs", "job");
  await enqueueLotDecision(lot.id, actor.id);
  await writeAudit(actor.id, "lot.enqueue", "Lot", lot.id, `${lot.code} queued from the jobs desk.`);
  done("/admin/jobs", "decision-queued");
}

export async function assertCan(permission: string) {
  const actor = await requireStaff();
  if (!can(actor, permission)) redirect("/forbidden");
  return actor;
}
