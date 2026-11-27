import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCitizenByLagId,
  createConsentRequest,
  updateConsentStatus,
} from "@/lib/db";

const CreateSchema = z.object({
  lagId: z.string(),
  institutionName: z.string(),
  institutionType: z.string(),
  dataSegment: z.enum(["financial", "tenancy", "bnpl", "traffic", "criminal", "location"]),
  duration: z.string().optional(),
});

const PatchSchema = z.object({
  grantId: z.string(),
  status: z.enum(["ACTIVE", "REVOKED", "DENIED"]),
});

export async function POST(req: Request) {
  try {
    const body = CreateSchema.parse(await req.json());
    const citizen = getCitizenByLagId(body.lagId);
    if (!citizen) {
      return NextResponse.json(
        { error: "Citizen has not onboarded to CitizenID yet" },
        { status: 404 }
      );
    }
    const grant = createConsentRequest({
      citizenId: citizen.citizenId,
      lagId: citizen.lagId,
      institutionName: body.institutionName,
      institutionType: body.institutionType,
      dataSegment: body.dataSegment,
      duration: body.duration,
    });
    return NextResponse.json({ grant });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = PatchSchema.parse(await req.json());
    const grant = updateConsentStatus(body.grantId, body.status);
    if (!grant) {
      return NextResponse.json({ error: "Grant not found" }, { status: 404 });
    }
    return NextResponse.json({ grant });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
