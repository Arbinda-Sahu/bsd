import Link from "next/link";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/format";
import { formatInDate, startOfTodayIst } from "@/lib/india";
import { ORG } from "@/lib/org";

export const dynamic = "force-dynamic";

type EventRow = {
  id: string;
  title: string;
  eventDate: Date;
  venue: string;
  organizerName: string;
  totalCollected: { toString(): string };
  expenseDetails: string | null;
  description: string | null;
  bannerUrl: string | null;
};

function EventCard({ event }: { event: EventRow }) {
  return (
    <article className="card overflow-hidden p-0">
      {event.bannerUrl ? (
        <img src={event.bannerUrl} alt="" className="h-44 w-full object-cover" />
      ) : (
        <div className="flex h-28 items-end bg-gradient-to-r from-maroon-800 to-indigo-900 px-5 py-4 text-saffron-100">
          <p className="text-sm font-semibold">{ORG.nameHi}</p>
        </div>
      )}
      <div className="space-y-2 p-5">
        <h3 className="text-xl font-bold text-maroon-800">{event.title}</h3>
        <p className="text-sm text-slate-600">
          {formatInDate(event.eventDate)} · {event.venue}
        </p>
        <p className="text-sm">
          <span className="font-semibold text-slate-700">Chief organiser: </span>
          {event.organizerName}
        </p>
        {event.description && <p className="text-sm leading-relaxed text-slate-700">{event.description}</p>}
        <div className="rounded-xl bg-saffron-50 p-3 text-sm">
          <p className="font-semibold text-maroon-800">Total money collected: {inr(event.totalCollected.toString())}</p>
          {event.expenseDetails && (
            <p className="mt-1 whitespace-pre-wrap text-slate-700">
              <span className="font-semibold">Fund utilisation: </span>
              {event.expenseDetails}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function HomePage() {
  let events: EventRow[] = [];
  let dbError = false;
  try {
    events = await prisma.event.findMany({
      where: { isPublished: true },
      orderBy: { eventDate: "desc" },
    });
  } catch {
    dbError = true;
  }

  const today = startOfTodayIst();
  const upcoming = events
    .filter((e) => e.eventDate >= today)
    .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  const past = events.filter((e) => e.eventDate < today);

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-maroon-800 via-maroon-900 to-indigo-900 px-6 py-8 text-white sm:px-10 sm:py-12">
        <p className="font-semibold tracking-wide text-saffron-400">धकुआखाना, असम</p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-5xl">{ORG.nameHi}</h1>
        <p className="mt-1 text-lg text-saffron-100">{ORG.name}</p>
        <p className="mt-4 max-w-2xl text-white/90">{ORG.mission}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href="/enroll" className="btn-gold">Apply for Membership</Link>
          <Link href="/quick-pay" className="btn bg-white text-maroon-800 hover:bg-saffron-100">Quick Pay Renewal Fee</Link>
          <Link href="/login" className="btn border-2 border-white bg-transparent hover:bg-white/10">Member Login</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="text-lg font-bold text-maroon-800">Our office</h2>
          <p className="mt-2 text-sm leading-relaxed">{ORG.address}</p>
          <p className="mt-2 text-sm text-slate-600">{ORG.hours}</p>
          {ORG.phone && <p className="mt-2 text-sm font-semibold">{ORG.phone}</p>}
          {ORG.email && <p className="text-sm font-semibold">{ORG.email}</p>}
          <Link href="/contact" className="mt-4 inline-block text-sm font-semibold text-maroon-700 underline">
            Contact the office
          </Link>
        </div>
        <div className="card">
          <h2 className="text-lg font-bold text-maroon-800">How membership works</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            <li>Submit the enrollment form. No fee is collected at this step.</li>
            <li>The office reviews your application and shares your Membership ID.</li>
            <li>Pay the enrollment fee online or in cash at the office. Your digital ID card unlocks after payment.</li>
            <li>Renew each month from Quick Pay or your member dashboard.</li>
          </ol>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-maroon-800">Events & Fund Transparency</h2>
          <p className="mt-1 text-sm text-slate-600">
            Upcoming and past programmes of {ORG.name}, with the amount collected and how it was used.
          </p>
        </div>
        {dbError && (
          <p className="rounded-xl bg-saffron-100 p-4 text-sm">
            Events will appear here once the database is connected.
          </p>
        )}
        {!dbError && events.length === 0 && (
          <p className="card text-sm text-slate-600">No published events yet. Please check back soon.</p>
        )}
        {upcoming.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-bold text-indigo-900">Upcoming</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              {upcoming.map((event) => <EventCard key={event.id} event={event} />)}
            </div>
          </div>
        )}
        {past.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-bold text-indigo-900">Past events</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              {past.map((event) => <EventCard key={event.id} event={event} />)}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
