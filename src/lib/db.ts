import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { LagProfile } from "./lag-id";

export type DataSegment =
  | "financial"
  | "tenancy"
  | "bnpl"
  | "traffic"
  | "criminal"
  | "location";

export interface LocationLog {
  id: string;
  citizenId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface ServiceApplication {
  id: string;
  citizenId: string;
  lagId: string;
  citizenName: string;
  institutionName: string;
  institutionType: string;
  serviceName: string;
  latitude: number;
  longitude: number;
  status: "SUBMITTED" | "DATA_REQUESTED" | "APPROVED";
  createdAt: string;
}

export interface LandProperty {
  id: string;
  ownerLagId: string;
  ownerName: string;
  title: string;
  location: string;
  cOfONumber: string;
  assignedBy: string;
  createdAt: string;
}

export interface StudentRecord {
  id: string;
  lagId: string;
  fullName: string;
  schoolName: string;
  bankName: string;
  accountNumber: string;
  bursaryPaid: boolean;
  mappedBy: string;
  createdAt: string;
}

export interface TrustScoreRecord {
  compositeScore: number;
  financialScore: number;
  tenancyScore: number;
  bnplScore: number;
  trafficScore: number;
  criminalFlag: "CLEAR" | "FLAGGED";
  disputedSegments: DataSegment[];
  updatedAt: string;
}

export interface CitizenRecord {
  citizenId: string;
  lagId: string;
  profile: LagProfile;
  walletBalance: number;
  dailySpendLimit: number;
  walletFrozen: boolean;
  activeLoanAmount: number;
  disabledSegments?: DataSegment[];
  trustScore: TrustScoreRecord;
  createdAt: string;
}

export interface ConsentGrant {
  id: string;
  citizenId: string;
  lagId: string;
  institutionName: string;
  institutionType: string;
  dataSegment: DataSegment;
  duration: string;
  status: "PENDING" | "ACTIVE" | "REVOKED" | "DENIED";
  createdAt: string;
  updatedAt: string;
}

export interface AccessLog {
  id: string;
  citizenId: string;
  institutionName: string;
  dataSegment: string;
  action: string;
  status: "ALLOWED" | "BLOCKED" | "REVOKED";
  timestamp: string;
}

export interface WalletTransaction {
  id: string;
  citizenId: string;
  type: "CREDIT" | "DEBIT" | "LOAN_DISBURSEMENT" | "LOAN_REPAYMENT";
  amount: number;
  description: string;
  createdAt: string;
}

interface DbShape {
  citizens: CitizenRecord[];
  grants: ConsentGrant[];
  logs: AccessLog[];
  transactions: WalletTransaction[];
  locationLogs: LocationLog[];
  applications: ServiceApplication[];
  properties: LandProperty[];
  students: StudentRecord[];
}

export const DB_PATH =
  process.env.VERCEL || process.env.NODE_ENV === "production"
    ? path.join("/tmp", "lagoon-db.json")
    : path.join(process.cwd(), "data", "db.json");

function ensureDb(): DbShape {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial: DbShape = {
      citizens: [],
      grants: [],
      logs: [],
      transactions: [],
      locationLogs: [],
      applications: [],
      properties: [],
      students: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Partial<DbShape>;
  return {
    citizens: parsed.citizens || [],
    grants: parsed.grants || [],
    logs: parsed.logs || [],
    transactions: parsed.transactions || [],
    locationLogs: parsed.locationLogs || [],
    applications: parsed.applications || [],
    properties: parsed.properties || [],
    students: parsed.students || [],
  };
}

function saveDb(db: DbShape) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export function upsertCitizenFromLag(profile: LagProfile): CitizenRecord {
  const db = ensureDb();
  const existing = db.citizens.find((c) => c.lagId === profile.lag_id);
  if (existing) {
    existing.profile = profile;
    saveDb(db);
    return existing;
  }
  const citizen: CitizenRecord = {
    citizenId: crypto.randomUUID(),
    lagId: profile.lag_id,
    profile,
    walletBalance: 15000,
    dailySpendLimit: 20000,
    walletFrozen: false,
    activeLoanAmount: 0,
    trustScore: {
      compositeScore: 742,
      financialScore: 760,
      tenancyScore: 810,
      bnplScore: 705,
      trafficScore: 830,
      criminalFlag: "CLEAR",
      disputedSegments: [],
      updatedAt: new Date().toISOString(),
    },
    createdAt: new Date().toISOString(),
  };
  db.citizens.push(citizen);
  db.transactions.push({
    id: crypto.randomUUID(),
    citizenId: citizen.citizenId,
    type: "CREDIT",
    amount: 15000,
    description: "Initial CitizenID Wallet onboarding credit",
    createdAt: new Date().toISOString(),
  });
  saveDb(db);
  return citizen;
}

export function getCitizenByLagId(lagId: string) {
  const db = ensureDb();
  return db.citizens.find(
    (c) => c.lagId.toUpperCase() === lagId.trim().toUpperCase()
  );
}

export function getCitizenById(citizenId: string) {
  const db = ensureDb();
  return db.citizens.find((c) => c.citizenId === citizenId);
}

export function listGrantsForCitizen(citizenId: string) {
  const db = ensureDb();
  return db.grants
    .filter((g) => g.citizenId === citizenId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createConsentRequest(input: {
  citizenId: string;
  lagId: string;
  institutionName: string;
  institutionType: string;
  dataSegment: DataSegment;
  duration?: string;
}) {
  const db = ensureDb();
  const grant: ConsentGrant = {
    id: crypto.randomUUID(),
    citizenId: input.citizenId,
    lagId: input.lagId,
    institutionName: input.institutionName,
    institutionType: input.institutionType,
    dataSegment: input.dataSegment,
    duration: input.duration || "30-day",
    status: "PENDING",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.grants.push(grant);
  saveDb(db);
  return grant;
}

export function updateConsentStatus(
  grantId: string,
  status: "ACTIVE" | "REVOKED" | "DENIED"
) {
  const db = ensureDb();
  const grant = db.grants.find((g) => g.id === grantId);
  if (!grant) return null;
  grant.status = status;
  grant.updatedAt = new Date().toISOString();
  if (status === "REVOKED") {
    db.logs.push({
      id: crypto.randomUUID(),
      citizenId: grant.citizenId,
      institutionName: grant.institutionName,
      dataSegment: grant.dataSegment,
      action: "Citizen revoked consent",
      status: "REVOKED",
      timestamp: new Date().toISOString(),
    });
  }
  saveDb(db);
  return grant;
}

export function hasActiveConsent(
  citizenId: string,
  institutionName: string,
  dataSegment: DataSegment
) {
  const db = ensureDb();
  return db.grants.some(
    (g) =>
      g.citizenId === citizenId &&
      g.institutionName.toLowerCase() === institutionName.toLowerCase() &&
      g.dataSegment === dataSegment &&
      g.status === "ACTIVE"
  );
}

export function addAccessLog(entry: Omit<AccessLog, "id" | "timestamp">) {
  const db = ensureDb();
  const log: AccessLog = {
    ...entry,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  };
  db.logs.push(log);
  saveDb(db);
  return log;
}

export function listAccessLogs(citizenId: string) {
  const db = ensureDb();
  return db.logs
    .filter((l) => l.citizenId === citizenId)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function toggleDispute(citizenId: string, segment: DataSegment) {
  const db = ensureDb();
  const citizen = db.citizens.find((c) => c.citizenId === citizenId);
  if (!citizen) return null;
  const idx = citizen.trustScore.disputedSegments.indexOf(segment);
  if (idx >= 0) {
    citizen.trustScore.disputedSegments.splice(idx, 1);
  } else {
    citizen.trustScore.disputedSegments.push(segment);
  }
  saveDb(db);
  return citizen;
}

export function listTransactions(citizenId: string) {
  const db = ensureDb();
  return db.transactions
    .filter((t) => t.citizenId === citizenId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function walletAction(
  citizenId: string,
  action: "TOPUP" | "PAY" | "LOAN" | "REPAY" | "TOGGLE_FREEZE",
  amount = 0,
  description = ""
) {
  const db = ensureDb();
  const citizen = db.citizens.find((c) => c.citizenId === citizenId);
  if (!citizen) return { error: "Citizen not found" };

  if (action === "TOGGLE_FREEZE") {
    citizen.walletFrozen = !citizen.walletFrozen;
    saveDb(db);
    return { citizen };
  }

  if (citizen.walletFrozen) {
    return { error: "Wallet is frozen" };
  }

  if (action === "TOPUP") {
    if (citizen.walletBalance + amount > 50000) {
      return { error: "Exceeds CBN Tier 1 ₦50,000 wallet cap" };
    }
    citizen.walletBalance += amount;
    db.transactions.push({
      id: crypto.randomUUID(),
      citizenId,
      type: "CREDIT",
      amount,
      description: description || "Wallet Top-Up",
      createdAt: new Date().toISOString(),
    });
  } else if (action === "PAY") {
    if (amount > citizen.walletBalance) {
      return { error: "Insufficient wallet balance" };
    }
    citizen.walletBalance -= amount;
    db.transactions.push({
      id: crypto.randomUUID(),
      citizenId,
      type: "DEBIT",
      amount,
      description: description || "Merchant QR Payment",
      createdAt: new Date().toISOString(),
    });
  } else if (action === "LOAN") {
    if (citizen.activeLoanAmount > 0) {
      return { error: "An active micro-loan already exists" };
    }
    if (citizen.trustScore.compositeScore < 400) {
      return { error: "Trust Score below 400 minimum" };
    }
    if (citizen.walletBalance + amount > 50000) {
      return { error: "Disbursement would exceed ₦50,000 wallet cap" };
    }
    citizen.activeLoanAmount = amount;
    citizen.walletBalance += amount;
    db.transactions.push({
      id: crypto.randomUUID(),
      citizenId,
      type: "LOAN_DISBURSEMENT",
      amount,
      description: `Instant Micro-Loan (${amount.toLocaleString()} NGN)`,
      createdAt: new Date().toISOString(),
    });
  } else if (action === "REPAY") {
    if (citizen.activeLoanAmount <= 0) {
      return { error: "No active micro-loan to repay" };
    }
    const repayAmt = Math.min(amount || citizen.activeLoanAmount, citizen.activeLoanAmount);
    if (repayAmt > citizen.walletBalance) {
      return { error: "Insufficient wallet balance for repayment" };
    }
    citizen.walletBalance -= repayAmt;
    citizen.activeLoanAmount -= repayAmt;
    db.transactions.push({
      id: crypto.randomUUID(),
      citizenId,
      type: "LOAN_REPAYMENT",
      amount: repayAmt,
      description: description || `Micro-Loan Repayment (₦${repayAmt.toLocaleString()})`,
      createdAt: new Date().toISOString(),
    });
  }

  saveDb(db);
  return { citizen };
}


export function addLocationLog(
  citizenId: string,
  latitude: number,
  longitude: number
) {
  const db = ensureDb();
  const entry: LocationLog = {
    id: crypto.randomUUID(),
    citizenId,
    latitude,
    longitude,
    timestamp: new Date().toISOString(),
  };
  db.locationLogs.push(entry);
  saveDb(db);
  return entry;
}

export function listLocationLogs(citizenId: string) {
  const db = ensureDb();
  return db.locationLogs
    .filter((l) => l.citizenId === citizenId)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function createServiceApplication(input: {
  citizenId: string;
  lagId: string;
  citizenName: string;
  institutionName: string;
  institutionType: string;
  serviceName: string;
  latitude: number;
  longitude: number;
}) {
  const db = ensureDb();
  const app: ServiceApplication = {
    id: crypto.randomUUID(),
    ...input,
    status: "SUBMITTED",
    createdAt: new Date().toISOString(),
  };
  db.applications.push(app);
  saveDb(db);
  return app;
}

export function listApplicationsForInstitution(institutionName: string) {
  const db = ensureDb();
  return db.applications
    .filter(
      (a) =>
        a.institutionName.toLowerCase() === institutionName.trim().toLowerCase()
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function updateApplicationStatus(
  id: string,
  status: ServiceApplication["status"]
) {
  const db = ensureDb();
  const app = db.applications.find((a) => a.id === id);
  if (!app) return null;
  app.status = status;
  saveDb(db);
  return app;
}

export function assignLandProperty(input: {
  ownerLagId: string;
  ownerName: string;
  title: string;
  location: string;
  cOfONumber: string;
  assignedBy: string;
}) {
  const db = ensureDb();
  const prop: LandProperty = {
    id: crypto.randomUUID(),
    ...input,
    ownerLagId: input.ownerLagId.trim().toUpperCase(),
    createdAt: new Date().toISOString(),
  };
  db.properties.push(prop);
  saveDb(db);
  return prop;
}

export function listPropertiesForOwner(lagId: string) {
  const db = ensureDb();
  return db.properties
    .filter((p) => p.ownerLagId.toUpperCase() === lagId.trim().toUpperCase())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}


export function upsertStudent(input: {
  lagId: string;
  fullName: string;
  schoolName: string;
  mappedBy: string;
}) {
  const db = ensureDb();
  const cleanId = input.lagId.trim().toUpperCase();
  const existing = db.students.find((s) => s.lagId === cleanId);
  if (existing) {
    existing.fullName = input.fullName;
    existing.schoolName = input.schoolName;
    saveDb(db);
    return existing;
  }
  const student: StudentRecord = {
    id: crypto.randomUUID(),
    lagId: cleanId,
    fullName: input.fullName,
    schoolName: input.schoolName,
    bankName: "",
    accountNumber: "",
    bursaryPaid: false,
    mappedBy: input.mappedBy,
    createdAt: new Date().toISOString(),
  };
  db.students.push(student);
  saveDb(db);
  return student;
}

export function listStudents() {
  const db = ensureDb();
  return db.students.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getStudentByLagId(lagId: string) {
  const db = ensureDb();
  return db.students.find(
    (s) => s.lagId.toUpperCase() === lagId.trim().toUpperCase()
  );
}

export function updateStudent(
  lagId: string,
  patch: { bankName?: string; accountNumber?: string; bursaryPaid?: boolean }
) {
  const db = ensureDb();
  const student = db.students.find(
    (s) => s.lagId.toUpperCase() === lagId.trim().toUpperCase()
  );
  if (!student) return null;
  if (patch.bankName !== undefined) student.bankName = patch.bankName;
  if (patch.accountNumber !== undefined) student.accountNumber = patch.accountNumber;
  if (patch.bursaryPaid !== undefined) student.bursaryPaid = patch.bursaryPaid;
  saveDb(db);
  return student;
}


export function toggleDisabledSegment(citizenId: string, segment: DataSegment) {
  const db = ensureDb();
  const citizen = db.citizens.find((c) => c.citizenId === citizenId);
  if (!citizen) return null;
  if (!citizen.disabledSegments) citizen.disabledSegments = [];
  const idx = citizen.disabledSegments.indexOf(segment);
  if (idx >= 0) {
    citizen.disabledSegments.splice(idx, 1);
  } else {
    citizen.disabledSegments.push(segment);
  }
  saveDb(db);
  return citizen;
}
