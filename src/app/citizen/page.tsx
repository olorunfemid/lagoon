"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  QrCode,
  Wallet,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Landmark,
  Car,
  Home,
  CreditCard,
  MapPin,
  LayoutDashboard,
  LogOut,
  Navigation,
  X,
  GraduationCap,
  Menu,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LocationMap } from "@/components/LocationMap";

interface CitizenData {
  citizen: {
    citizenId: string;
    lagId: string;
    profile: {
      first_name: string;
      last_name: string;
      gender?: string | null;
      occupation: string;
      address: string;
      image_url?: string | null;
      verification_status: boolean;
    };
    walletBalance: number;
    walletFrozen: boolean;
    activeLoanAmount: number;
    disabledSegments?: string[];
    trustScore: {
      compositeScore: number;
      financialScore: number;
      tenancyScore: number;
      bnplScore: number;
      trafficScore: number;
      criminalFlag: string;
      disputedSegments: string[];
    };
  };
  qrDataUrl: string;
  grants: Array<{
    id: string;
    institutionName: string;
    institutionType: string;
    dataSegment: string;
    duration: string;
    status: string;
  }>;
  logs: Array<{
    id: string;
    institutionName: string;
    dataSegment: string;
    action: string;
    status: string;
    timestamp: string;
  }>;
  transactions: Array<{
    id: string;
    type: string;
    amount: number;
    description: string;
    createdAt: string;
  }>;
  locationLogs: Array<{
    id: string;
    latitude: number;
    longitude: number;
    timestamp: string;
  }>;
  properties: Array<{
    id: string;
    ownerLagId: string;
    ownerName: string;
    title: string;
    location: string;
    cOfONumber: string;
    assignedBy: string;
    createdAt: string;
  }>;
}

type TabKey = "overview" | "banking" | "insurance" | "rent" | "bnpl" | "land" | "bursary";

const BASE_NAV_ITEMS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "Overview & ID", icon: <LayoutDashboard className="h-4 w-4" /> },
  { key: "banking", label: "Banking / MFB", icon: <Landmark className="h-4 w-4" /> },
  { key: "insurance", label: "Car Insurance", icon: <Car className="h-4 w-4" /> },
  { key: "rent", label: "Rent & Properties", icon: <Home className="h-4 w-4" /> },
  { key: "bnpl", label: "BNPL Service", icon: <CreditCard className="h-4 w-4" /> },
  { key: "land", label: "Land Ownership", icon: <MapPin className="h-4 w-4" /> },
];

