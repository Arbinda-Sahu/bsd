import type { ReactNode } from "react";
import { PortalShell } from "@/components/PortalShell";

export const metadata = { title: "Admin" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PortalShell
      title="Admin portal"
      links={[
        { href: "/admin", label: "Dashboard", exact: true },
        { href: "/admin/approvals", label: "Approvals" },
        { href: "/admin/cash-entry", label: "Cash Entry" },
        { href: "/admin/members", label: "Members" },
        { href: "/admin/events", label: "Events" },
        { href: "/admin/settings", label: "Fees" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
