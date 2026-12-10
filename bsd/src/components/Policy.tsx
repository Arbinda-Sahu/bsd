import type { ReactNode } from "react";

export function Policy({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="card mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-extrabold text-maroon-800 sm:text-3xl">{title}</h1>
      <div className="space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base">{children}</div>
    </article>
  );
}
