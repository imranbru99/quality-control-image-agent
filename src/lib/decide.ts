export const SHORT_SIDE_MIN = 800;

export type CheckSnapshot = {
  name: string;
  result: string;
  required: boolean;
};

export type PhotoSnapshot = {
  filename: string;
  width: number;
  height: number;
};

export type LotDecision = {
  status: "pass" | "fail";
  reasons: string[];
};

export function shortSide(width: number, height: number) {
  return Math.min(width, height);
}

export function photoClears(width: number, height: number) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) return false;
  return shortSide(width, height) >= SHORT_SIDE_MIN;
}

function cleanName(name: string) {
  const trimmed = name.trim();
  return trimmed || "Untitled check";
}

export function decideLot(checks: CheckSnapshot[], photos: PhotoSnapshot[]): LotDecision {
  const reasons: string[] = [];

  if (checks.length === 0) {
    reasons.push("The lot has no checklist items.");
  }

  for (const check of checks) {
    if (!check.required) continue;
    if (check.result === "fail") {
      reasons.push(`Required check failed: ${cleanName(check.name)}.`);
    } else if (check.result !== "pass" && check.result !== "na") {
      reasons.push(`Required check "${cleanName(check.name)}" has no pass, fail, or n/a result.`);
    }
  }

  if (photos.length === 0) {
    reasons.push("No photo record is on file.");
  }

  for (const photo of photos) {
    const filename = photo.filename.trim() || "untitled file";
    const { width, height } = photo;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      reasons.push(`Photo ${filename} has invalid width or height.`);
      continue;
    }
    const side = shortSide(width, height);
    if (side < SHORT_SIDE_MIN) {
      reasons.push(
        `Photo ${filename} is ${width}×${height}. The short side is ${side}px, under the ${SHORT_SIDE_MIN}px minimum.`,
      );
    }
  }

  if (reasons.length === 0) {
    return {
      status: "pass",
      reasons: [
        `Every required check is pass or n/a, and every photo short side is at least ${SHORT_SIDE_MIN}px.`,
      ],
    };
  }

  return { status: "fail", reasons };
}

export function isRecordStale(lot: {
  checks: { updatedAt: Date }[];
  photos: { updatedAt: Date }[];
  result: { decidedAt: Date } | null;
}) {
  if (!lot.result) return false;
  const decided = lot.result.decidedAt.getTime();
  return [...lot.checks, ...lot.photos].some((row) => row.updatedAt.getTime() > decided);
}
