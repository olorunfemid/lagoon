import { NextResponse } from "next/server";
import { listSampleResidents } from "@/lib/lag-id";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page") || "0");
  const limit = Number(searchParams.get("limit") || "10");
  const data = await listSampleResidents(page, limit);
  return NextResponse.json(data);
}
