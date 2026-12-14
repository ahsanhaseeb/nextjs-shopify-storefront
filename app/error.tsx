"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-muted">The store could not be reached. Please try again.</p>
      <button onClick={reset} className="mt-6 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white">
        Try again
      </button>
    </div>
  );
}
