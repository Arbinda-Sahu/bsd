"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/format";
import { MONTHS } from "@/lib/india";

type Metrics = {
  activeMembers: number;
  pendingApplications: number;
  month: number;
  year: number;
  collectedOnline: number;
  collectedCash: number;
  pendingDues: number;
};

export default function AdminHome() {
  const [m, setM] = useState<Metrics | null>(null);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch("/api/admin/metrics");
    const d = await r.json();
    if (!r.ok) setErr(d.error || "Could not load metrics");
    else setM(d);
  }

  useEffect(() => { load(); }, []);

  async function generate() {
    setBusy(true);
    setNote("");
    setErr("");
    try {
      const r = await fetch("/api/admin/generate-dues", { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not generate dues");
      setNote(`Created ${d.created} due ${d.created === 1 ? "entry" : "entries"} for ${MONTHS[d.month - 1]} ${d.year}. Existing rows were left as they are.`);
      await load();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not generate dues");
    } finally {
      setBusy(false);
    }
  }

  if (!m) return <p className="text-sm">{err || "Loading dashboard…"}</p>;
  const monthName = MONTHS[m.month - 1];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-maroon-800">Admin dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="card">
          <p className="text-sm text-slate-500">Active members</p>
          <p className="mt-1 text-3xl font-extrabold text-maroon-800">{m.activeMembers}</p>
        </article>
        <article className="card">
          <p className="text-sm text-slate-500">Pending applications</p>
          <p className="mt-1 text-3xl font-extrabold text-maroon-800">{m.pendingApplications}</p>
        </article>
        <article className="card">
          <p className="text-sm text-slate-500">Collected in {monthName}</p>
          <p className="mt-1 text-sm font-semibold">Online {inr(m.collectedOnline)}</p>
          <p className="text-sm font-semibold">Cash {inr(m.collectedCash)}</p>
        </article>
        <article className="card">
          <p className="text-sm text-slate-500">Pending dues this month</p>
          <p className="mt-1 text-3xl font-extrabold text-maroon-800">{m.pendingDues}</p>
        </article>
      </div>
      {note && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{note}</p>}
      {err && <p className="text-sm text-red-700">{err}</p>}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Link href="/admin/approvals" className="btn">Review applications</Link>
        <Link href="/admin/cash-entry" className="btn-outline">Record cash</Link>
        <button className="btn-gold" disabled={busy} onClick={generate}>{busy ? "Generating…" : `Generate ${monthName} dues`}</button>
      </div>
    </div>
  );
}
