"use client";

import { useState } from "react";
import { inr, statusLabel } from "@/lib/format";
import { monthLabel } from "@/lib/india";

type Due = { id: string; month: number; year: number; amount: string };
type Hit = {
  id: string;
  fullName: string;
  membershipCode: string | null;
  applicationNo: string;
  mobile: string;
  address: string;
  status: string;
  dues: Due[];
  enrollmentFee: string;
};

export default function CashEntryPage() {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [picked, setPicked] = useState<Hit | null>(null);
  const [sel, setSel] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setOk("");
    setPicked(null);
    const r = await fetch(`/api/admin/lookup?q=${encodeURIComponent(q.trim())}`);
    const d = await r.json();
    if (!r.ok) {
      setHits([]);
      setErr(d.error || "No match");
      return;
    }
    setHits(d.members);
    if (d.members.length === 1) setPicked(d.members[0]);
  }

  async function record(type: "ENROLLMENT" | "MONTHLY") {
    if (!picked) return;
    setBusy(true);
    setErr("");
    setOk("");
    try {
      const r = await fetch("/api/admin/cash-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: picked.id, type, dueIds: type === "MONTHLY" ? sel : undefined }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not record the payment");
      setOk(`Recorded as paid (offline cash). Receipt No. ${d.receiptNo}`);
      setSel([]);
      const again = await fetch(`/api/admin/lookup?q=${encodeURIComponent(picked.membershipCode || picked.mobile)}`);
      const body = await again.json();
      const next = (body.members as Hit[] | undefined)?.find((m) => m.id === picked.id) ?? null;
      setPicked(next);
      setHits(body.members ?? []);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not record the payment");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-maroon-800">Offline / cash payment</h1>
      <form onSubmit={search} className="card flex flex-col gap-2 sm:flex-row">
        <input className="input" placeholder="Membership ID, name, or mobile" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn">Search</button>
      </form>
      {err && <p className="text-sm text-red-700">{err}</p>}
      {ok && <p className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">{ok}</p>}
      {hits.length > 1 && (
        <div className="card space-y-2">
          <p className="text-sm font-semibold">Select the member</p>
          {hits.map((h) => (
            <button key={h.id} type="button" className="block w-full rounded-lg border border-saffron-100 px-3 py-2 text-left text-sm hover:bg-saffron-50" onClick={() => { setPicked(h); setSel([]); }}>
              {h.fullName} · {h.membershipCode ?? h.applicationNo} · {h.mobile}
            </button>
          ))}
        </div>
      )}
      {picked && (
        <section className="card space-y-3">
          <h2 className="text-lg font-bold text-maroon-800">{picked.fullName}</h2>
          <p className="text-sm">{picked.membershipCode ?? picked.applicationNo} · {picked.mobile}</p>
          <p className="text-sm">{picked.address}</p>
          <p className="text-sm">Status: {statusLabel(picked.status)}</p>
          {picked.status === "PENDING_APPROVAL" && <p className="rounded-lg bg-saffron-100 p-3 text-sm">Approve this application before taking a fee.</p>}
          {picked.status === "REJECTED" && <p className="text-sm text-red-700">This application was rejected.</p>}
          {picked.status === "APPROVED_UNPAID" && (
            <button className="btn" disabled={busy} onClick={() => record("ENROLLMENT")}>
              Mark enrollment fee paid (offline cash) · {inr(picked.enrollmentFee)}
            </button>
          )}
          {picked.status === "ACTIVE" && (picked.dues.length === 0 ? (
            <p className="text-sm text-green-800">No unpaid months.</p>
          ) : (
            <>
              <ul className="divide-y">
                {picked.dues.map((d) => (
                  <li key={d.id}>
                    <label className="flex cursor-pointer items-center justify-between py-2">
                      <span className="flex items-center gap-3">
                        <input type="checkbox" className="h-5 w-5 accent-[#7a1f2b]" checked={sel.includes(d.id)} onChange={() => setSel(sel.includes(d.id) ? sel.filter((x) => x !== d.id) : [...sel, d.id])} />
                        {monthLabel(d.month, d.year)}
                      </span>
                      <span>{inr(d.amount)}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <button className="btn" disabled={busy || sel.length === 0} onClick={() => record("MONTHLY")}>
                Mark selected months as Paid (Offline Cash)
              </button>
            </>
          ))}
        </section>
      )}
    </div>
  );
}
