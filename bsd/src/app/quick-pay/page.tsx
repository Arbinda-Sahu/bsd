"use client";
import { useEffect, useState } from "react";
import { payWithRazorpay } from "@/components/razorpay";
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const inr = (n: number | string) => "₹" + Number(n).toLocaleString("en-IN");
type Result = { membershipCode: string | null; applicationNo: string; name: string; status: string; rejectionReason?: string | null; enrollmentFee: string; dues: { id: string; month: number; year: number; amount: string }[] };

export default function QuickPay() {
  const [q, setQ] = useState(""); const [r, setR] = useState<Result | null>(null);
  const [sel, setSel] = useState<string[]>([]); const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [busy, setBusy] = useState(false);

  async function search(term = q) {
    setErr(""); setOk(""); setR(null); setSel([]);
    const res = await fetch(`/api/members/search?q=${encodeURIComponent(term.trim())}`); const d = await res.json();
    res.ok ? setR(d) : setErr(d.error);
  }
  useEffect(() => { const p = new URLSearchParams(location.search).get("q"); if (p) { setQ(p); search(p); } }, []);

  async function pay(type: "ENROLLMENT" | "MONTHLY") {
    if (!r?.membershipCode) return;
    setBusy(true); setErr("");
    try { const receipt = await payWithRazorpay({ membershipCode: r.membershipCode, type, dueIds: type === "MONTHLY" ? sel : undefined }); setOk(`Payment successful! Receipt No: ${receipt}`); await search(r.membershipCode); setOk(`Payment successful! Receipt No: ${receipt}`); }
    catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  const total = r?.dues.filter((d) => sel.includes(d.id)).reduce((a, d) => a + Number(d.amount), 0) ?? 0;

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <h1 className="text-2xl font-bold text-maroon-800">Quick Pay & Status</h1>
        <form onSubmit={(e) => { e.preventDefault(); search(); }} className="flex gap-2">
          <input className="input" placeholder="Membership ID (BSD-2026-001) or Mobile" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn">Search</button>
        </form>
        {err && <p className="text-red-700 text-sm">{err}</p>}
        {ok && <p className="text-green-700 font-medium">{ok}</p>}
      </div>
      {r && (
        <div className="card space-y-3">
          <p><span className="font-semibold">{r.name}</span> <span className="text-slate-500 text-sm">· {r.membershipCode ?? r.applicationNo}</span></p>
          {r.status === "PENDING_APPROVAL" && <p className="rounded-lg bg-saffron-100 p-3">Your application is awaiting Admin approval.</p>}
          {r.status === "REJECTED" && <p className="rounded-lg bg-red-50 p-3 text-red-800">This application was not approved. Please contact the office.{r.rejectionReason ? ` Reason: ${r.rejectionReason}` : ""}</p>}
          {r.status === "APPROVED_UNPAID" && <button className="btn w-full" disabled={busy} onClick={() => pay("ENROLLMENT")}>Pay Initial Enrollment Fee ({inr(r.enrollmentFee)})</button>}
          {r.status === "ACTIVE" && (r.dues.length === 0 ? <p className="text-green-700">No pending dues. Thank you!</p> : <>
            <p className="font-medium">Pending monthly dues</p>
            <ul className="divide-y">{r.dues.map((d) => (
              <li key={d.id}><label className="flex items-center justify-between py-2.5 cursor-pointer">
                <span className="flex items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[#7a1f2b]" checked={sel.includes(d.id)} onChange={() => setSel(sel.includes(d.id) ? sel.filter((x) => x !== d.id) : [...sel, d.id])} />{MONTHS[d.month - 1]} {d.year}</span>
                <span>{inr(d.amount)}</span></label></li>))}</ul>
            <button className="btn w-full" disabled={busy || !sel.length} onClick={() => pay("MONTHLY")}>Pay {sel.length ? inr(total) : "Selected Months"} via Razorpay</button></>)}
        </div>
      )}
    </div>
  );
}
