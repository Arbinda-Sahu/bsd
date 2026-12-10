"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { payWithRazorpay } from "@/components/razorpay";
import { inr, paymentModeLabel, paymentTypeLabel, statusLabel } from "@/lib/format";
import { monthLabel, formatInDate } from "@/lib/india";

type Due = { id: string; month: number; year: number; amount: string };
type Payment = {
  id: string;
  receiptNo: string;
  paymentType: string;
  amount: string;
  paymentMode: string;
  paidAt: string;
  dues: { month: number; year: number }[];
};
type Me = {
  fullName: string;
  membershipCode: string | null;
  applicationNo: string;
  status: string;
  photoUrl: string | null;
  totalPaid: number;
  totalPending: number;
  enrollmentFee: string;
  dues: Due[];
  payments: Payment[];
};

export default function MemberHome() {
  const [me, setMe] = useState<Me | null>(null);
  const [sel, setSel] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch("/api/member/me");
    const d = await r.json();
    if (!r.ok) {
      setErr(d.error || "Could not load your account");
      return;
    }
    setMe(d);
    setSel([]);
  }

  useEffect(() => { load(); }, []);

  async function pay(type: "ENROLLMENT" | "MONTHLY") {
    if (!me?.membershipCode) return;
    setBusy(true);
    setErr("");
    setOk("");
    try {
      const receipt = await payWithRazorpay({
        membershipCode: me.membershipCode,
        type,
        dueIds: type === "MONTHLY" ? sel : undefined,
      });
      setOk(`Payment successful. Receipt No. ${receipt}`);
      await load();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Payment failed");
    } finally {
      setBusy(false);
    }
  }

  if (!me) return <p className="text-sm text-slate-600">{err || "Loading your account…"}</p>;

  const total = me.dues.filter((d) => sel.includes(d.id)).reduce((a, d) => a + Number(d.amount), 0);

  return (
    <div className="space-y-5">
      <section className="card flex flex-col gap-4 sm:flex-row sm:items-center">
        {me.photoUrl && (
          <img src={me.photoUrl} alt="" className="h-20 w-16 rounded-lg object-cover" />
        )}
        <div className="flex-1">
          <p className="text-sm text-slate-500">Namaste</p>
          <h1 className="text-2xl font-extrabold text-maroon-800">{me.fullName}</h1>
          <p className="font-mono text-sm font-semibold text-indigo-900">{me.membershipCode ?? me.applicationNo}</p>
          <p className="mt-1 text-sm">Status: <span className="font-semibold">{statusLabel(me.status)}</span></p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm sm:text-right">
          <div className="rounded-xl bg-saffron-50 px-3 py-2">
            <p className="text-slate-500">Total paid</p>
            <p className="text-lg font-bold text-maroon-800">{inr(me.totalPaid)}</p>
          </div>
          <div className="rounded-xl bg-saffron-50 px-3 py-2">
            <p className="text-slate-500">Remaining</p>
            <p className="text-lg font-bold text-maroon-800">{inr(me.totalPending)}</p>
          </div>
        </div>
      </section>

      {ok && <p className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">{ok}</p>}
      {err && <p className="text-sm text-red-700">{err}</p>}

      {me.status === "PENDING_APPROVAL" && (
        <p className="rounded-xl bg-saffron-100 p-4 text-sm">Your application is awaiting Admin approval. No payment is due until you are approved.</p>
      )}
      {me.status === "APPROVED_UNPAID" && (
        <section className="card space-y-3">
          <h2 className="text-lg font-bold text-maroon-800">Enrollment fee</h2>
          <p className="text-sm">Pay the one-time enrollment fee to activate your membership and unlock your ID card.</p>
          <button className="btn w-full sm:w-auto" disabled={busy} onClick={() => pay("ENROLLMENT")}>
            Pay Initial Enrollment Fee ({inr(me.enrollmentFee)})
          </button>
        </section>
      )}
      {me.status === "ACTIVE" && (
        <section className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-maroon-800">Pending monthly dues</h2>
            <Link href="/member/id-card" className="text-sm font-semibold text-maroon-700 underline">Download ID card</Link>
          </div>
          {me.dues.length === 0 ? (
            <p className="text-sm text-green-800">No unpaid months. Thank you.</p>
          ) : (
            <>
              <ul className="divide-y">
                {me.dues.map((d) => (
                  <li key={d.id}>
                    <label className="flex cursor-pointer items-center justify-between py-2.5">
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          className="h-5 w-5 accent-[#7a1f2b]"
                          checked={sel.includes(d.id)}
                          onChange={() => setSel(sel.includes(d.id) ? sel.filter((x) => x !== d.id) : [...sel, d.id])}
                        />
                        {monthLabel(d.month, d.year)}
                      </span>
                      <span>{inr(d.amount)}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <button className="btn w-full sm:w-auto" disabled={busy || sel.length === 0} onClick={() => pay("MONTHLY")}>
                Pay Now via Razorpay {sel.length ? `(${inr(total)})` : ""}
              </button>
            </>
          )}
        </section>
      )}

      <section className="card space-y-3">
        <h2 className="text-lg font-bold text-maroon-800">Payment history</h2>
        {me.payments.length === 0 ? (
          <p className="text-sm text-slate-600">No receipts yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Receipt No.</th>
                  <th>Payment type</th>
                  <th>Month / year</th>
                  <th>Amount</th>
                  <th>Mode</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {me.payments.map((p) => (
                  <tr key={p.id}>
                    <td>{formatInDate(p.paidAt)}</td>
                    <td className="font-mono text-xs">{p.receiptNo}</td>
                    <td>{paymentTypeLabel(p.paymentType)}</td>
                    <td>{p.dues.length ? p.dues.map((d) => monthLabel(d.month, d.year)).join(", ") : "—"}</td>
                    <td>{inr(p.amount)}</td>
                    <td>{paymentModeLabel(p.paymentMode)}</td>
                    <td>Successful</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
