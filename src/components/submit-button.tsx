"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  label,
  pendingLabel = "Saving…",
  variant = "yellow",
}: {
  label: string;
  pendingLabel?: string;
  variant?: "yellow" | "black" | "ghost";
}) {
  const { pending } = useFormStatus();
  const className =
    variant === "black"
      ? "border-2 border-black bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      : variant === "ghost"
        ? "border-2 border-line bg-paper px-4 py-2 text-sm font-semibold text-ink disabled:opacity-60"
        : "border-2 border-black bg-yellow px-4 py-2 text-sm font-semibold text-black disabled:opacity-60";
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}
