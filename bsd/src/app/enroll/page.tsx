"use client";
import { useState } from "react";
import Link from "next/link";
import { uploadToCloudinary } from "@/lib/cloudinary-client";
const BLOOD = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export default function Enroll() {
  const [f, setF] = useState({ fullName: "", guardianName: "", mobile: "", email: "", address: "", bloodGroup: "", dob: "", password: "" });
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [appNo, setAppNo] = useState("");
  const set = (k: string) => (e: React.ChangeEvent<any>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!photo) return setErr("Please upload a passport photo.");
    setBusy(true);
    try {
      const photoUrl = await uploadToCloudinary(photo);
      const r = await fetch("/api/enroll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, photoUrl }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      setAppNo(d.applicationNo);
    } catch (x: any) { setErr(x.message || "Something went wrong"); } finally { setBusy(false); }
  }

  if (appNo) return (
    <div className="card text-center space-y-3">
      <h1 className="text-2xl font-bold text-maroon-800">Application Submitted</h1>
      <p>Your Application Number is</p>
      <p className="text-3xl font-mono font-bold text-saffron-600">{appNo}</p>
      <p className="text-sm text-slate-600">Please save it. An admin will review your application. No payment is needed now. Once approved you will receive your Membership ID and can pay the enrollment fee.</p>
      <Link className="btn" href={`/quick-pay?q=${appNo}`}>Check Application Status</Link>
    </div>
  );
  const field = (k: keyof typeof f, label: string, type = "text", req = true) => (
    <div><label className="label">{label}{req && " *"}</label><input className="input" type={type} required={req} value={f[k]} onChange={set(k)} /></div>
  );
  return (
    <form onSubmit={submit} className="card space-y-4">
      <h1 className="text-2xl font-bold text-maroon-800">Apply for Membership</h1>
      <p className="text-sm text-slate-600">No payment is collected at this stage.</p>
      {field("fullName", "Full Name")}{field("guardianName", "Father's / Spouse's Name")}
      <div className="grid sm:grid-cols-2 gap-4">{field("mobile", "Mobile Number", "tel")}{field("email", "Email (optional)", "email", false)}</div>
      <div><label className="label">Full Address (Village / Ward, Dhakuakhana) *</label><textarea className="input" rows={3} required value={f.address} onChange={set("address")} /></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="label">Blood Group *</label><select className="input" required value={f.bloodGroup} onChange={set("bloodGroup")}><option value="">Select</option>{BLOOD.map((b) => <option key={b}>{b}</option>)}</select></div>
        {field("dob", "Date of Birth", "date")}
      </div>
      {field("password", "Create Password (min 6 characters)", "password")}
      <div><label className="label">Passport Photo *</label><input className="input" type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} /></div>
      {err && <p className="text-red-700 text-sm">{err}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Submitting…" : "Submit Application"}</button>
    </form>
  );
}
