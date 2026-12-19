"use client";
import Link from "next/link";

// Shows the real error text instead of the generic "Application error" screen.
export default function Error({ error, reset }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-4 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="max-w-lg break-words rounded-lg border bg-card px-4 py-3 font-mono text-xs text-muted">
        {error?.message || "Unknown error"}
      </p>
      <div className="flex gap-2">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/login" className="btn btn-ghost">Go to sign in</Link>
      </div>
    </main>
  );
}
