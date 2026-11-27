"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldAlert, RefreshCw } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminPage() {
  const [data, setData] = useState<{
    stats: { citizens: number; grants: number; logs: number; blocked: number };
    logs: Array<{
      id: string;
      institutionName: string;
      dataSegment: string;
      action: string;
      status: string;
      timestamp: string;
    }>;
  } | null>(null);

  async function load() {
    const res = await fetch("/api/admin/logs");
    if (res.ok) setData(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <ShieldAlert className="h-6 w-6 text-amber-500" /> Admin & Compliance Portal
              </h1>
              <p className="text-xs text-slate-500">
                Platform-wide NDPR audit logs & anomaly monitoring
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={load}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <ThemeToggle />
          </div>
        </div>

        {data && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Verified Citizens", val: data.stats.citizens },
                { label: "Consent Grants", val: data.stats.grants },
                { label: "Total Queries", val: data.stats.logs },
                { label: "Blocked / Anomalies", val: data.stats.blocked },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4"
                >
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className="text-2xl font-bold mt-1">{s.val}</p>
                </div>
              ))}
            </div>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
              <h2 className="font-semibold">Immutable Platform Audit Log</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2 pr-4">Institution</th>
                      <th className="py-2 pr-4">Segment</th>
                      <th className="py-2 pr-4">Action</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {data.logs.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 pr-4 font-medium">{l.institutionName}</td>
                        <td className="py-2 pr-4 text-xs capitalize">{l.dataSegment}</td>
                        <td className="py-2 pr-4 text-xs">{l.action}</td>
                        <td className="py-2 pr-4">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              l.status === "ALLOWED"
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                        <td className="py-2 pr-4 text-xs text-slate-500">
                          {new Date(l.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
