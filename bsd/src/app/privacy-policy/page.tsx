import { Policy } from "@/components/Policy";
import { ORG } from "@/lib/org";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <Policy title="Privacy Policy">
      <p>
        {ORG.name} collects only what is needed to run membership, fees, and community events for families in Dhakuakhana, Assam.
      </p>
      <p>
        When you apply, we store your name, father or spouse’s name, mobile number, optional email, address, date of birth, blood group, passport photograph, and a hashed password. We also store your application number, membership status, fee ledger, and receipts.
      </p>
      <p>
        We use this information to review applications, issue a Membership ID, collect enrollment and monthly fees, show you your own dues, and print your identity card. Administrators of the samaaj can see member records for these purposes. We do not sell personal information.
      </p>
      <p>
        The public Quick Pay search shows a shortened name and billing status. It does not show your address, photograph, or full contact details.
      </p>
      <p>
        Photographs and event banners are stored with Cloudinary. Online card, UPI, and netbanking payments are handled by Razorpay; we do not store your full card number or UPI PIN. Razorpay receives the amount, your name, and a payment reference so the payment can be completed and reconciled.
      </p>
      <p>
        Session login uses an HTTP-only cookie on this website. Keep your password to yourself. You may ask the office to correct your address, photograph, or mobile number.
      </p>
      <p>
        Records are kept for as long as the samaaj needs them for membership, accounting, and any legal retention period. To ask a question about your data, visit {ORG.address}{ORG.email ? ` or write to ${ORG.email}` : ""}.
      </p>
    </Policy>
  );
}
