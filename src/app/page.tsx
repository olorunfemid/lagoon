import Link from "next/link";
import { ShieldCheck, Building2, UserCheck, ArrowRight, Lock } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col justify-between p-6 md:p-12 transition-colors">
      <div className="max-w-5xl mx-auto w-full space-y-12">
        <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/lagoon-logo.jpg"
              alt="Lagoon Logo"
              className="h-10 w-10 rounded-xl object-cover border border-emerald-500/40"
            />
            <div>
              <h1 className="text-xl font-bold tracking-tight">Lagoon</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by LAG-ID Sandbox
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              Hackathon Demo
            </span>
            <ThemeToggle />
          </div>
        </header>

        <section className="space-y-6 max-w-3xl">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
            Turn <span className="text-emerald-600 dark:text-emerald-400">LAG-ID</span>{" "}
            into a portable, consent-managed trust profile.
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Institutions verify identity and query segmented trust scores in under 3
            seconds—without ever receiving raw PII. Citizens control every access
            grant in real time.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <Link
            href="/citizen/login"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 hover:border-emerald-500/60 transition-all space-y-4 shadow-sm dark:shadow-none"
          >
            <div className="h-12 w-12 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <UserCheck className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-semibold flex items-center gap-2">
                Citizen Portal
                <ArrowRight className="h-5 w-5 opacity-60 group-hover:translate-x-1 transition-transform" />
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Sign in with your LAG-ID to access your Digital ID & QR, Banking,
                Car Insurance, Property Rentals, BNPL, Land Ownership checks, and
                Micro-Wallet.
              </p>
            </div>
          </Link>

          <Link
            href="/institution/login"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 hover:border-sky-500/60 transition-all space-y-4 shadow-sm dark:shadow-none"
          >
            <div className="h-12 w-12 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-semibold flex items-center gap-2">
                Institutions
                <ArrowRight className="h-5 w-5 opacity-60 group-hover:translate-x-1 transition-transform" />
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Sign in as a Bank/MFB, Insurance Company, Landlord, BNPL Lender,
                or Lands Ownership registry to run tailored, consent-gated services.
              </p>
            </div>
          </Link>
        </section>
      </div>

      <footer className="max-w-5xl mx-auto w-full pt-12 border-t border-slate-200 dark:border-slate-900 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" /> Signal-only architecture · Zero raw PII shared
        </span>
        <span>NDPR & CBN Tier 1 Compliant</span>
      </footer>
    </main>
  );
}
