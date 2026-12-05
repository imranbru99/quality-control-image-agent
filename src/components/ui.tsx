import { errorText, noticeText } from "@/lib/flash-copy";
import { resultLabel } from "@/lib/format";

export function Kicker({ index, label }: { index: string; label: string }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.22em]">
      <span className="bg-yellow px-1 text-black">{index}</span> <span>{label}</span>
    </p>
  );
}

export function Display({ children }: { children: React.ReactNode }) {
  return <h1 className="mt-3 font-display text-5xl uppercase leading-[0.9] tracking-tight sm:text-6xl">{children}</h1>;
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-mono text-[11px] uppercase tracking-[0.16em]">{label}</span>
      {children}
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full border-2 border-line bg-paper px-3 py-2 text-sm text-ink outline-none";

export function Flash({
  error,
  notice,
  processed,
  completed,
  failed,
}: {
  error?: string;
  notice?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const errorMessage = errorText(error);
  const noticeMessage = noticeText(notice, { processed, completed, failed });
  if (!errorMessage && !noticeMessage) return null;
  return (
    <div className="mb-4 grid gap-2">
      {errorMessage ? (
        <p className="border-2 border-black bg-yellow px-3 py-2 text-sm text-black" role="alert">
          {errorMessage}
        </p>
      ) : null}
      {noticeMessage ? (
        <p className="border-2 border-line bg-paper px-3 py-2 text-sm" role="status">
          {noticeMessage}
        </p>
      ) : null}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border-2 border-dashed border-line px-4 py-6 text-sm text-muted">{children}</p>;
}

export function Stamp({ status }: { status: string }) {
  const tone = status === "fail" ? "stamp-fail" : status === "pass" ? "stamp-pass" : "stamp-open";
  return <span className={`stamp ${tone}`}>{resultLabel(status)}</span>;
}

export function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="font-mono">{value}</span>
      </div>
      <div className="mt-1 h-3 border-2 border-line bg-paper">
        <div className="h-full bg-yellow" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function RichText({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\n+/);
  return (
    <div className="prose-lane">
      {blocks.map((block, index) => {
        const lines = block.split("\n").filter(Boolean);
        if (lines.length > 0 && lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index}>
              {lines.map((line) => (
                <li key={line}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        }
        if (block.startsWith("# ")) return <h2 key={index}>{block.slice(2)}</h2>;
        return <p key={index}>{block}</p>;
      })}
    </div>
  );
}

export function ReasonList({ reasons }: { reasons: string[] }) {
  if (reasons.length === 0) return <Empty>No reasons stored.</Empty>;
  return (
    <ol className="grid gap-2">
      {reasons.map((reason) => (
        <li key={reason} className="border-l-4 border-yellow bg-soft px-3 py-2 text-sm">
          {reason}
        </li>
      ))}
    </ol>
  );
}
