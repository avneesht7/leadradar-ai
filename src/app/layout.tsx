import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { DemoDataProvider } from "@/context/demo-data-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LeadRadar AI",
    template: "%s | LeadRadar AI",
  },
  description:
    "Discover. Verify. Qualify. A B2B lead intelligence dashboard portfolio demo using fictional data.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DemoDataProvider>
          <AppShell>{children}</AppShell>
        </DemoDataProvider>
      </body>
    </html>
  );
}
