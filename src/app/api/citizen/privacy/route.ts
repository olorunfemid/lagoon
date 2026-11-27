import { NextResponse } from "next/server";
import { z } from "zod";
import { getCitizenByLagId, toggleDisabledSegment } from "@/lib/db";

const BodySchema = z.object({
  lagId: z.string(),
  segment: z.enum(["financial", "tenancy", "bnpl", "traffic", "criminal", "location"]),
});

export async function PATCH(req: Request) {
  try {
    const { lagId, segment } = BodySchema.parse(await req.json());
    const citizen = getCitizenByLagId(lagId);
    if (!citizen) {
      return NextResponse.json({ error: "Citizen not found" }, { status: 404 });
    }
    const updated = toggleDisabledSegment(citizen.citizenId, segment);
    return NextResponse.json({ citizen: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to toggle privacy" },
      { status: 400 }
    );
  }
}
