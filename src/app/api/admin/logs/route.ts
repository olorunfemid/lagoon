import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export async function GET() {
  if (!fs.existsSync(DB_PATH)) {
    return NextResponse.json({
      stats: { citizens: 0, grants: 0, logs: 0, blocked: 0 },
      logs: [],
      grants: [],
    });
  }
  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  const logs = (db.logs || []).sort((a: { timestamp: string }, b: { timestamp: string }) =>
    b.timestamp.localeCompare(a.timestamp)
  );
  const grants = db.grants || [];
  const citizens = db.citizens || [];
  return NextResponse.json({
    stats: {
      citizens: citizens.length,
      grants: grants.length,
      logs: logs.length,
      blocked: logs.filter((l: { status: string }) => l.status === "BLOCKED").length,
    },
    logs,
    grants,
  });
}
