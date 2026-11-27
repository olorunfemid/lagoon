"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Search,
  ShieldAlert,
  CheckCircle2,
  Users,
  LogOut,
  RefreshCw,
  MapPin,
  FileText,
  GraduationCap,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LocationMap } from "@/components/LocationMap";

const TYPE_CONFIG: Record<
  string,
  {
    segment: "financial" | "tenancy" | "bnpl" | "traffic";
    segmentLabel: string;
    serviceTitle: string;
    serviceDesc: string;
  }
> = {
  "Bank/MFB": {
    segment: "financial",
    segmentLabel: "Financial Credit Score",
    serviceTitle: "KYC Onboarding & Micro-Loan Underwriting",
    serviceDesc: "Verify citizen identity and query Financial Credit Score in <3s.",
  },
  "Insurance Company": {
    segment: "traffic",
    segmentLabel: "Traffic Risk Index",
    serviceTitle: "Motor Premium Pricing & Policy Issuance",
    serviceDesc: "Query Traffic Risk Index to price car insurance fairly.",
  },
  "LandLord/Property management": {
    segment: "tenancy",
    segmentLabel: "Tenancy Score",
    serviceTitle: "Tenant Screening & Rental History",
    serviceDesc: "Verify applicant identity and query Tenancy Score before lease.",
  },
  "BNPL Lender": {
    segment: "bnpl",
    segmentLabel: "BNPL & Micro-loan Index",
    serviceTitle: "BNPL Installment Limit Approval",
    serviceDesc: "Check BNPL repayment rate and active defaults.",
  },
  "Ministry of Lands": {
    segment: "tenancy",
    segmentLabel: "Land Ownership & History",
    serviceTitle: "C-of-O & Property Ownership Registry",
    serviceDesc:
      "Assign landed properties to citizens and trigger individual consent-gated data requests.",
  },
  "Ministry of Education": {
    segment: "financial",
    segmentLabel: "Student Bursary Registry",
    serviceTitle: "Student Mapping & Bursary Disbursement",
    serviceDesc:
      "Batch-map LAG-ID citizens as students, view bank details, and mark bursaries as paid.",
  },
};

interface InstitutionRequestRow {
  id: string;
  lagId: string;
  citizenName: string;
  occupation: string;
  dataSegment: string;
  status: string;
  createdAt: string;
}

interface ApplicationRow {
  id: string;
  lagId: string;
  citizenName: string;
  serviceName: string;
  latitude: number;
  longitude: number;
  status: string;
  createdAt: string;
}

interface SampleCitizen {
  lag_id: string;
  first_name: string;
  last_name: string;
  verification_status: boolean;
}

