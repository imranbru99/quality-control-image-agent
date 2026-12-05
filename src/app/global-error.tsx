"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#111111", color: "#ffffff", fontFamily: "Segoe UI, sans-serif" }}>
        <main style={{ maxWidth: 560, margin: "0 auto", padding: "4rem 1.5rem" }}>
          <p style={{ background: "#eab308", color: "#111111", display: "inline-block", padding: "0.2rem 0.45rem", fontWeight: 700 }}>
            INSPECT LANE
          </p>
          <h1 style={{ fontSize: "3rem", lineHeight: 0.95, textTransform: "uppercase" }}>The lane stopped</h1>
          <p>The app shell failed before the page could render. Try again, then sign in if the session was dropped.</p>
          <button
            type="button"
            onClick={reset}
            style={{ background: "#eab308", color: "#111111", border: "2px solid #eab308", padding: "0.6rem 1rem", fontWeight: 700 }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
