"use client";

import { useEffect, useState } from "react";
import { inr, statusLabel } from "@/lib/format";
import { MONTHS } from "@/lib/india";

type Row = {
  id: string;
  membershipCode: string | null;
  fullName: string;
  mobile: string;
  address: string;
  status: string;
  totalPaid: number;
  totalPending: number;
  monthPaid: boolean | null;
};

export default function MembersPage() {
  const [status, setStatus] = useState("ALL");
  const [monthStatus, setMonthStatus] = useState("ALL");
  const [rows, setRows] = useState<Row[]>([]);
  const [meta, setMeta] = useState({ month: 0, year: 0 });
  const [err, setErr] = useState("");

  useEffect(() => {
    const params = new URLSearchParams({ status, monthStatus });
    fetch(`/api/admin/members?${params}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setErr(d.error);
        else {
          setErr("");
          setRows(d.members);
          setMeta({ month: d.month, year: d.year });
        }
      })
      .catch(() => setErr("Could not load members"));
  }, [status, monthStatus]);

  async function exportFile(kind: "xlsx" | "csv") {
    const XLSX = await import("xlsx");
    const data = rows.map((m) => ({
      "Membership ID": m.membershipCode ?? "",
      Name: m.fullName,
      Mobile: m.mobile,
      Address: m.address,
      Status: statusLabel(m.status),
      "Total Paid (INR)": m.totalPaid,
      "Total Pending (INR)": m.totalPending,
    }));
    const sheet = XLSX.utils.json_to_sheet(data);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Members");
    XLSX.writeFile(book, kind === "csv" ? "bsd-members.csv" : "bsd-members.xlsx", kind === "csv" ? { bookType: "csv" } : undefined);
  }

  const monthName = meta.month ? `${MONTHS[meta.month - 1]} ${meta.year}` : "this month";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-2xl font-extrabold text-maroon-800">Member directory</h1>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className="btn" disabled={!rows.length} onClick={() => exportFile("xlsx")}>Export Excel</button>
          <button className="btn-outline" disabled={!rows.length} onClick={() => exportFile("csv")}>Export CSV</button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="status">Status</label>
          <select id="status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="ALL">ALL</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="APPROVED_UNPAID">APPROVED_UNPAID</option>
            <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="month">Monthly payment ({monthName})</label>
          <select id="month" className="input" value={monthStatus} onChange={(e) => setMonthStatus(e.target.value)}>
            <option value="ALL">ALL</option>
            <option value="PAID">PAID THIS MONTH</option>
            <option value="UNPAID">UNPAID THIS MONTH</option>
          </select>
        </div>
      </div>
      {err && <p className="text-sm text-red-700">{err}</p>}
      <p className="text-sm text-slate-600">{rows.length} member{rows.length === 1 ? "" : "s"}</p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Membership ID</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>Address</th>
              <th>Status</th>
              <th>Paid</th>
              <th>Pending</th>
              <th>{monthName}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td className="font-mono text-xs">{m.membershipCode ?? "—"}</td>
                <td>{m.fullName}</td>
                <td>{m.mobile}</td>
                <td className="min-w-[12rem]">{m.address}</td>
                <td>{statusLabel(m.status)}</td>
                <td>{inr(m.totalPaid)}</td>
                <td>{inr(m.totalPending)}</td>
                <td>{m.monthPaid == null ? "—" : m.monthPaid ? "Paid" : "Unpaid"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
