import { Logo } from "./Logo";
import { ORG } from "@/lib/org";
import { formatInDate } from "@/lib/india";

export type IdCardMember = {
  fullName: string;
  guardianName: string;
  membershipCode: string | null;
  address: string;
  bloodGroup: string;
  mobile: string;
  photoUrl: string | null;
  issueDate: string | null;
};

export function IdCard({ member }: { member: IdCardMember }) {
  return (
    <div className="flex h-[540px] w-[920px] overflow-hidden rounded-2xl border-2 border-maroon-800 bg-white text-slate-900">
      <div className="flex w-[280px] flex-col items-center bg-maroon-800 px-6 py-8 text-white">
        <Logo className="h-16 w-16" />
        <p className="mt-3 text-center text-sm font-bold leading-snug text-saffron-100">{ORG.nameHi}</p>
        <p className="mt-1 text-center text-[11px] uppercase tracking-wide text-white/80">Dhakuakhana, Assam</p>
        <div className="mt-6 h-44 w-36 overflow-hidden rounded-lg border-4 border-saffron-500 bg-white">
          {member.photoUrl ? (
            <img src={member.photoUrl} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-2xl font-extrabold text-maroon-800">BSD</div>
          )}
        </div>
        <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-saffron-100">Blood group</p>
        <p className="text-4xl font-extrabold">{member.bloodGroup}</p>
      </div>
      <div className="flex flex-1 flex-col px-8 py-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-saffron-600">Member identity card</p>
            <h2 className="mt-1 text-3xl font-extrabold leading-tight text-maroon-900">{member.fullName}</h2>
            <p className="mt-1 font-mono text-xl font-bold text-indigo-900">{member.membershipCode}</p>
          </div>
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-dashed border-saffron-600 text-center text-[10px] font-bold uppercase leading-tight text-maroon-800">
            BSD
            <br />
            Seal
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-slate-500">Father / Spouse</dt>
            <dd className="font-semibold">{member.guardianName}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-slate-500">Mobile</dt>
            <dd className="font-semibold">{member.mobile}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[11px] uppercase tracking-wide text-slate-500">Address</dt>
            <dd className="font-semibold leading-snug">{member.address}</dd>
          </div>
        </dl>
        <div className="mt-auto flex items-end justify-between pt-6">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Issue date</p>
            <p className="font-semibold">{formatInDate(member.issueDate)}</p>
            <p className="mt-2 max-w-[220px] text-[10px] leading-snug text-slate-500">
              Valid while membership of {ORG.name} remains active.
            </p>
          </div>
          <div className="text-center">
            <p className="font-serif text-2xl italic text-maroon-800">{ORG.signatory}</p>
            <div className="mx-auto mt-1 h-px w-40 bg-maroon-800" />
            <p className="mt-1 text-[10px] uppercase tracking-wide text-slate-500">Authorised signatory</p>
          </div>
        </div>
      </div>
    </div>
  );
}