export default function InstitutionPage() {
  const [institutionType, setInstitutionType] = useState("Bank/MFB");
  const [institutionName, setInstitutionName] = useState("Zenith Bank");
  const [lagId, setLagId] = useState("LAG100002");

  const [verifyData, setVerifyData] = useState<Record<string, unknown> | null>(null);
  const [verifyError, setVerifyError] = useState("");

  const [scoreData, setScoreData] = useState<Record<string, unknown> | null>(null);
  const [scoreMsg, setScoreMsg] = useState("");

  const [requests, setRequests] = useState<InstitutionRequestRow[]>([]);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [allUsers, setAllUsers] = useState<SampleCitizen[]>([]);
  const [selectedSegments, setSelectedSegments] = useState<Record<string, string>>({});
  const [ministryMsg, setMinistryMsg] = useState("");

  // Ministry of Lands property assignment
  const [propLagId, setPropLagId] = useState("LAG100001");
  const [propTitle, setPropTitle] = useState("Plot 14, Admiralty Way");
  const [propLocation, setPropLocation] = useState("Lekki Phase 1, Lagos");
  const [propCofo, setPropCofo] = useState("LAG-COFO-2026-1042");
  const [propMsg, setPropMsg] = useState("");

  // Ministry of Education state
  const [eduLagIds, setEduLagIds] = useState("LAG100001, LAG100002");
  const [eduSchool, setEduSchool] = useState("Lagos State University (LASU)");
  const [students, setStudents] = useState<
    Array<{
      id: string;
      lagId: string;
      fullName: string;
      schoolName: string;
      bankName: string;
      accountNumber: string;
      bursaryPaid: boolean;
    }>
  >([]);
  const [eduMsg, setEduMsg] = useState("");
  const [mapCoords, setMapCoords] = useState<{
    citizenName: string;
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    const savedType = localStorage.getItem("institutionType") || "Bank/MFB";
    const savedName = localStorage.getItem("institutionName") || "Zenith Bank";
    if (TYPE_CONFIG[savedType]) setInstitutionType(savedType);
    setInstitutionName(savedName);
    loadRequests(savedName);
    loadApplications(savedName);

    if (savedType === "Ministry of Lands") {
      fetch("/api/lag-id/samples?limit=50")
        .then((r) => r.json())
        .then((res) => setAllUsers(res.content || []))
        .catch(() => {});
    }
    if (savedType === "Ministry of Education") {
      loadStudents();
    }
  }, []);

  async function loadStudents() {
    const res = await fetch("/api/education");
    if (res.ok) {
      const json = await res.json();
      setStudents(json.students || []);
    }
  }

  async function loadRequests(name = institutionName) {
    const res = await fetch(
      `/api/institution/requests?institutionName=${encodeURIComponent(name)}`
    );
    if (res.ok) {
      const json = await res.json();
      setRequests(json.requests || []);
    }
  }

  async function loadApplications(name = institutionName) {
    const res = await fetch(
      `/api/applications?institutionName=${encodeURIComponent(name)}`
    );
    if (res.ok) {
      const json = await res.json();
      setApplications(json.applications || []);
    }
  }

  const config = TYPE_CONFIG[institutionType] || TYPE_CONFIG["Bank/MFB"];

  async function verifyIdentity() {
    setVerifyError("");
    setVerifyData(null);
    const res = await fetch("/api/identity/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: lagId, institutionName }),
    });
    const json = await res.json();
    if (!res.ok) {
      setVerifyError(json.error || "Verification failed");
      return;
    }
    setVerifyData(json);
  }

  async function requestConsent() {
    setScoreMsg("Sending consent request...");
    setScoreData(null);
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId,
        institutionName,
        institutionType,
        dataSegment: config.segment,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setScoreMsg(`Consent request sent to ${lagId} for ${config.segmentLabel}.`);
      await loadRequests();
    } else {
      setScoreMsg(json.error || "Failed to send consent request.");
    }
  }

  async function queryService() {
    setScoreMsg("");
    setScoreData(null);
    const res = await fetch("/api/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId,
        institutionName,
        segment: config.segment,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setScoreMsg(json.message || json.error || "Access denied");
      return;
    }
    setScoreData(json.signal || json);
  }

  async function requestApplicationData(app: ApplicationRow, segment: string) {
    const res = await fetch("/api/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicationId: app.id,
        lagId: app.lagId,
        institutionName,
        institutionType,
        dataSegment: segment,
      }),
    });
    if (res.ok) {
      await loadApplications();
      await loadRequests();
    }
  }

  async function triggerMinistryRequest(targetLagId: string) {
    const seg = selectedSegments[targetLagId] || "tenancy";
    setMinistryMsg(`Sending ${seg} approval request to ${targetLagId}...`);
    await fetch("/api/citizen/onboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lagId: targetLagId }),
    });
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId: targetLagId,
        institutionName,
        institutionType,
        dataSegment: seg,
      }),
    });
    if (res.ok) {
      setMinistryMsg(
        `Approval request for "${seg}" sent to ${targetLagId}. User must approve in their Citizen Portal.`
      );
      await loadRequests();
    } else {
      setMinistryMsg("Failed to send request.");
    }
  }

  async function handleAssignProperty(e: React.FormEvent) {
    e.preventDefault();
    setPropMsg("Assigning property...");
    const res = await fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ownerLagId: propLagId,
        title: propTitle,
        location: propLocation,
        cOfONumber: propCofo,
        assignedBy: institutionName,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setPropMsg(`Assigned "${propTitle}" to ${json.property.ownerName} (${json.property.ownerLagId}).`);
    } else {
      setPropMsg(json.error || "Failed to assign property");
    }
  }

  async function mapStudentsBatch(e: React.FormEvent) {
    e.preventDefault();
    setEduMsg("Fetching citizens via LAG-ID batch API...");
    const lagIds = eduLagIds
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/education", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagIds,
        schoolName: eduSchool,
        mappedBy: institutionName,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setEduMsg(`Mapped ${json.mappedCount} citizen(s) as students.`);
      await loadStudents();
    } else {
      setEduMsg(json.error || "Failed to map students");
    }
  }

  async function toggleBursaryPaid(lagIdToUpdate: string, currentPaid: boolean) {
    await fetch("/api/education", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lagId: lagIdToUpdate,
        bursaryPaid: !currentPaid,
      }),
    });
    await loadStudents();
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Building2 className="h-6 w-6 text-sky-500" /> {institutionName}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {institutionType} · {config.serviceTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/institution/login"
              className="text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center gap-1"
            >
              <LogOut className="h-3.5 w-3.5" /> Switch Institution
            </Link>
            <Link
              href="/citizen"
              className="text-xs px-3 py-2 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
            >
              Citizen Portal →
            </Link>
            <ThemeToggle />
          </div>
        </div>

        {/* Target Citizen */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="text-xs font-medium text-slate-500">
              Target Citizen LAG-ID
            </label>
            <input
              value={lagId}
              onChange={(e) => setLagId(e.target.value)}
              className="mt-1 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3.5 py-2 text-sm"
            />
          </div>
          <p className="text-xs text-slate-500 md:pb-2.5">{config.serviceDesc}</p>
        </section>

        <div className="grid md:grid-cols-2 gap-6">
          {/* 1. Verify Identity (Table Output) */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
            <h2 className="font-semibold flex items-center gap-2">
              <Search className="h-4 w-4 text-sky-500" /> 1. Instant Identity Verify
            </h2>
            <button
              onClick={verifyIdentity}
              className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-semibold text-sm hover:bg-sky-400"
            >
              Verify CitizenID
            </button>
            {verifyError && <p className="text-xs text-rose-500">{verifyError}</p>}
            {verifyData && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      (verifyData.imageUrl as string) ||
                      (String(verifyData.gender).toLowerCase() === "female"
                        ? "/images/female.png"
                        : "/images/male.png")
                    }
                    alt="Verified Citizen"
                    className="h-12 w-12 rounded-full object-cover border border-sky-500/40"
                  />
                  <div>
                    <p className="font-semibold text-sm">{String(verifyData.fullName)}</p>
                    <p className="text-xs text-slate-500">{String(verifyData.maskedLagId)}</p>
                  </div>
                </div>
                <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {Object.entries(verifyData).map(([k, v]) => (
                      <tr key={k}>
                        <td className="py-2 px-3 font-medium text-slate-500 capitalize">{k}</td>
                        <td className="py-2 px-3 font-semibold">{String(v ?? "—")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 2. Consent-Gated Score (Table Output) */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
            <h2 className="font-semibold flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-500" /> 2. {config.segmentLabel}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={requestConsent}
                className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-medium"
              >
                Request Consent
              </button>
              <button
                onClick={queryService}
                className="flex-1 py-2 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="h-4 w-4" /> Query {config.segmentLabel}
              </button>
            </div>
            {scoreMsg && <p className="text-xs text-amber-600 dark:text-amber-400">{scoreMsg}</p>}
            {scoreData && (
              <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {Object.entries(scoreData).map(([k, v]) => (
                    <tr key={k}>
                      <td className="py-2 px-3 font-medium text-slate-500 capitalize">{k}</td>
                      <td className="py-2 px-3 font-semibold">
                        {typeof v === "object" && v !== null ? JSON.stringify(v) : String(v)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>

        {/* Incoming Citizen Service Applications (with Location + Request Data) */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-sky-500" /> Citizen Service Applications ({institutionName})
            </h2>
            <button
              onClick={() => loadApplications()}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center gap-1"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
          {applications.length === 0 ? (
            <p className="text-sm text-slate-500">
              No citizen applications submitted to {institutionName} yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2 pr-4">Citizen</th>
                    <th className="py-2 pr-4">Service</th>
                    <th className="py-2 pr-4">Location (Lat, Lng)</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-2.5 pr-4 font-medium">
                        {app.citizenName} <span className="text-xs text-slate-500">({app.lagId})</span>
                      </td>
                      <td className="py-2.5 pr-4">{app.serviceName}</td>
                      <td className="py-2.5 pr-4 font-mono text-xs">
                        {app.latitude}, {app.longitude}{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setMapCoords({
                              citizenName: app.citizenName,
                              latitude: app.latitude,
                              longitude: app.longitude,
                            })
                          }
                          className="text-sky-500 underline ml-1"
                        >
                          View Map
                        </button>
                      </td>
                      <td className="py-2.5 pr-4 text-xs">{app.status}</td>
                      <td className="py-2.5 pr-4">
                        <button
                          onClick={() => requestApplicationData(app, config.segment)}
                          className="px-3 py-1 rounded-lg bg-sky-500 text-slate-950 text-xs font-semibold hover:bg-sky-400"
                        >
                          Request {config.segment} Data
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Scoped Pending / Approved Users Table */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-500" /> Pending & Approved Users ({institutionName})
            </h2>
            <button
              onClick={() => loadRequests()}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center gap-1"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
          {requests.length === 0 ? (
            <p className="text-sm text-slate-500">No user requests yet for {institutionName}.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2 pr-4">Citizen</th>
                    <th className="py-2 pr-4">LAG-ID</th>
                    <th className="py-2 pr-4">Requested Service</th>
                    <th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-4 font-medium">{r.citizenName}</td>
                      <td className="py-2.5 pr-4 text-xs text-slate-500">{r.lagId}</td>
                      <td className="py-2.5 pr-4 capitalize">{r.dataSegment}</td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            r.status === "ACTIVE"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : r.status === "PENDING"
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                              : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Ministry of Lands: Assign Property + All Users */}
        {institutionType === "Ministry of Lands" && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-900/60 p-6 space-y-4">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-emerald-500" /> Assign Landed Property to Citizen
              </h2>
              <form onSubmit={handleAssignProperty} className="grid md:grid-cols-4 gap-3">
                <input
                  value={propLagId}
                  onChange={(e) => setPropLagId(e.target.value)}
                  placeholder="Owner LAG-ID"
                  required
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                />
                <input
                  value={propTitle}
                  onChange={(e) => setPropTitle(e.target.value)}
                  placeholder="Property Title"
                  required
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                />
                <input
                  value={propLocation}
                  onChange={(e) => setPropLocation(e.target.value)}
                  placeholder="Location"
                  required
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                />
                <input
                  value={propCofo}
                  onChange={(e) => setPropCofo(e.target.value)}
                  placeholder="C-of-O Number"
                  required
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="md:col-span-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400"
                >
                  Assign Property to Citizen
                </button>
              </form>
              {propMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400">{propMsg}</p>}
            </section>

            <section className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-900/60 p-6 space-y-4">
              <div>
                <h2 className="font-semibold text-lg">Ministry of Lands — All LAG-ID Citizens</h2>
                <p className="text-xs text-slate-500">
                  Trigger an individual data segment request requiring user approval.
                </p>
              </div>
              {ministryMsg && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  {ministryMsg}
                </p>
              )}
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2 pr-4">LAG-ID</th>
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Data Segment</th>
                      <th className="py-2 pr-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {allUsers.map((u) => (
                      <tr key={u.lag_id}>
                        <td className="py-2 pr-4 font-mono text-xs">{u.lag_id}</td>
                        <td className="py-2 pr-4">
                          {u.first_name} {u.last_name}
                        </td>
                        <td className="py-2 pr-4">
                          <select
                            value={selectedSegments[u.lag_id] || "tenancy"}
                            onChange={(e) =>
                              setSelectedSegments((prev) => ({
                                ...prev,
                                [u.lag_id]: e.target.value,
                              }))
                            }
                            className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-2 py-1 text-xs"
                          >
                            <option value="tenancy">Land / Tenancy</option>
                            <option value="financial">Financial</option>
                            <option value="traffic">Traffic</option>
                            <option value="location">Location</option>
                            <option value="criminal">Criminal Flag</option>
                          </select>
                        </td>
                        <td className="py-2 pr-4">
                          <button
                            onClick={() => triggerMinistryRequest(u.lag_id)}
                            className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400"
                          >
                            Request Approval
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
        {/* Ministry of Education: Batch Student Mapping & Bursary */}
        {institutionType === "Ministry of Education" && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-900/60 p-6 space-y-4">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-emerald-500" /> Map Citizens as Students (Batch LAG-ID)
              </h2>
              <form onSubmit={mapStudentsBatch} className="grid md:grid-cols-3 gap-3">
                <input
                  value={eduLagIds}
                  onChange={(e) => setEduLagIds(e.target.value)}
                  placeholder="Comma-separated LAG-IDs (e.g. LAG100001, LAG100002)"
                  required
                  className="md:col-span-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                />
                <input
                  value={eduSchool}
                  onChange={(e) => setEduSchool(e.target.value)}
                  placeholder="Institution / School Name"
                  required
                  className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="md:col-span-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400"
                >
                  Fetch & Map Students via LAG-ID Batch API
                </button>
              </form>
              {eduMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400">{eduMsg}</p>}
            </section>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg">Mapped Student-Citizens & Bursary Status</h2>
                <button
                  onClick={loadStudents}
                  className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center gap-1"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh
                </button>
              </div>
              {students.length === 0 ? (
                <p className="text-sm text-slate-500">No students mapped yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2 pr-4">LAG-ID</th>
                        <th className="py-2 pr-4">Student Name</th>
                        <th className="py-2 pr-4">School</th>
                        <th className="py-2 pr-4">Bank Name</th>
                        <th className="py-2 pr-4">Account Number</th>
                        <th className="py-2 pr-4">Bursary Paid</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {students.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2.5 pr-4 font-mono text-xs">{s.lagId}</td>
                          <td className="py-2.5 pr-4 font-medium">{s.fullName}</td>
                          <td className="py-2.5 pr-4 text-xs">{s.schoolName}</td>
                          <td className="py-2.5 pr-4 text-xs">{s.bankName || "Not provided"}</td>
                          <td className="py-2.5 pr-4 font-mono text-xs">{s.accountNumber || "—"}</td>
                          <td className="py-2.5 pr-4">
                            <label className="inline-flex items-center gap-2 cursor-pointer text-xs">
                              <input
                                type="checkbox"
                                checked={s.bursaryPaid}
                                onChange={() => toggleBursaryPaid(s.lagId, s.bursaryPaid)}
                                className="h-4 w-4 accent-emerald-500"
                              />
                              <span>{s.bursaryPaid ? "Paid" : "Unpaid"}</span>
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {mapCoords && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">
                Citizen Location — {mapCoords.citizenName}
              </h3>
              <button
                onClick={() => setMapCoords(null)}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800"
              >
                Close
              </button>
            </div>
            <LocationMap
              latitude={mapCoords.latitude}
              longitude={mapCoords.longitude}
              heightClass="h-64"
            />
          </div>
        </div>
      )}
    </main>
  );
}
