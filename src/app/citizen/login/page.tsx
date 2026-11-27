"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface SampleResident {
  lag_id: string;
  first_name: string;
  last_name: string;
}

export default function CitizenLoginPage() {
  const router = useRouter();
  const [lagId, setLagId] = useState("LAG100002");
  const [password, setPassword] = useState("password");
  const [samples, setSamples] = useState<SampleResident[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/lag-id/samples?limit=6")
      .then((r) => r.json())
      .then((res) => setSamples(res.content || []))
      .catch(() => {});
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== "password") {
      setError('Invalid password. Use "password" for the hackathon demo.');
      return;
    }
    setLoading(true);
    try {
      const coords = await new Promise<{ latitude: number; longitude: number }>(
        (resolve) => {
          if (typeof navigator !== "undefined" && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (pos) =>
                resolve({
                  latitude: Number(pos.coords.latitude.toFixed(5)),
                  longitude: Number(pos.coords.longitude.toFixed(5)),
                }),
              () => resolve({ latitude: 6.5244, longitude: 3.3792 }),
              { timeout: 3000 }
            );
          } else {
            resolve({ latitude: 6.5244, longitude: 3.3792 });
          }
        }
      );

      const res = await fetch("/api/citizen/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lagId: lagId.trim(),
          latitude: coords.latitude,
          longitude: coords.longitude,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "LAG-ID not found");
      localStorage.setItem("citizenLagId", json.citizen.lagId);
      localStorage.setItem("citizenCoords", JSON.stringify(coords));
      router.push("/citizen");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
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
            <img
              src="/images/lagoon-logo.jpg"
              alt="Lagoon Logo"
              className="h-10 w-10 rounded-xl object-cover border border-emerald-500/40"
            />
            <div>
              <h1 className="text-xl font-bold">Lagoon Citizen Login</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sign in with your LAG-ID
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                LAG-ID
              </label>
              <input
                value={lagId}
                onChange={(e) => setLagId(e.target.value)}
                placeholder="e.g. LAG100002"
                required
                className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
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
                className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {error && <p className="text-xs text-rose-500">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading ? "Verifying LAG-ID..." : "Sign In to Citizen Portal"}
            </button>
          </form>

          {samples.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs text-slate-500">Quick-fill sample LAG-IDs:</p>
              <div className="flex flex-wrap gap-1.5">
                {samples.map((s) => (
                  <button
                    key={s.lag_id}
                    type="button"
                    onClick={() => setLagId(s.lag_id)}
                    className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    {s.lag_id} ({s.first_name})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
