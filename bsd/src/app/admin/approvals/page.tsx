"use client";

import { useEffect, useState } from "react";
import { formatInDate } from "@/lib/india";

type AppRow = {
  id: string;
  applicationNo: string;
  fullName: string;
  guardianName: string;
  mobile: string;
  email: string | null;
  address: string;
  dob: string;
  bloodGroup: string;
  photoUrl: string | null;
  createdAt: string;
};

export default function ApprovalsPage() {
  const [rows, setRows] = useState<AppRow[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");
  const [banner, setBanner] = useState<{ name: string; code: string; url: string } | null>(null);
  const [busy, setBusy] = useState("");

  async function load() {
    const r = await fetch("/api/admin/approvals");
    const d = await r.json();
    if (!r.ok) setErr(d.error || "Could not load applications");
    else setRows(d.applications);
  }

  useEffect(() => { load(); }, []);

  async function act(memberId: string, action: "APPROVE" | "REJECT") {
    setBusy(memberId + action);
    setErr("");
    try {
      const r = await fetch("/api/admin/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, action, reason: reasons[memberId] || "" }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not update the application");
      if (action === "APPROVE") {
        const row = rows.find((x) => x.id === memberId);
        setBanner({ name: row?.fullName ?? "Member", code: d.membershipCode, url: d.whatsappUrl });
      }
      await load();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not update the application");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-maroon-800">Application approval queue</h1>
      {banner && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-900">
          <p className="font-semibold">{banner.name} is approved. Membership ID: {banner.code}</p>
          <a className="mt-2 inline-block font-semibold underline" href={banner.url} target="_blank" rel="noreferrer">
            Share Approval & ID on WhatsApp
          </a>
        </div>
      )}
      {err && <p className="text-sm text-red-700">{err}</p>}
      {rows.length === 0 && <p className="card text-sm">No applications are waiting.</p>}
      {rows.map((row) => (
        <article key={row.id} className="card grid gap-4 sm:grid-cols-[120px_1fr]">
          {row.photoUrl ? (
            <img src={row.photoUrl} alt="" className="h-36 w-28 rounded-lg object-cover" />
          ) : (
            <div className="grid h-36 w-28 place-items-center rounded-lg bg-saffron-100 text-xs">No photo</div>
          )}
          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-maroon-800">{row.fullName}</h2>
              <span className="font-mono text-xs">{row.applicationNo}</span>
            </div>
            <p>Father / spouse: {row.guardianName}</p>
            <p>Mobile: <a className="underline" href={`tel:${row.mobile}`}>{row.mobile}</a>{row.email ? ` · ${row.email}` : ""}</p>
            <p>Address: {row.address}</p>
            <p>Date of birth: {formatInDate(row.dob)} · Blood group: {row.bloodGroup}</p>
            <p className="text-slate-500">Applied {formatInDate(row.createdAt)}</p>
            <label className="label" htmlFor={`reason-${row.id}`}>Rejection reason (optional)</label>
            <input id={`reason-${row.id}`} className="input" value={reasons[row.id] ?? ""} onChange={(e) => setReasons({ ...reasons, [row.id]: e.target.value })} />
            <div className="flex flex-col gap-2 sm:flex-row">
              <button className="btn" disabled={busy !== ""} onClick={() => act(row.id, "APPROVE")}>
                {busy === row.id + "APPROVE" ? "Approving…" : "Approve"}
              </button>
              <button className="btn-outline" disabled={busy !== ""} onClick={() => act(row.id, "REJECT")}>
                {busy === row.id + "REJECT" ? "Rejecting…" : "Reject"}
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
