"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not sign in");
      router.push(d.role === "ADMIN" ? "/admin" : "/member");
      router.refresh();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-extrabold text-maroon-800">Member Login</h1>
      <p className="text-sm text-slate-600">Sign in with your Membership ID or mobile number and password.</p>
      <div>
        <label className="label" htmlFor="identifier">Membership ID or mobile number</label>
        <input id="identifier" className="input" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="BSD-2026-001 or 10-digit mobile" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {err && <p className="text-sm text-red-700">{err}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="text-sm text-slate-600">
        New to the samaaj? <Link href="/enroll" className="font-semibold text-maroon-700 underline">Apply for membership</Link>
      </p>
    </form>
  );
}
