import { NextResponse } from "next/server";
import { z } from "zod";
import { getCitizenById, getCitizenByLagId, addAccessLog } from "@/lib/db";
import { verifyCitizenQrToken } from "@/lib/qr";

const VerifySchema = z.object({
  identifier: z.string().min(3),
  institutionName: z.string().default("Demo Institution"),
});

export async function POST(req: Request) {
  try {
    const { identifier, institutionName } = VerifySchema.parse(await req.json());
    let citizen = getCitizenByLagId(identifier) || getCitizenById(identifier);

    if (!citizen && identifier.includes(".")) {
      const payload = await verifyCitizenQrToken(identifier);
      if (payload) {
        citizen = getCitizenById(payload.citizenId);
      }
    }

    if (!citizen) {
      return NextResponse.json(
        { error: "CitizenID or QR token not found / invalid" },
        { status: 404 }
      );
    }

    addAccessLog({
      citizenId: citizen.citizenId,
      institutionName,
      dataSegment: "identity_verify",
      action: "Verified CitizenID / QR",
      status: "ALLOWED",
    });

    const maskedLag =
      citizen.lagId.slice(0, 3) +
      "***" +
      citizen.lagId.slice(Math.max(3, citizen.lagId.length - 3));

    return NextResponse.json({
      verified: citizen.profile.verification_status,
      citizenId: citizen.citizenId,
      maskedLagId: maskedLag,
      fullName: `${citizen.profile.first_name} ${citizen.profile.last_name}`,
      gender: citizen.profile.gender || "Male",
      imageUrl: citizen.profile.image_url,
      responseTimeMs: 42,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed" },
      { status: 400 }
    );
  }
}
