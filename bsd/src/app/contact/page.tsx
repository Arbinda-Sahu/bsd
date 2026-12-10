import { ORG } from "@/lib/org";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <article className="card mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-extrabold text-maroon-800 sm:text-3xl">Contact</h1>
      <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
        {ORG.name} welcomes members and well-wishers at the community office in Dhakuakhana.
      </p>
      <dl className="space-y-3 text-sm sm:text-base">
        <div>
          <dt className="font-semibold text-maroon-800">Organisation</dt>
          <dd>{ORG.name} ({ORG.nameHi})</dd>
        </div>
        <div>
          <dt className="font-semibold text-maroon-800">Office address</dt>
          <dd>{ORG.address}</dd>
        </div>
        <div>
          <dt className="font-semibold text-maroon-800">Office hours</dt>
          <dd>{ORG.hours}</dd>
        </div>
        <div>
          <dt className="font-semibold text-maroon-800">Phone</dt>
          <dd>{ORG.phone || "Ask at the community office. The published phone number is set by the office before payments go live."}</dd>
        </div>
        <div>
          <dt className="font-semibold text-maroon-800">Email</dt>
          <dd>{ORG.email || "Ask at the community office. The published email is set by the office before payments go live."}</dd>
        </div>
      </dl>
      <p className="text-sm text-slate-600">
        For membership approval, cash receipts, and refund requests, please visit the office with your Application Number or Membership ID.
      </p>
    </article>
  );
}
