import { NextResponse } from "next/server";
import { z } from "zod";
import {
  assignLandProperty,
  listPropertiesForOwner,
  getCitizenByLagId,
  upsertCitizenFromLag,
} from "@/lib/db";
import { lookupLagId } from "@/lib/lag-id";

const AssignSchema = z.object({
  ownerLagId: z.string().min(3),
  title: z.string().min(3),
  location: z.string().min(3),
  cOfONumber: z.string().min(3),
  assignedBy: z.string().default("Ministry of Lands"),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lagId = searchParams.get("lagId") || "";
  return NextResponse.json({
    properties: lagId ? listPropertiesForOwner(lagId) : [],
  });
}

export async function POST(req: Request) {
  try {
    const body = AssignSchema.parse(await req.json());
    let citizen = getCitizenByLagId(body.ownerLagId);
    if (!citizen) {
      const found = await lookupLagId(body.ownerLagId);
      if (!found) {
        return NextResponse.json(
          { error: `No LAG-ID record found for ${body.ownerLagId}` },
          { status: 404 }
        );
      }
      citizen = upsertCitizenFromLag(found.profile);
    }

    const property = assignLandProperty({
      ownerLagId: citizen.lagId,
      ownerName: `${citizen.profile.first_name} ${citizen.profile.last_name}`,
      title: body.title,
      location: body.location,
      cOfONumber: body.cOfONumber,
      assignedBy: body.assignedBy,
    });
    return NextResponse.json({ property });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to assign property" },
      { status: 400 }
    );
  }
}
