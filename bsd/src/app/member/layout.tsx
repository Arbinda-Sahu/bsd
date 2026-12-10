import type { ReactNode } from "react";
import { PortalShell } from "@/components/PortalShell";

export const metadata = { title: "Member" };

export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <PortalShell
      title="Member portal"
      links={[
        { href: "/member", label: "Dashboard", exact: true },
        { href: "/member/id-card", label: "ID Card" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
