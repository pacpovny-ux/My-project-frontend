"use client";

// Catches errors thrown in the root layout or providers.
export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16, padding: 16, textAlign: "center" }}>
        <h1 style={{ fontSize: 20 }}>Something went wrong</h1>
        <pre style={{ maxWidth: 640, whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 12, background: "#f1f5f9", padding: 12, borderRadius: 8 }}>
          {error?.message || "Unknown error"}
        </pre>
        <button onClick={reset} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #cbd5e1", cursor: "pointer" }}>Try again</button>
      </body>
    </html>
  );
}
