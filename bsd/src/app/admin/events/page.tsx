"use client";

import { useEffect, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary-client";
import { inr } from "@/lib/format";
import { formatInDate, toDateInputValue } from "@/lib/india";

type EventRow = {
  id: string;
  title: string;
  eventDate: string;
  venue: string;
  organizerName: string;
  totalCollected: string;
  expenseDetails: string | null;
  description: string | null;
  bannerUrl: string | null;
  isPublished: boolean;
};

const empty = {
  id: "",
  title: "",
  eventDate: "",
  venue: "",
  organizerName: "",
  totalCollected: "0",
  expenseDetails: "",
  description: "",
  bannerUrl: "",
  isPublished: true,
};

export default function EventsPage() {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch("/api/admin/events");
    const d = await r.json();
    if (!r.ok) setErr(d.error || "Could not load events");
    else setRows(d.events);
  }

  useEffect(() => { load(); }, []);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      set("bannerUrl", await uploadToCloudinary(file));
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const payload = { ...form, bannerUrl: form.bannerUrl || null, totalCollected: Number(form.totalCollected) };
      const r = await fetch(form.id ? `/api/admin/events/${form.id}` : "/api/admin/events", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not save the event");
      setForm(empty);
      await load();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not save the event");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this event?")) return;
    const r = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    if (!r.ok) {
      const d = await r.json();
      setErr(d.error || "Could not delete");
      return;
    }
    if (form.id === id) setForm(empty);
    await load();
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-maroon-800">Events & funds</h1>
      <form onSubmit={save} className="card space-y-3">
        <h2 className="text-lg font-bold">{form.id ? "Edit event" : "New event"}</h2>
        <div>
          <label className="label">Event title</label>
          <input className="input" required value={form.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Date</label>
            <input className="input" type="date" required value={form.eventDate} onChange={(e) => set("eventDate", e.target.value)} />
          </div>
          <div>
            <label className="label">Venue</label>
            <input className="input" required value={form.venue} onChange={(e) => set("venue", e.target.value)} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Chief organiser name(s)</label>
            <input className="input" required value={form.organizerName} onChange={(e) => set("organizerName", e.target.value)} />
          </div>
          <div>
            <label className="label">Total money collected (₹)</label>
            <input className="input" type="number" min="0" step="0.01" required value={form.totalCollected} onChange={(e) => set("totalCollected", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input" rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <div>
          <label className="label">Expense breakdown / notes</label>
          <textarea className="input" rows={3} value={form.expenseDetails} onChange={(e) => set("expenseDetails", e.target.value)} />
        </div>
        <div>
          <label className="label">Event photo / banner</label>
          <input className="input" type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
          {form.bannerUrl && <img src={form.bannerUrl} alt="" className="mt-2 h-24 rounded-lg object-cover" />}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-5 w-5 accent-[#7a1f2b]" checked={form.isPublished} onChange={(e) => set("isPublished", e.target.checked)} />
          Show on the public homepage
        </label>
        {err && <p className="text-sm text-red-700">{err}</p>}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className="btn" disabled={busy}>{busy ? "Saving…" : form.id ? "Save changes" : "Create event"}</button>
          {form.id && <button type="button" className="btn-outline" onClick={() => setForm(empty)}>Cancel edit</button>}
        </div>
      </form>

      <div className="space-y-3">
        {rows.map((event) => (
          <article key={event.id} className="card flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex-1 text-sm">
              <h3 className="text-lg font-bold text-maroon-800">{event.title}</h3>
              <p>{formatInDate(event.eventDate)} · {event.venue}</p>
              <p>Organiser: {event.organizerName}</p>
              <p>Collected: {inr(event.totalCollected)}</p>
              <p className="text-slate-500">{event.isPublished ? "Visible on homepage" : "Hidden"}</p>
            </div>
            <div className="flex gap-2">
              <button
                className="btn-outline"
                onClick={() => setForm({
                  id: event.id,
                  title: event.title,
                  eventDate: toDateInputValue(event.eventDate),
                  venue: event.venue,
                  organizerName: event.organizerName,
                  totalCollected: String(event.totalCollected),
                  expenseDetails: event.expenseDetails ?? "",
                  description: event.description ?? "",
                  bannerUrl: event.bannerUrl ?? "",
                  isPublished: event.isPublished,
                })}
              >
                Edit
              </button>
              <button className="btn" onClick={() => remove(event.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
