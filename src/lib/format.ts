import { RESULT_LABEL } from "@/lib/constants";
import { shortSide } from "@/lib/decide";

export function formatWhen(value: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function resultLabel(value: string) {
  return RESULT_LABEL[value] ?? value;
}

export function reasonLines(reasons: string) {
  return reasons
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function shortSideLabel(width: number, height: number) {
  return `${shortSide(width, height)}px short side`;
}
