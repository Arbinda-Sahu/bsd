import { Policy } from "@/components/Policy";
import { ORG } from "@/lib/org";

export const metadata = { title: "Refund Policy" };

export default function RefundPage() {
  return (
    <Policy title="Refund & Cancellation Policy">
      <p>
        Enrollment fees and monthly renewal fees paid to {ORG.name} support community activities in Dhakuakhana. Please check the amount on the payment screen before you pay. All amounts are in Indian Rupees (₹).
      </p>
      <p>
        If a payment was taken twice for the same fee, or was taken by mistake, write or visit the office within 7 days of the payment with your Membership ID and receipt number. The office will verify the ledger.
      </p>
      <p>
        Approved online refunds are sent back to the original payment method through Razorpay. Banks and UPI apps typically show the credit within 7–10 working days after Razorpay initiates the refund. The samaaj does not charge a separate refund fee.
      </p>
      <p>
        Cash payments recorded at the office are refunded in cash at the office after the same verification, against the receipt number.
      </p>
      <p>
        A fee that was correctly applied to your enrollment or to a month you chose is not refunded merely because you later decide to leave the samaaj. If the office rejects an application before the enrollment fee is paid, nothing is charged.
      </p>
      <p>
        You can close the Razorpay window before paying; that cancels the attempt and nothing is deducted. If money left your account but the receipt did not appear, wait a few minutes and search again. The payment webhook records a successful capture even if the browser was closed. If it still does not show, contact the office with the Razorpay payment reference.
      </p>
      <p>
        Refund requests: {ORG.address}. Hours: {ORG.hours}.
        {ORG.phone ? ` Phone: ${ORG.phone}.` : ""}
        {ORG.email ? ` Email: ${ORG.email}.` : ""}
      </p>
    </Policy>
  );
}
