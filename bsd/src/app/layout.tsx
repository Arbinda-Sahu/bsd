import type { ReactNode } from "react";
import { Nunito } from "next/font/google";
import "./globals.css";
import { Chrome } from "@/components/Chrome";

const nunito = Nunito({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: {
    default: "Bhojpuri Samaaj Dhakuakhana",
    template: "%s · Bhojpuri Samaaj Dhakuakhana",
  },
  description:
    "Membership, fees and community events of Bhojpuri Samaaj Dhakuakhana, Dhakuakhana, Assam.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${nunito.className} min-h-screen bg-saffron-50 text-slate-800 antialiased`}>
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
