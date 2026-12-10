import { Policy } from "@/components/Policy";
import { ORG } from "@/lib/org";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Policy title="Terms of Membership">
      <p>
        These terms govern enrollment, fees, and use of this website by {ORG.name}, {ORG.addressShort}.
        By submitting an application or making a payment, you agree to them.
      </p>
      <p>
        Membership is open to people who wish to take part in the community life of the samaaj in Dhakuakhana.
        Submitting the form does not by itself make you a member. The office reviews each application and may approve or decline it.
      </p>
      <p>
        After approval you receive an official Membership ID (for example BSD-2026-001). The one-time enrollment fee and the monthly renewal fee are the amounts shown on this website at the time you pay. Those amounts are set by the office and may be revised for future periods.
      </p>
      <p>
        A digital identity card is issued only after the enrollment fee is received. The card is for identification within the samaaj. It is not a government identity document.
      </p>
      <p>
        Monthly renewal keeps your membership active. Online payments are processed in Indian Rupees by Razorpay. Cash payments are accepted at the office and recorded against your Membership ID.
      </p>
      <p>
        Event collections published on the home page are reported by the organisers for community transparency. They are separate from your personal fee ledger.
      </p>
      <p>
        You agree to give a correct name, mobile number, address, and photograph, and to keep your password private. The office may suspend a membership that was obtained with false particulars.
      </p>
      <p>
        Questions about these terms can be raised at the office during {ORG.hours}. See the Contact page for the address{ORG.phone ? `, phone ${ORG.phone}` : ""}{ORG.email ? `, and email ${ORG.email}` : ""}.
      </p>
    </Policy>
  );
}