export default function CitizenPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<CitizenData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [serviceMsg, setServiceMsg] = useState("");
  const [imgError, setImgError] = useState(false);

  // Consent data preview modal
  const [selectedGrant, setSelectedGrant] = useState<CitizenData["grants"][0] | null>(null);

  // Land ownership search state
  const [targetLandLagId, setTargetLandLagId] = useState("LAG100001");
  const [landSearchStatus, setLandSearchStatus] = useState("");
  const [validatedProperties, setValidatedProperties] = useState<CitizenData["properties"]>([]);

  const [propertyQuery, setPropertyQuery] = useState("");
  const [studentInfo, setStudentInfo] = useState<{
    lagId: string;
    schoolName: string;
    bankName: string;
    accountNumber: string;
    bursaryPaid: boolean;
  } | null>(null);
  const [bankNameInput, setBankNameInput] = useState("");
  const [accountNumberInput, setAccountNumberInput] = useState("");
  const [bursaryMsg, setBursaryMsg] = useState("");
  const [obData, setObData] = useState<{
    products: Array<{
      product_code: string;
      bank_name: string;
      product_name: string;
      interest_rate: string;
    }>;
    statement: { totalInflow: number; totalOutflow: number; netCashflow: number };
  } | null>(null);

  useEffect(() => {
    const savedLagId = localStorage.getItem("citizenLagId") || "LAG100002";
    onboard(savedLagId);
  }, []);

  async function onboard(lagId: string) {
    setLoading(true);
    setImgError(false);
    try {
      const res = await fetch("/api/citizen/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lagId }),
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        const eduRes = await fetch(`/api/education?lagId=${encodeURIComponent(json.citizen.lagId)}`);
        if (eduRes.ok) {
          const eduJson = await eduRes.json();
          setStudentInfo(eduJson.student || null);
          if (eduJson.student) {
            setBankNameInput(eduJson.student.bankName || "");
            setAccountNumberInput(eduJson.student.accountNumber || "");
          }
        }
        const obRes = await fetch(`/api/openbanking?lagId=${encodeURIComponent(json.citizen.lagId)}`);
        if (obRes.ok) setObData(await obRes.json());
      }
    } finally {
      setLoading(false);
    }
  }

  async function refreshCitizen() {
    if (!data) return;
    const res = await fetch(`/api/citizen/${data.citizen.lagId}`);
    if (res.ok) setData(await res.json());
    const obRes = await fetch(`/api/openbanking?lagId=${encodeURIComponent(data.citizen.lagId)}`);
    if (obRes.ok) setObData(await obRes.json());
  }

  async function handleConsent(grantId: string, status: "ACTIVE" | "REVOKED" | "DENIED") {
    await fetch("/api/consent", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grantId, status }),
    });
    await refreshCitizen();
  }

  async function handleDispute(segment: string) {
    if (!data) return;
    await fetch("/api/score", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lagId: data.citizen.lagId, segment }),
    });
    await refreshCitizen();
  }

  async function handleWallet(
    action: "TOPUP" | "PAY" | "LOAN" | "REPAY" | "TOGGLE_FREEZE",
    amount = 0,
    description = ""
  ) {
    if (!data) return;
    setStatusMsg("");
    const res = await fetch("/api/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lagId: data.citizen.lagId, action, amount, description }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error || "Wallet action failed");
      return;
    }
    await refreshCitizen();
  }

  async function applyService(
    institutionName: string,
    institutionType: string,
    serviceName: string
  ) {
    if (!data) return;
    setServiceMsg("Submitting application...");
    const savedCoords = localStorage.getItem("citizenCoords");
    const coords = savedCoords
      ? (JSON.parse(savedCoords) as { latitude: number; longitude: number })
      : { latitude: 6.5244, longitude: 3.3792 };

    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId: data.citizen.lagId,
        institutionName,
        institutionType,
        serviceName,
        latitude: coords.latitude,
        longitude: coords.longitude,
      }),
    });
    if (res.ok) {
      setServiceMsg(
        `Application for "${serviceName}" sent to ${institutionName} with your location (${coords.latitude}, ${coords.longitude}). They can now request your data.`
      );
      await refreshCitizen();
    } else {
      setServiceMsg("Failed to submit application.");
    }
  }

  async function requestLandSearch() {
    if (!data) return;
    setLandSearchStatus("Checking ownership validation consent...");
    setValidatedProperties([]);

    await fetch("/api/citizen/onboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lagId: targetLandLagId.trim() }),
    });

    const checkRes = await fetch("/api/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId: targetLandLagId.trim(),
        institutionName: `Citizen Search (${data.citizen.lagId})`,
        segment: "tenancy",
      }),
    });

    if (checkRes.ok) {
      const propRes = await fetch(
        `/api/properties?lagId=${encodeURIComponent(targetLandLagId.trim())}`
      );
      const propJson = await propRes.json();
      setValidatedProperties(propJson.properties || []);
      setLandSearchStatus(
        propJson.properties?.length
          ? `Ownership validated for ${targetLandLagId.trim().toUpperCase()}.`
          : `Consent approved, but ${targetLandLagId.trim().toUpperCase()} has no assigned properties yet.`
      );
      return;
    }

    await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId: targetLandLagId.trim(),
        institutionName: `Citizen Search (${data.citizen.lagId})`,
        institutionType: "Ministry of Lands",
        dataSegment: "tenancy",
      }),
    });

    setLandSearchStatus(
      `Validation request sent to ${targetLandLagId.trim().toUpperCase()}. The owner must approve it in their Citizen Portal before you can view their properties.`
    );
  }

  function getAvatarSrc() {
    if (!data) return "/images/male.png";
    if (data.citizen.profile.image_url && !imgError) {
      return data.citizen.profile.image_url;
    }
    return data.citizen.profile.gender?.toLowerCase() === "female"
      ? "/images/female.png"
      : "/images/male.png";
  }

  function getSharedDataPreview(grant: CitizenData["grants"][0]) {
    if (!data) return [];
    const ts = data.citizen.trustScore;
    switch (grant.dataSegment) {
      case "financial":
        return [
          { label: "Financial Credit Score", value: `${ts.financialScore} / 1000` },
          { label: "Credit Tier", value: "PRIME (Signal Only)" },
        ];
      case "tenancy":
        return [
          { label: "Tenancy / Land Score", value: `${ts.tenancyScore} / 1000` },
          { label: "Assigned Properties", value: `${data.properties.length} record(s)` },
        ];
      case "bnpl":
        return [
          { label: "BNPL & Micro-loan Index", value: `${ts.bnplScore} / 1000` },
          { label: "Repayment Rate", value: "96%" },
        ];
      case "traffic":
        return [
          { label: "Traffic Risk Index", value: `${ts.trafficScore} / 1000` },
          { label: "Unpaid Fines", value: "0" },
        ];
      case "location":
        return [
          {
            label: "Latest Login Coordinates",
            value: data.locationLogs[0]
              ? `${data.locationLogs[0].latitude}, ${data.locationLogs[0].longitude}`
              : "6.5244, 3.3792",
          },
        ];
      default:
        return [{ label: "Criminal Flag", value: ts.criminalFlag }];
    }
  }

  const NAV_ITEMS = studentInfo
    ? [
        ...BASE_NAV_ITEMS,
        { key: "bursary" as TabKey, label: "Bursary", icon: <GraduationCap className="h-4 w-4" /> },
      ]
    : BASE_NAV_ITEMS;

  async function toggleGlobalSegment(segment: string) {
    if (!data) return;
    await fetch("/api/citizen/privacy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lagId: data.citizen.lagId, segment }),
    });
    await refreshCitizen();
  }

  function exportProfileJson() {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `citizenid-${data.citizen.lagId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function saveBursaryBank(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setBursaryMsg("Saving bank details...");
    const res = await fetch("/api/education", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId: data.citizen.lagId,
        bankName: bankNameInput,
        accountNumber: accountNumberInput,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setStudentInfo(json.student);
      setBursaryMsg("Bank details saved for Bursary disbursement.");
    } else {
      setBursaryMsg("Failed to save bank details.");
    }
  }

  const properties = [
    { id: 1, title: "2-Bed Flat, Lekki Phase 1", price: "₦3.5M / yr", landlord: "Lekki Properties Ltd" },
    { id: 2, title: "Studio Apartment, Yaba", price: "₦1.4M / yr", landlord: "Mainland Homes" },
    { id: 3, title: "3-Bed Terrace, Ikeja GRA", price: "₦5.2M / yr", landlord: "Ikeja Estates" },
  ].filter((p) => p.title.toLowerCase().includes(propertyQuery.toLowerCase()));

  const loanHistory = (data?.transactions || []).filter(
    (t) => t.type === "LOAN_DISBURSEMENT" || t.type === "LOAN_REPAYMENT"
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (Drawer on mobile, fixed on md+) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between transition-transform duration-200 md:static md:translate-x-0 md:bg-white md:dark:bg-slate-900/50 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/lagoon-logo.jpg"
                alt="Lagoon Logo"
                className="h-8 w-8 rounded-lg object-cover border border-emerald-500/40"
              />
              <div>
                <p className="font-bold text-sm">Lagoon</p>
                <p className="text-[11px] text-slate-500">
                  {data ? data.citizen.lagId : "Loading..."}
                </p>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  setServiceMsg("");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === item.key
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Link
            href="/institution/login"
            className="block text-center text-xs px-3 py-2 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20"
          >
            Institutions →
          </Link>
          <Link
            href="/citizen/login"
            className="flex items-center justify-center gap-1.5 text-xs px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" /> Switch LAG-ID
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-6">
          <header className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-bold">
                  {NAV_ITEMS.find((n) => n.key === activeTab)?.label}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data
                    ? `Welcome, ${data.citizen.profile.first_name} ${data.citizen.profile.last_name}`
                    : "Loading citizen profile..."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={refreshCitizen}
                className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                title="Refresh"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <ThemeToggle />
            </div>
          </header>

          {loading && <p className="text-sm text-slate-500">Loading LAG-ID profile...</p>}

          {data && activeTab === "overview" && (
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Digital ID with Profile Picture */}
              <section className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" /> Verified CitizenID
                </span>
                <div className="flex items-center gap-3">
                  <img
                    src={getAvatarSrc()}
                    onError={() => setImgError(true)}
                    alt="Citizen Avatar"
                    className="h-14 w-14 rounded-full object-cover border border-emerald-500/40"
                  />
                  <div>
                    <h2 className="text-lg font-bold">
                      {data.citizen.profile.first_name} {data.citizen.profile.last_name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {data.citizen.profile.occupation} · {data.citizen.lagId}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3 w-fit mx-auto border border-slate-200">
                  <img src={data.qrDataUrl} alt="CitizenID QR" className="h-32 w-32" />
                </div>
                <p className="text-center text-xs text-slate-500 flex items-center justify-center gap-1">
                  <QrCode className="h-3.5 w-3.5" /> Signed 24h QR
                </p>
              </section>

              {/* Trust Score */}
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-500" /> Trust Score
                  </h3>
                  <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {data.citizen.trustScore.compositeScore}
                    <span className="text-xs text-slate-400">/1000</span>
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  {[
                    { key: "financial", label: "Financial Credit", val: data.citizen.trustScore.financialScore },
                    { key: "tenancy", label: "Tenancy Score", val: data.citizen.trustScore.tenancyScore },
                    { key: "bnpl", label: "BNPL & Micro-loan", val: data.citizen.trustScore.bnplScore },
                    { key: "traffic", label: "Traffic Risk Index", val: data.citizen.trustScore.trafficScore },
                  ].map((seg) => {
                    const disputed = data.citizen.trustScore.disputedSegments.includes(seg.key);
                    return (
                      <div
                        key={seg.key}
                        className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium">{seg.label}</p>
                          <p className="text-xs text-slate-500">
                            {disputed ? "Frozen (Disputed)" : `Score: ${seg.val}`}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDispute(seg.key)}
                          className="text-xs px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700"
                        >
                          {disputed ? "Unfreeze" : "Dispute"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Micro-Wallet */}
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-sky-500" /> Micro-Wallet
                  </h3>
                  <button
                    onClick={() => handleWallet("TOGGLE_FREEZE")}
                    className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800"
                  >
                    {data.citizen.walletFrozen ? "Unfreeze" : "Freeze"}
                  </button>
                </div>
                <div>
                  <p className="text-3xl font-bold">
                    ₦{data.citizen.walletBalance.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">
                    Cap: ₦50,000 · Loan: ₦{data.citizen.activeLoanAmount.toLocaleString()}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    onClick={() => handleWallet("TOPUP", 5000, "Bank Top-Up")}
                    className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium"
                  >
                    +₦5,000
                  </button>
                  <button
                    onClick={() => handleWallet("PAY", 1500, "BRT QR Pay")}
                    className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium"
                  >
                    Pay ₦1.5k
                  </button>
                  <button
                    onClick={() => handleWallet("LOAN", 15000)}
                    className="py-2 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-medium"
                  >
                    Loan ₦15k
                  </button>
                </div>
                {statusMsg && (
                  <p className="text-xs text-amber-500 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> {statusMsg}
                  </p>
                )}
              </section>

              {/* Consent Grants (Click to preview shared data) */}
              <section className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <h3 className="font-semibold">Consent Grants (Real-Time Control)</h3>
                <p className="text-xs text-slate-500">
                  Click any institution below to preview the exact data shared with them.
                </p>
                {data.grants.length === 0 ? (
                  <p className="text-sm text-slate-500">No consent requests yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {data.grants.map((g) => (
                      <div
                        key={g.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedGrant(g)}
                          className="text-left hover:underline"
                        >
                          <p className="font-medium text-sm">
                            {g.institutionName}{" "}
                            <span className="text-xs text-slate-500">
                              ({g.institutionType})
                            </span>
                          </p>
                          <p className="text-xs text-slate-500">
                            Segment: {g.dataSegment} · Status: {g.status}
                          </p>
                        </button>
                        <div className="flex gap-2">
                          {g.status === "PENDING" && (
                            <>
                              <button
                                onClick={() => handleConsent(g.id, "ACTIVE")}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold flex items-center gap-1"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                              </button>
                              <button
                                onClick={() => handleConsent(g.id, "DENIED")}
                                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs"
                              >
                                Deny
                              </button>
                            </>
                          )}
                          {g.status === "ACTIVE" && (
                            <button
                              onClick={() => handleConsent(g.id, "REVOKED")}
                              className="px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-medium flex items-center gap-1"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Revoke
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Location History with OpenStreetMap */}
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Navigation className="h-4 w-4 text-emerald-500" /> Login Location History
                </h3>
                {data.locationLogs[0] && (
                  <LocationMap
                    latitude={data.locationLogs[0].latitude}
                    longitude={data.locationLogs[0].longitude}
                    heightClass="h-36"
                  />
                )}
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {data.locationLogs.length === 0 ? (
                    <p className="text-xs text-slate-500">No location logs yet.</p>
                  ) : (
                    data.locationLogs.map((loc) => (
                      <div
                        key={loc.id}
                        className="text-xs rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-2.5"
                      >
                        <p className="font-mono font-medium">
                          {loc.latitude}, {loc.longitude}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {new Date(loc.timestamp).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Global Privacy Toggles</span>
                    <button
                      onClick={exportProfileJson}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium"
                    >
                      Export JSON
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["financial", "tenancy", "bnpl", "traffic", "location"].map((seg) => {
                      const disabled = data.citizen.disabledSegments?.includes(seg);
                      return (
                        <button
                          key={seg}
                          onClick={() => toggleGlobalSegment(seg)}
                          className={`text-[11px] px-2 py-1 rounded-md border capitalize ${
                            disabled
                              ? "border-rose-500/40 bg-rose-500/15 text-rose-500"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {seg}: {disabled ? "OFF" : "ON"}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          )}

          {data && activeTab === "banking" && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <h2 className="text-lg font-semibold">Banking & MFB Onboarding</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <h3 className="font-semibold">Zenith Bank — Instant Tier-3 Account</h3>
                    <p className="text-xs text-slate-500">
                      Submit onboarding request with your location.
                    </p>
                    <button
                      onClick={() =>
                        applyService("Zenith Bank", "Bank/MFB", "Tier-3 Account Onboarding")
                      }
                      className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
                    >
                      Onboard Now
                    </button>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <h3 className="font-semibold">Kuda MFB — Salary Advance</h3>
                    <p className="text-xs text-slate-500">Up to ₦50,000 micro-loan.</p>
                    <button
                      onClick={() =>
                        applyService("Kuda MFB", "Bank/MFB", "Salary Advance Loan")
                      }
                      className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
                    >
                      Apply with CitizenID
                    </button>
                  </div>
                </div>
                {serviceMsg && <p className="text-sm text-emerald-500">{serviceMsg}</p>}
              </section>

              {obData && (
                <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                  <h2 className="text-lg font-semibold">
                    Open Banking Nigeria — Cashflow & Products (Mock)
                  </h2>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <p className="text-xs text-slate-500">Monthly Inflow</p>
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">
                        ₦{obData.statement.totalInflow.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <p className="text-xs text-slate-500">Monthly Outflow</p>
                      <p className="font-bold text-rose-500">
                        ₦{obData.statement.totalOutflow.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <p className="text-xs text-slate-500">Net Cashflow</p>
                      <p className="font-bold">
                        ₦{obData.statement.netCashflow.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Banking & MFB Loans & Repayment History */}
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    My Banking & MFB Loans & Repayment History
                  </h2>
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    Active Loan: ₦{data.citizen.activeLoanAmount.toLocaleString()}
                  </span>
                  {data.citizen.activeLoanAmount > 0 && (
                    <button
                      onClick={() => handleWallet("REPAY", 5000, "Micro-Loan Repayment")}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
                    >
                      Repay ₦5,000
                    </button>
                  )}
                </div>
                {loanHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No micro-loan disbursements or repayments yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2">Description</th>
                        <th className="py-2">Type</th>
                        <th className="py-2">Amount</th>
                        <th className="py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {loanHistory.map((tx) => (
                        <tr key={tx.id}>
                          <td className="py-2">{tx.description}</td>
                          <td className="py-2 text-xs">{tx.type}</td>
                          <td className="py-2 font-medium">₦{tx.amount.toLocaleString()}</td>
                          <td className="py-2 text-xs text-slate-500">
                            {new Date(tx.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </div>
          )}

          {data && activeTab === "insurance" && (
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
              <h2 className="text-lg font-semibold">Car Insurance</h2>
              <p className="text-sm text-slate-500">
                Your Traffic Risk Index ({data.citizen.trustScore.trafficScore}/1000) qualifies you for discounted motor premiums.
              </p>
              <button
                onClick={() =>
                  applyService("AXA Mansard Insurance", "Insurance Company", "Comprehensive Car Insurance")
                }
                className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-sm font-semibold"
              >
                Request Car Insurance Quote (AXA Mansard)
              </button>
              {serviceMsg && <p className="text-sm text-emerald-500">{serviceMsg}</p>}
            </section>
          )}

          {data && activeTab === "rent" && (
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
              <h2 className="text-lg font-semibold">Search Properties & Apply to Rent</h2>
              <input
                value={propertyQuery}
                onChange={(e) => setPropertyQuery(e.target.value)}
                placeholder="Search Lagos location (e.g. Lekki, Yaba, Ikeja)..."
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-4 py-2 text-sm"
              />
              <div className="grid md:grid-cols-3 gap-4">
                {properties.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <h3 className="font-semibold text-sm">{p.title}</h3>
                    <p className="text-xs text-slate-500">{p.landlord} · {p.price}</p>
                    <button
                      onClick={() =>
                        applyService(p.landlord, "LandLord/Property management", `Rental: ${p.title}`)
                      }
                      className="w-full py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
                    >
                      Apply to Rent
                    </button>
                  </div>
                ))}
              </div>
              {serviceMsg && <p className="text-sm text-emerald-500">{serviceMsg}</p>}
            </section>
          )}

          {data && activeTab === "bnpl" && (
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
              <h2 className="text-lg font-semibold">Buy Now, Pay Later (BNPL)</h2>
              <p className="text-sm text-slate-500">
                BNPL & Micro-loan Index: {data.citizen.trustScore.bnplScore}/1000.
              </p>
              <button
                onClick={() => applyService("Carbon BNPL", "BNPL Lender", "BNPL Credit Line")}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-sm font-semibold"
              >
                Apply for Carbon BNPL Limit
              </button>
              {serviceMsg && <p className="text-sm text-emerald-500">{serviceMsg}</p>}
            </section>
          )}

          {data && activeTab === "land" && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <h2 className="text-lg font-semibold">My Assigned Landed Properties</h2>
                {data.properties.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No properties assigned to {data.citizen.lagId} yet. Ministry of Lands can assign properties to you.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2">Property Title</th>
                        <th className="py-2">Location</th>
                        <th className="py-2">C-of-O Number</th>
                        <th className="py-2">Assigned By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {data.properties.map((p) => (
                        <tr key={p.id}>
                          <td className="py-2 font-medium">{p.title}</td>
                          <td className="py-2">{p.location}</td>
                          <td className="py-2 font-mono text-xs">{p.cOfONumber}</td>
                          <td className="py-2 text-xs text-slate-500">{p.assignedBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
                <h2 className="text-lg font-semibold">Validate Another Citizen&apos;s Land Ownership</h2>
                <p className="text-sm text-slate-500">
                  Enter another citizen&apos;s LAG-ID. They must approve your validation request before you can see their properties.
                </p>
                <div className="flex gap-3">
                  <input
                    value={targetLandLagId}
                    onChange={(e) => setTargetLandLagId(e.target.value)}
                    placeholder="Enter owner LAG-ID (e.g. LAG100001)"
                    className="flex-1 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-4 py-2 text-sm"
                  />
                  <button
                    onClick={requestLandSearch}
                    className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm"
                  >
                    Validate Ownership
                  </button>
                </div>
                {landSearchStatus && (
                  <p className="text-sm text-emerald-600 dark:text-emerald-400">
                    {landSearchStatus}
                  </p>
                )}
                {validatedProperties.length > 0 && (
                  <table className="w-full text-left text-sm mt-2">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2">Owner</th>
                        <th className="py-2">Property Title</th>
                        <th className="py-2">Location</th>
                        <th className="py-2">C-of-O</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {validatedProperties.map((p) => (
                        <tr key={p.id}>
                          <td className="py-2 font-medium">{p.ownerName} ({p.ownerLagId})</td>
                          <td className="py-2">{p.title}</td>
                          <td className="py-2">{p.location}</td>
                          <td className="py-2 font-mono text-xs">{p.cOfONumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </div>
          )}
          {data && activeTab === "bursary" && studentInfo && (
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Student Bursary Portal</h2>
                  <p className="text-xs text-slate-500">
                    Institution: {studentInfo.schoolName}
                  </p>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-semibold ${
                    studentInfo.bursaryPaid
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {studentInfo.bursaryPaid ? "Bursary Paid" : "Pending Disbursement"}
                </span>
              </div>

              <form onSubmit={saveBursaryBank} className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-500">Bank Name</label>
                  <input
                    value={bankNameInput}
                    onChange={(e) => setBankNameInput(e.target.value)}
                    placeholder="e.g. Zenith Bank"
                    required
                    className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500">Account Number</label>
                  <input
                    value={accountNumberInput}
                    onChange={(e) => setAccountNumberInput(e.target.value)}
                    placeholder="e.g. 2001234567"
                    required
                    className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="md:col-span-2 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400"
                >
                  Save Bank Details for Bursary
                </button>
              </form>
              {bursaryMsg && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">{bursaryMsg}</p>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Consent Data Preview Modal */}
      {selectedGrant && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Data Shared with {selectedGrant.institutionName}</h3>
              <button onClick={() => setSelectedGrant(null)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Segment: <strong className="capitalize">{selectedGrant.dataSegment}</strong> · Status: {selectedGrant.status}
            </p>
            <div className="space-y-2">
              {getSharedDataPreview(selectedGrant).map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-sm"
                >
                  <span className="text-slate-500">{item.label}</span>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => setSelectedGrant(null)}
              className="w-full py-2 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
