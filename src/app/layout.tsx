import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lagoon — LAG-ID Trust & Consent Platform",
  description:
    "Consent-managed digital identity, trust score, and micro-wallet powered by LAG-ID.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
        {children}
      </body>
    </html>
  );
}
