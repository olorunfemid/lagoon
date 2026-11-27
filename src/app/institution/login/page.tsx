"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const INSTITUTION_OPTIONS = [
  { type: "Bank/MFB", defaultName: "Zenith Bank" },
  { type: "Insurance Company", defaultName: "AXA Mansard Insurance" },
  { type: "LandLord/Property management", defaultName: "Lekki Properties Ltd" },
  { type: "BNPL Lender", defaultName: "Carbon BNPL" },
  { type: "Ministry of Lands", defaultName: "Ministry of Lands" },
  { type: "Ministry of Education", defaultName: "Ministry of Education" },
] as const;

export default function InstitutionLoginPage() {
  const router = useRouter();
  const [institutionType, setInstitutionType] = useState<string>(
    INSTITUTION_OPTIONS[0].type
  );
  const [institutionName, setInstitutionName] = useState<string>(
    INSTITUTION_OPTIONS[0].defaultName
  );
  const [password, setPassword] = useState("password");
  const [error, setError] = useState("");

  function handleTypeChange(nextType: string) {
    setInstitutionType(nextType);
    const match = INSTITUTION_OPTIONS.find((o) => o.type === nextType);
    if (match) setInstitutionName(match.defaultName);
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password !== "password") {
      setError('Invalid password. Use "password" for the hackathon demo.');
      return;
    }
    localStorage.setItem("institutionType", institutionType);
    localStorage.setItem("institutionName", institutionName.trim() || institutionType);
    router.push("/institution");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <ThemeToggle />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 space-y-6 shadow-sm dark:shadow-none">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Institutions Login</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select your institution category
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Institution Type
              </label>
              <select
                value={institutionType}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              >
                {INSTITUTION_OPTIONS.map((opt) => (
                  <option key={opt.type} value={opt.type}>
                    {opt.type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Organization Name
              </label>
              <input
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                required
                className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Password <span className="text-slate-400">(use: password)</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            {error && <p className="text-xs text-rose-500">{error}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-sky-500 text-slate-950 font-semibold text-sm hover:bg-sky-400"
            >
              Sign In to Institutions
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
