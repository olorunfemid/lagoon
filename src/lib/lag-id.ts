import { z } from "zod";

export const LagProfileSchema = z.object({
  lag_id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  middle_name: z.string().nullable().optional(),
  date_of_birth: z.string().optional().default("1998-05-14"),
  gender: z.string().nullable().optional(),
  marital_status: z.string().nullable().optional(),
  phone_number: z.string().optional().default("+2348000000000"),
  email: z.string().optional().default("resident@lagos.gov.ng"),
  address: z.string().optional().default("Lagos, Nigeria"),
  state_of_origin: z.string().optional().default("Lagos"),
  nationality: z.string().optional().default("Nigerian"),
  occupation: z.string().optional().default("Resident"),
  place_of_birth: z.string().optional(),
  image_url: z.string().nullable().optional(),
  date_of_registration: z.string().nullable().optional(),
  verification_status: z.boolean().default(true),
});

export type LagProfile = z.infer<typeof LagProfileSchema>;

const BASE_URL =
  process.env.LAG_API_BASE_URL ||
  "https://hackathon-api.dev.identikosharedsolutions.com";
const API_KEY = process.env.LAG_API_KEY || "";

const MOCK_PROFILES: LagProfile[] = [
  {
    lag_id: "LAG100001",
    first_name: "Adeola",
    last_name: "Johnson",
    middle_name: "Oluwaseun",
    date_of_birth: "1996-04-12",
    gender: "Female",
    marital_status: "Single",
    phone_number: "+2348031112233",
    email: "adeola.johnson@mail.com",
    address: "22 Admiralty Way, Lekki Phase 1, Lagos",
    state_of_origin: "Lagos",
    nationality: "Nigerian",
    occupation: "Product Designer",
    image_url: null,
    verification_status: true,
  },
  {
    lag_id: "LAG100002",
    first_name: "Chinedum",
    last_name: "Okafor",
    middle_name: "Emeka",
    date_of_birth: "2001-09-22",
    gender: "Male",
    marital_status: "Single",
    phone_number: "+2348021234567",
    email: "chinedu.okafor@mail.com",
    address: "14 Marina Road, Lagos Island",
    state_of_origin: "Anambra",
    nationality: "Nigerian",
    occupation: "Software Engineer",
    image_url: null,
    verification_status: true,
  },
];

async function lagFetch(path: string, init?: RequestInit) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "X-API-Key": API_KEY,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`LAG-ID API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export async function listSampleResidents(page = 0, limit = 20) {
  try {
    const json = await lagFetch(
      `/api/v1/identity/verify?page=${page}&limit=${limit}`
    );
    const content = z.array(LagProfileSchema).parse(json?.data?.content ?? []);
    return {
      source: "live" as const,
      content,
      totalElements: json?.data?.totalElements ?? content.length,
      totalPages: json?.data?.totalPages ?? 1,
    };
  } catch {
    return {
      source: "mock" as const,
      content: MOCK_PROFILES,
      totalElements: MOCK_PROFILES.length,
      totalPages: 1,
    };
  }
}

export async function lookupLagId(lagId: string) {
  const cleanId = lagId.trim().toUpperCase();
  try {
    const json = await lagFetch(`/api/v1/identity/lag/${encodeURIComponent(cleanId)}`);
    const profile = LagProfileSchema.parse(json?.data);
    return { source: "live" as const, profile };
  } catch {
    const mock = MOCK_PROFILES.find((p) => p.lag_id === cleanId);
    if (mock) return { source: "mock" as const, profile: mock };
    return null;
  }
}

export async function batchLookupLagIds(lagIds: string[]) {
  try {
    const json = await lagFetch(`/api/v1/identity/lag/batch`, {
      method: "POST",
      body: JSON.stringify({ lag_ids: lagIds }),
    });
    return { source: "live" as const, data: json?.data };
  } catch {
    const results = lagIds.map((id) => {
      const clean = id.trim().toUpperCase();
      const found = MOCK_PROFILES.find((p) => p.lag_id === clean);
      return found
        ? { lag_id: clean, status: "FOUND", message: "Record found.", identity: found }
        : { lag_id: clean, status: "NOT_FOUND", message: "Record not found.", identity: null };
    });
    return {
      source: "mock" as const,
      data: {
        requested_count: lagIds.length,
        found_count: results.filter((r) => r.status === "FOUND").length,
        not_found_count: results.filter((r) => r.status === "NOT_FOUND").length,
        invalid_count: 0,
        results,
      },
    };
  }
}
