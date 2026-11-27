import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { batchLookupLagIds } from "@/lib/lag-id";
import type { ConsentGrant } from "@/lib/db";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const institutionName = searchParams.get("institutionName") || "";

  if (!fs.existsSync(DB_PATH)) {
    return NextResponse.json({ requests: [] });
  }

  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as {
    grants: ConsentGrant[];
  };

  const filtered = (db.grants || [])
    .filter(
      (g) =>
        g.institutionName.toLowerCase() === institutionName.trim().toLowerCase()
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (filtered.length === 0) {
    return NextResponse.json({ requests: [] });
  }

  const uniqueLagIds = Array.from(new Set(filtered.map((g) => g.lagId)));
  const batch = await batchLookupLagIds(uniqueLagIds);
  const identityMap = new Map<
    string,
    { first_name: string; last_name: string; occupation?: string }
  >();

  for (const item of batch.data?.results || []) {
    if (item.status === "FOUND" && item.identity) {
      identityMap.set(item.lag_id, item.identity);
    }
  }

  const requests = filtered.map((g) => {
    const profile = identityMap.get(g.lagId);
    return {
      ...g,
      citizenName: profile
        ? `${profile.first_name} ${profile.last_name}`
        : g.lagId,
      occupation: profile?.occupation || "Resident",
    };
  });

  return NextResponse.json({ requests });
}
