import type { Metadata } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import Layout from "@/components/common/Layout";
import { AppProviders } from "@/components/providers/app-providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Vishwa Patrakar Mahasangh",
  description:
    "Empowering journalists, editors, and media professionals worldwide. Upholding democracy, truth, and press safety since 2006.",
  icons: {
    icon: "/favicon.png",
  },
  verification: {
    google: "bcR6KYtiUIapDECaBtt_0T-5Mir7ceMYapn6VE",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>
          <Layout>{children}</Layout>
        </AppProviders>
        <Script
          src="https://www.highperformanceformat.com/4749727d8e8f2508c5ade7011a6c0601/invoke.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
