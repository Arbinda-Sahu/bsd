export function inr(n: number | string | null | undefined) {
  const num = Number(n ?? 0);
  if (!Number.isFinite(num)) return "₹0";
  return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function statusLabel(status: string) {
  switch (status) {
    case "PENDING_APPROVAL":
      return "Pending approval";
    case "APPROVED_UNPAID":
      return "Approved, fee unpaid";
    case "ACTIVE":
      return "Active";
    case "REJECTED":
      return "Rejected";
    default:
      return status;
  }
}

export function paymentTypeLabel(type: string) {
  return type === "ENROLLMENT" ? "Enrollment" : "Monthly renewal";
}

export function paymentModeLabel(mode: string) {
  return mode === "ONLINE_RAZORPAY" ? "Online (Razorpay)" : "Offline cash";
}
