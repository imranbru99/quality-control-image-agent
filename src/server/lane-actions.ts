"use server";

import { redirect } from "next/navigation";
import { canDecideLot, canWriteAllLots, canWriteLot, resolveInspectorId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { DEFAULT_CHECKS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { enqueueLotDecision } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import {
  parseIntIn,
  safeReturn,
  textValue,
  validateCheckName,
  validateCheckResult,
  validateFilename,
  validateLotCode,
  validateNotes,
  validatePhotoNote,
  validateProduct,
  validateSku,
  validateStation,
} from "@/lib/validators";
import { requireUser } from "@/server/session";

function fail(path: string, code: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}error=${code}`);
}

function done(path: string, code: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}notice=${code}`);
}

async function writableLot(id: string) {
  const actor = await requireUser();
  const lot = await prisma.lot.findUnique({ where: { id }, include: { checks: true, photos: true } });
  if (!lot) return { actor, lot: null as null };
  if (!canWriteLot(actor, lot.inspectorId)) redirect("/forbidden");
  return { actor, lot };
}

export async function createLotAction(formData: FormData) {
  const actor = await requireUser();
  if (!can(actor, "lots.write.own") && !can(actor, "lots.write.all")) redirect("/forbidden");
  const back = safeReturn(textValue(formData.get("returnTo")), "/lots/new");
  const code = textValue(formData.get("code")).toUpperCase();
  const product = textValue(formData.get("product"));
  const sku = textValue(formData.get("sku")).toUpperCase();
  const station = textValue(formData.get("station"));
  const quantity = parseIntIn(textValue(formData.get("quantity")), 1, 1_000_000);
  const notes = textValue(formData.get("notes"));
  if (validateLotCode(code)) fail(back, "code");
  if (validateProduct(product)) fail(back, "product");
  if (validateSku(sku)) fail(back, "sku");
  if (validateStation(station)) fail(back, "station");
  if (quantity == null) fail(back, "quantity");
  if (validateNotes(notes)) fail(back, "notes");
  const inspectorId = await resolveInspectorId(actor, textValue(formData.get("inspectorId")));
  if (!inspectorId) fail(back, "inspector");
  const existing = await prisma.lot.findUnique({ where: { code } });
  if (existing) fail(back, "code-taken");

  const lot = await prisma.lot.create({
    data: {
      code,
      product,
      sku,
      station,
      quantity,
      notes,
      status: "open",
      inspectorId,
      checks: {
        create: DEFAULT_CHECKS.map((name, index) => ({
          name,
          result: "na",
          required: true,
          sortOrder: index,
        })),
      },
    },
  });
  await writeAudit(actor.id, "lot.create", "Lot", lot.id, `${code} opened for ${product} at ${station}.`);
  const dest = back.startsWith("/admin") ? `/admin/lots/${lot.id}` : `/lots/${lot.id}`;
  done(dest, "lot-created");
}

export async function updateLotAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("lotId"));
  const lot = await prisma.lot.findUnique({ where: { id } });
  if (!lot) fail("/lots", "missing");
  if (!canWriteLot(actor, lot.inspectorId)) redirect("/forbidden");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${lot.id}`);
  const code = textValue(formData.get("code")).toUpperCase();
  const product = textValue(formData.get("product"));
  const sku = textValue(formData.get("sku")).toUpperCase();
  const station = textValue(formData.get("station"));
  const quantity = parseIntIn(textValue(formData.get("quantity")), 1, 1_000_000);
  const notes = textValue(formData.get("notes"));
  if (validateLotCode(code)) fail(back, "code");
  if (validateProduct(product)) fail(back, "product");
  if (validateSku(sku)) fail(back, "sku");
  if (validateStation(station)) fail(back, "station");
  if (quantity == null) fail(back, "quantity");
  if (validateNotes(notes)) fail(back, "notes");
  const inspectorId = await resolveInspectorId(actor, textValue(formData.get("inspectorId")) || lot.inspectorId);
  if (!inspectorId) fail(back, "inspector");
  if (!canWriteAllLots(actor) && inspectorId !== actor.id) redirect("/forbidden");
  const clash = await prisma.lot.findFirst({ where: { code, NOT: { id: lot.id } } });
  if (clash) fail(back, "code-taken");

  await prisma.lot.update({
    where: { id: lot.id },
    data: { code, product, sku, station, quantity, notes, inspectorId },
  });
  await writeAudit(actor.id, "lot.update", "Lot", lot.id, `${code} details updated.`);
  done(back, "lot-saved");
}

export async function deleteLotAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("lotId"));
  const lot = await prisma.lot.findUnique({ where: { id } });
  if (!lot) fail("/lots", "missing");
  if (!canWriteLot(actor, lot.inspectorId)) redirect("/forbidden");
  const back = safeReturn(textValue(formData.get("returnTo")), "/lots");
  await prisma.lot.delete({ where: { id: lot.id } });
  await writeAudit(actor.id, "lot.delete", "Lot", lot.id, `${lot.code} deleted.`);
  done(back, "lot-deleted");
}

export async function saveChecksAction(formData: FormData) {
  const id = textValue(formData.get("lotId"));
  const { actor, lot } = await writableLot(id);
  if (!lot) fail("/lots", "missing");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${lot.id}/checks`);
  const ids = formData.getAll("checkId").map(String);
  const updates: { id: string; name: string; result: string; required: boolean }[] = [];
  const seen = new Set<string>();

  for (const checkId of ids) {
    const current = lot.checks.find((row) => row.id === checkId);
    if (!current) fail(back, "missing");
    const name = textValue(formData.get(`name_${checkId}`));
    const result = textValue(formData.get(`result_${checkId}`));
    const required = formData.get(`required_${checkId}`) === "yes";
    if (validateCheckName(name)) fail(back, "check-name");
    if (validateCheckResult(result)) fail(back, "check-result");
    const key = name.toLowerCase();
    if (seen.has(key)) fail(back, "check-duplicate");
    seen.add(key);
    updates.push({ id: checkId, name, result, required });
  }

  await prisma.$transaction(
    updates.map((row) =>
      prisma.checkItem.update({
        where: { id: row.id },
        data: { name: row.name, result: row.result, required: row.required },
      }),
    ),
  );
  await writeAudit(actor.id, "checks.save", "Lot", lot.id, `${lot.code} checklist updated (${updates.length} items).`);
  done(back, "checks-saved");
}

