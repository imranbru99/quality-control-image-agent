"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print border-2 border-line bg-paper px-3 py-2 text-sm font-semibold"
    >
      Print ticket
    </button>
  );
}
