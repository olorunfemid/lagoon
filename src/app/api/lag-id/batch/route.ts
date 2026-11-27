import { NextResponse } from "next/server";
import { z } from "zod";
import { batchLookupLagIds } from "@/lib/lag-id";

const BodySchema = z.object({
  lag_ids: z.array(z.string()).min(1).max(100),
});

export async function POST(req: Request) {
  try {
    const body = BodySchema.parse(await req.json());
    const result = await batchLookupLagIds(body.lag_ids);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
