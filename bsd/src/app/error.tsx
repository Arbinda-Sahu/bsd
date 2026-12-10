"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card mx-auto max-w-lg space-y-3">
      <h1 className="text-2xl font-extrabold text-maroon-800">Something went wrong</h1>
      <p className="text-sm">Please try again. If this keeps happening, contact the Dhakuakhana office.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
