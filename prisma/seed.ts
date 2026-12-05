import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { applyLotDecision } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

const prisma = new PrismaClient();

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.inspectionResult.deleteMany();
  await prisma.photoMeta.deleteMany();
  await prisma.checkItem.deleteMany();
  await prisma.lot.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of the plant, including roles, user deletion, settings, and every lot.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Lane lead. Edit every lot, run LOT_DECIDE, and keep the journal. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Inspector. File own lots, checklist marks, and photo pixel sizes, then queue a decision.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@inspect.test",
      passwordHash: adminHash,
      name: "Farah Quadir",
      phone: "01711-555-0100",
      title: "Plant admin",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@inspect.test",
      passwordHash: staffHash,
      name: "Ellis Ward",
      phone: "01711-555-0144",
      title: "Lane lead",
      roleId: staffRole.id,
    },
  });
  const inspector = await prisma.user.create({
    data: {
      email: "user@inspect.test",
      passwordHash: userHash,
      name: "Priya Nunez",
      phone: "01711-555-0172",
      title: "Line inspector",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Inspect Lane" },
      { key: "supportEmail", value: "me@imrandev.bd" },
      { key: "plantName", value: "North Shed" },
      { key: "inspectEnabled", value: "true" },
    ],
  });

  const passLot = await prisma.lot.create({
    data: {
      code: "IL-4401",
      product: "Amber glass jars, 250 ml",
      sku: "AGJ-250",
      station: "Lane 1, label station",
      quantity: 240,
      notes: "Day shift pack-out. Jars from kiln lot K-19. Counted 240 against the work order.",
      status: "open",
      inspectorId: inspector.id,
      checks: {
        create: [
          { name: "Label present", result: "pass", required: true, sortOrder: 0 },
          { name: "Seal intact", result: "pass", required: true, sortOrder: 1 },
          { name: "Count matches", result: "pass", required: true, sortOrder: 2 },
        ],
      },
      photos: {
        create: {
          filename: "jar-face.jpg",
          width: 1800,
          height: 1200,
          note: "Front label under the bay light. Pixel size copied from the camera roll.",
        },
      },
    },
  });

  const failLot = await prisma.lot.create({
    data: {
      code: "IL-4402",
      product: "Steel lid cartons",
      sku: "SLC-12",
      station: "Lane 4, seal station",
      quantity: 80,
      notes: "Night shift. One carton flap was open on the pallet corner. The phone photo was a close crop.",
      status: "open",
      inspectorId: inspector.id,
      checks: {
        create: [
          { name: "Label present", result: "pass", required: true, sortOrder: 0 },
          { name: "Seal intact", result: "fail", required: true, sortOrder: 1 },
          { name: "Count matches", result: "pass", required: true, sortOrder: 2 },
          { name: "Carton print aligned", result: "fail", required: false, sortOrder: 3 },
        ],
      },
      photos: {
        create: {
          filename: "lid-flap.jpg",
          width: 640,
          height: 900,
          note: "Cropped phone still. Pixel size entered from the file properties.",
        },
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: inspector.id,
      action: "lot.create",
      entity: "Lot",
      entityId: passLot.id,
      detail: "IL-4401 opened for amber glass jars.",
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: inspector.id,
      action: "lot.create",
      entity: "Lot",
      entityId: failLot.id,
      detail: "IL-4402 opened for steel lid cartons.",
    },
  });

  const passSummary = await applyLotDecision(prisma, passLot.id, admin.id);
  const failSummary = await applyLotDecision(prisma, failLot.id, admin.id);

  await prisma.job.createMany({
    data: [
      {
        type: "LOT_DECIDE",
        payload: JSON.stringify({ lotId: passLot.id }),
        status: "completed",
        attempts: 1,
        result: passSummary,
        lotId: passLot.id,
        createdById: admin.id,
      },
      {
        type: "LOT_DECIDE",
        payload: JSON.stringify({ lotId: failLot.id }),
        status: "completed",
        attempts: 1,
        result: failSummary,
        lotId: failLot.id,
        createdById: admin.id,
      },
    ],
  });

  const passRow = await prisma.lot.findUnique({ where: { code: "IL-4401" }, include: { result: true } });
  const failRow = await prisma.lot.findUnique({ where: { code: "IL-4402" }, include: { result: true } });
  if (passRow?.status !== "pass" || !passRow.result?.reasons.includes("800")) {
    throw new Error(`IL-4401 did not pass: ${passRow?.status} ${passRow?.result?.reasons ?? ""}`);
  }
  if (failRow?.status !== "fail" || !failRow.result) {
    throw new Error("IL-4402 did not fail.");
  }
  if (!failRow.result.reasons.includes("Seal intact") || !failRow.result.reasons.includes("640px")) {
    throw new Error(`IL-4402 reasons missing the seal or the short side: ${failRow.result.reasons}`);
  }
  if (failRow.result.reasons.includes("Carton print aligned")) {
    throw new Error("Optional check was treated as a fail reason.");
  }

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "short-side-is-a-number",
        title: "The short side is a number you type",
        excerpt: "Inspect Lane fails a photo record when the smaller pixel count is under 800. The inspector copies that count from the file properties.",
        authorName: "Farah Quadir",
        published: true,
        content: article([
          "A photo of record has to be large enough that someone else can read the label later. The lane measures that with one comparison: the smaller of width and height must be at least 800 pixels.",
          "The inspector does not upload the file. They type the filename, the width, the height, and a note that says where the numbers were read. A 1800 by 1200 frame clears the line because 1200 is the short side. A 640 by 900 crop does not, because 640 is under 800.",
          "# What the desk refuses to do",
          "It does not score sharpness, and it does not look for a label inside the picture. Two inspectors can disagree about a blurry frame. They cannot disagree about the number in the file properties. That is the whole rule.",
          "- 800 by 800 passes",
          "- 799 by 4000 fails",
          "- One short photo fails the lot even if a second photo is large",
        ]),
      },
      {
        slug: "when-na-is-the-honest-mark",
        title: "When n/a is the honest mark",
        excerpt: "A required check fails the lot only when it is marked fail. N/A means the station does not apply. An optional fail stays on the ticket and stays out of the reasons.",
        authorName: "Ellis Ward",
        published: true,
        content: article([
          "Every new lot opens with three required checks: label present, seal intact, and count matches. They start as n/a so a hurried save cannot pretend the inspector already looked.",
          "N/A is a finished answer. Use it when the work order says the check does not belong on that product, such as a seal on a kit that ships open. A required check marked fail is different. That line is copied into the inspection result and the lot is held.",
          "# Optional checks",
          "Add a check and leave Required off when the station wants the mark for the shift log but not for the hold. A fail on that row stays visible on the checklist. LOT_DECIDE does not mention it.",
          "If the checklist is empty, the lot fails for having no checks at all. Delete a row only when another row still covers the station, or accept that the next decision will hold the lot.",
        ]),
      },
      {
        slug: "the-lane-does-not-open-the-file",
        title: "The lane does not open the file",
        excerpt: "LOT_DECIDE reads the checklist and the pixel numbers already stored. inspectEnabled can turn the write off without hiding the preview.",
        authorName: "Farah Quadir",
        published: true,
        content: article([
          "The preview on a ticket is the same function the job will run. It updates as soon as a check or a photo record changes. The saved stamp does not. That changes only when someone processes LOT_DECIDE and the plant flag inspectEnabled is on.",
          "Turn the flag off during a training shift. Jobs still complete. The audit line says the lot was left unchanged. Turn it on again and the next job uses the records as they stand, including anything edited while the flag was off.",
          "A fail notice goes to the inspector and to supervisors who still want them. A pass stays quiet. Nothing in the desk releases a pallet. The stamp is the record the lane lead reads before they do.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Helen Cho",
        role: "Receiving lead, Harbor Glass",
        quote: "We stopped arguing about whether a phone snap was large enough. The inspector types the pixel size, and the lot either clears or it does not.",
        sortOrder: 0,
      },
      {
        name: "Marcus Adeyemi",
        role: "Pack-out supervisor, North Pier",
        quote: "Seal intact is a required fail on our lane. The optional print check can be ugly without holding the pallet, and the result says so.",
        sortOrder: 1,
      },
      {
        name: "Ruth Keller",
        role: "Quality clerk, Bay 2",
        quote: "The job queue means the stamp is a record we can audit, not a feeling someone had at the end of the shift.",
        sortOrder: 2,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Shift",
        price: "$0",
        period: "one lane",
        description: "A single inspector, the three checks, and the 800 pixel rule.",
        features: "Own lots only\nChecklist and photo records\nLOT_DECIDE on your tickets",
        highlighted: false,
        sortOrder: 0,
      },
      {
        name: "Bay",
        price: "$49",
        period: "per month",
        description: "A lane lead who can see every lot, export CSV, and run the queue.",
        features: "All lots on the bay\nCSV export\nAudit log\nFail notices",
        highlighted: true,
        sortOrder: 1,
      },
      {
        name: "Plant",
        price: "$149",
        period: "per month",
        description: "Roles, settings, and the journal for a shed with more than one bay.",
        features: "Admin and supervisor roles\ninspectEnabled flag\nJournal and contact desk\nUser directory",
        highlighted: false,
        sortOrder: 2,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      { name: "Hazard plate", path: "/media/hazard-plate.svg", mime: "image/svg+xml", note: "Black and yellow mark used at the gate." },
      { name: "Pass stamp", path: "/media/pass-stamp.svg", mime: "image/svg+xml", note: "Outline stamp. Not an inspection photo." },
      { name: "Lane ticket", path: "/media/lane-ticket.svg", mime: "image/svg+xml", note: "Ticket sketch for the public pages." },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Owen Blake",
      email: "owen.blake@harborglass.example",
      subject: "Bay plan for a second lane",
      message: "We want a second inspector on nights. Please confirm the Bay plan covers two people and a shared CSV.",
    },
  });

  console.log("Seeded Inspect Lane: IL-4401 pass, IL-4402 fail.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    await prisma.$disconnect();
    process.exit(1);
  });
