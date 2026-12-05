import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { shortSide } from "@/lib/decide";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  if (!can(user, "export.lots")) return new NextResponse("Forbidden", { status: 403 });

  const lots = await prisma.lot.findMany({
    include: {
      inspector: { select: { name: true, email: true } },
      checks: true,
      photos: true,
      result: true,
    },
    orderBy: { code: "asc" },
  });

  const rows: Array<Array<string | number>> = [
    ["Code", "Product", "SKU", "Station", "Quantity", "Status", "Inspector", "Email", "Required fails", "Photo short sides", "Reasons"],
  ];
  for (const lot of lots) {
    const requiredFails = lot.checks.filter((check) => check.required && check.result === "fail").map((check) => check.name);
    const sides = lot.photos.map((photo) => `${photo.filename} ${shortSide(photo.width, photo.height)}px`);
    rows.push([
      lot.code,
      lot.product,
      lot.sku,
      lot.station,
      lot.quantity,
      lot.status,
      lot.inspector.name,
      lot.inspector.email,
      requiredFails.join("; "),
      sides.join("; "),
      (lot.result?.reasons ?? "").replace(/\r?\n/g, " | "),
    ]);
  }

  await writeAudit(user.id, "lots.export", "Lot", null, `Exported ${lots.length} lots.`);
  return new NextResponse(`\uFEFF${toCsv(rows)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="inspect-lane-lots.csv"',
    },
  });
}
