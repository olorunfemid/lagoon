import { NextResponse } from "next/server";
import {
  getCitizenByLagId,
  listGrantsForCitizen,
  listAccessLogs,
  listTransactions,
  listLocationLogs,
  listPropertiesForOwner,
} from "@/lib/db";
import { signCitizenQrToken, generateQrDataUrl } from "@/lib/qr";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ lagId: string }> }
) {
  const { lagId } = await params;
  const citizen = getCitizenByLagId(lagId);
  if (!citizen) {
    return NextResponse.json({ error: "Citizen not found" }, { status: 404 });
  }
  const qrToken = await signCitizenQrToken({
    citizenId: citizen.citizenId,
    lagId: citizen.lagId,
  });
  const qrDataUrl = await generateQrDataUrl(qrToken);
  return NextResponse.json({
    citizen,
    qrToken,
    qrDataUrl,
    grants: listGrantsForCitizen(citizen.citizenId),
    logs: listAccessLogs(citizen.citizenId),
    transactions: listTransactions(citizen.citizenId),
    locationLogs: listLocationLogs(citizen.citizenId),
    properties: listPropertiesForOwner(citizen.lagId),
  });
}
