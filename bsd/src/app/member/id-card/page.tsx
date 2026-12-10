"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IdCard, type IdCardMember } from "@/components/IdCard";

type Me = IdCardMember & { status: string; fullName: string };

export default function IdCardPage() {
  const ref = useRef<HTMLDivElement>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState<"pdf" | "png" | null>(null);

  useEffect(() => {
    fetch("/api/member/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d || d.error) setErr(d?.error || "Could not load your ID card.");
        else setMe(d);
      })
      .catch(() => setErr("Could not load your ID card."));
  }, []);

  async function capture() {
    const el = ref.current;
    if (!el) throw new Error("Card is not ready");
    const html2canvas = (await import("html2canvas")).default;
    return html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
  }

  async function downloadPng() {
    setBusy("png");
    setErr("");
    try {
      const canvas = await capture();
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${me?.membershipCode ?? "id-card"}.png`;
      a.click();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not create the PNG. If the photo blocks it, ask the office to re-upload the photo.");
    } finally {
      setBusy(null);
    }
  }

  async function downloadPdf() {
    setBusy("pdf");
    setErr("");
    try {
      const canvas = await capture();
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [92, 54] });
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 92, 54);
      pdf.save(`${me?.membershipCode ?? "id-card"}.pdf`);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not create the PDF.");
    } finally {
      setBusy(null);
    }
  }

  if (!me) return <p className="text-sm text-slate-600">{err || "Loading your ID card…"}</p>;

  if (me.status !== "ACTIVE" || !me.membershipCode) {
    return (
      <div className="card space-y-3">
        <h1 className="text-2xl font-extrabold text-maroon-800">Digital ID card</h1>
        <p className="text-sm leading-relaxed">
          {me.status === "APPROVED_UNPAID"
            ? "Your ID card unlocks after the enrollment fee is paid."
            : "Your ID card is available only after the office approves your application and the enrollment fee is paid."}
        </p>
        <Link href="/member" className="btn">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-extrabold text-maroon-800">Digital ID card</h1>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className="btn" disabled={busy !== null} onClick={downloadPdf}>{busy === "pdf" ? "Preparing…" : "Download ID Card (PDF)"}</button>
          <button className="btn-outline" disabled={busy !== null} onClick={downloadPng}>{busy === "png" ? "Preparing…" : "Download PNG"}</button>
        </div>
      </div>
      {err && <p className="text-sm text-red-700">{err}</p>}
      <div className="overflow-x-auto pb-2">
        <div ref={ref} className="inline-block bg-white">
          <IdCard member={me} />
        </div>
      </div>
    </div>
  );
}
