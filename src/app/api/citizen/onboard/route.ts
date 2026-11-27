import { NextResponse } from "next/server";
import { z } from "zod";
import { lookupLagId } from "@/lib/lag-id";
import {
  upsertCitizenFromLag,
  listGrantsForCitizen,
  listAccessLogs,
  listTransactions,
  addLocationLog,
  listLocationLogs,
  listPropertiesForOwner,
} from "@/lib/db";
import { signCitizenQrToken, generateQrDataUrl } from "@/lib/qr";

const BodySchema = z.object({
  lagId: z.string().min(3),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export async function POST(req: Request) {
  try {
    const { lagId, latitude, longitude } = BodySchema.parse(await req.json());
    const found = await lookupLagId(lagId);
    if (!found) {
      return NextResponse.json(
        { error: `No active LAG-ID record found for ${lagId}` },
        { status: 404 }
      );
    }
    const citizen = upsertCitizenFromLag(found.profile);
    if (typeof latitude === "number" && typeof longitude === "number") {
      addLocationLog(citizen.citizenId, latitude, longitude);
    }
    const qrToken = await signCitizenQrToken({
      citizenId: citizen.citizenId,
      lagId: citizen.lagId,
    });
    const qrDataUrl = await generateQrDataUrl(qrToken);

    return NextResponse.json({
      source: found.source,
      citizen,
      qrToken,
      qrDataUrl,
      grants: listGrantsForCitizen(citizen.citizenId),
      logs: listAccessLogs(citizen.citizenId),
      transactions: listTransactions(citizen.citizenId),
      locationLogs: listLocationLogs(citizen.citizenId),
      properties: listPropertiesForOwner(citizen.lagId),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Onboarding failed" },
      { status: 400 }
    );
  }
}
