"use client";

import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [enrollmentFee, setEnrollmentFee] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setErr(d.error);
        else {
          setEnrollmentFee(String(d.enrollmentFee));
          setMonthlyFee(String(d.monthlyFee));
        }
      });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setOk("");
    try {
      const r = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentFee: Number(enrollmentFee), monthlyFee: Number(monthlyFee) }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not save fees");
      setOk("Fees updated. New monthly dues use the new monthly fee. Amounts already on the ledger stay as they were.");
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not save fees");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="card mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-extrabold text-maroon-800">Fee settings</h1>
      <p className="text-sm text-slate-600">Amounts are in Indian Rupees and are calculated on the server when someone pays.</p>
      <div>
        <label className="label" htmlFor="enroll">Enrollment fee (₹)</label>
        <input id="enroll" className="input" type="number" min="1" step="0.01" required value={enrollmentFee} onChange={(e) => setEnrollmentFee(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="monthly">Monthly renewal fee (₹)</label>
        <input id="monthly" className="input" type="number" min="1" step="0.01" required value={monthlyFee} onChange={(e) => setMonthlyFee(e.target.value)} />
      </div>
      {err && <p className="text-sm text-red-700">{err}</p>}
      {ok && <p className="text-sm text-green-800">{ok}</p>}
      <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save fees"}</button>
    </form>
  );
}