export async function addCheckAction(formData: FormData) {
  const id = textValue(formData.get("lotId"));
  const { actor, lot } = await writableLot(id);
  if (!lot) fail("/lots", "missing");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${lot.id}/checks`);
  const name = textValue(formData.get("name"));
  const result = textValue(formData.get("result")) || "na";
  const required = formData.get("required") === "yes";
  if (validateCheckName(name)) fail(back, "check-name");
  if (validateCheckResult(result)) fail(back, "check-result");
  const clash = lot.checks.some((row) => row.name.toLowerCase() === name.toLowerCase());
  if (clash) fail(back, "check-duplicate");
  const sortOrder = lot.checks.reduce((max, row) => Math.max(max, row.sortOrder), -1) + 1;
  await prisma.checkItem.create({ data: { lotId: lot.id, name, result, required, sortOrder } });
  await writeAudit(actor.id, "checks.add", "Lot", lot.id, `${lot.code} gained check "${name}".`);
  done(back, "check-added");
}

export async function deleteCheckAction(formData: FormData) {
  const checkId = textValue(formData.get("checkId"));
  const check = await prisma.checkItem.findUnique({ where: { id: checkId }, include: { lot: true } });
  if (!check) fail("/lots", "missing");
  const actor = await requireUser();
  if (!canWriteLot(actor, check.lot.inspectorId)) redirect("/forbidden");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${check.lotId}/checks`);
  await prisma.checkItem.delete({ where: { id: check.id } });
  await writeAudit(actor.id, "checks.delete", "Lot", check.lotId, `${check.lot.code} removed check "${check.name}".`);
  done(back, "check-deleted");
}

export async function addPhotoAction(formData: FormData) {
  const id = textValue(formData.get("lotId"));
  const { actor, lot } = await writableLot(id);
  if (!lot) fail("/lots", "missing");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${lot.id}/photo`);
  const filename = textValue(formData.get("filename"));
  const width = parseIntIn(textValue(formData.get("width")), 1, 30_000);
  const height = parseIntIn(textValue(formData.get("height")), 1, 30_000);
  const note = textValue(formData.get("note"));
  if (validateFilename(filename)) fail(back, "filename");
  if (width == null || height == null) fail(back, "pixels");
  if (validatePhotoNote(note)) fail(back, "photo-note");
  await prisma.photoMeta.create({ data: { lotId: lot.id, filename, width, height, note } });
  await writeAudit(actor.id, "photo.add", "Lot", lot.id, `${lot.code} photo ${filename} filed at ${width}×${height}.`);
  done(back, "photo-added");
}

export async function updatePhotoAction(formData: FormData) {
  const photoId = textValue(formData.get("photoId"));
  const photo = await prisma.photoMeta.findUnique({ where: { id: photoId }, include: { lot: true } });
  if (!photo) fail("/lots", "missing");
  const actor = await requireUser();
  if (!canWriteLot(actor, photo.lot.inspectorId)) redirect("/forbidden");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${photo.lotId}/photo`);
  const filename = textValue(formData.get("filename"));
  const width = parseIntIn(textValue(formData.get("width")), 1, 30_000);
  const height = parseIntIn(textValue(formData.get("height")), 1, 30_000);
  const note = textValue(formData.get("note"));
  if (validateFilename(filename)) fail(back, "filename");
  if (width == null || height == null) fail(back, "pixels");
  if (validatePhotoNote(note)) fail(back, "photo-note");
  await prisma.photoMeta.update({ where: { id: photo.id }, data: { filename, width, height, note } });
  await writeAudit(actor.id, "photo.update", "Lot", photo.lotId, `${photo.lot.code} photo updated to ${filename} ${width}×${height}.`);
  done(back, "photo-saved");
}

export async function deletePhotoAction(formData: FormData) {
  const photoId = textValue(formData.get("photoId"));
  const photo = await prisma.photoMeta.findUnique({ where: { id: photoId }, include: { lot: true } });
  if (!photo) fail("/lots", "missing");
  const actor = await requireUser();
  if (!canWriteLot(actor, photo.lot.inspectorId)) redirect("/forbidden");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${photo.lotId}/photo`);
  await prisma.photoMeta.delete({ where: { id: photo.id } });
  await writeAudit(actor.id, "photo.delete", "Lot", photo.lotId, `${photo.lot.code} removed photo ${photo.filename}.`);
  done(back, "photo-deleted");
}

export async function enqueueDecisionAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("lotId"));
  const lot = await prisma.lot.findUnique({ where: { id } });
  if (!lot) fail("/lots", "missing");
  if (!canDecideLot(actor, lot.inspectorId)) redirect("/forbidden");
  const back = safeReturn(textValue(formData.get("returnTo")), `/lots/${lot.id}/decision`);
  await enqueueLotDecision(lot.id, actor.id);
  await writeAudit(actor.id, "lot.enqueue", "Lot", lot.id, `${lot.code} queued for LOT_DECIDE.`);
  done(back, "decision-queued");
}
