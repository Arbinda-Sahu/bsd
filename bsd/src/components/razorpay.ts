"use client";
declare global { interface Window { Razorpay: any } }
function loadScript() {
  return new Promise<boolean>((res) => {
    if (window.Razorpay) return res(true);
    const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(true); s.onerror = () => res(false); document.body.appendChild(s);
  });
}
/** Creates a server-side order, opens Checkout, verifies on success. Resolves with the receipt number. */
export async function payWithRazorpay(body: { membershipCode: string; type: "ENROLLMENT" | "MONTHLY"; dueIds?: string[] }): Promise<string> {
  if (!(await loadScript())) throw new Error("Could not load Razorpay. Check your connection.");
  const r = await fetch("/api/razorpay/create-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const o = await r.json(); if (!r.ok) throw new Error(o.error || "Could not start payment");
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: o.key, order_id: o.orderId, amount: o.amount, currency: "INR", name: "Bhojpuri Samaaj Dhakuakhana",
      description: body.type === "ENROLLMENT" ? "Enrollment Fee" : "Monthly Renewal", prefill: { name: o.name }, theme: { color: "#7a1f2b" },
      handler: async (resp: any) => {
        const v = await fetch("/api/razorpay/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) });
        const d = await v.json();
        v.ok ? resolve(d.receiptNo) : reject(new Error(d.error || "Verification failed. If money was deducted, it will be reconciled automatically."));
      },
      modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
    });
    rzp.on("payment.failed", (e: any) => reject(new Error(e.error?.description || "Payment failed")));
    rzp.open();
  });
}
