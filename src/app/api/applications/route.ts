import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCitizenByLagId,
  createServiceApplication,
  listApplicationsForInstitution,
  updateApplicationStatus,
  createConsentRequest,
  type DataSegment,
} from "@/lib/db";

const CreateSchema = z.object({
  lagId: z.string(),
  institutionName: z.string(),
  institutionType: z.string(),
  serviceName: z.string(),
  latitude: z.number().default(6.5244),
  longitude: z.number().default(3.3792),
});

const RequestDataSchema = z.object({
  applicationId: z.string(),
  lagId: z.string(),
  institutionName: z.string(),
  institutionType: z.string(),
  dataSegment: z.enum(["financial", "tenancy", "bnpl", "traffic", "criminal", "location"]),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const institutionName = searchParams.get("institutionName") || "";
  return NextResponse.json({
    applications: listApplicationsForInstitution(institutionName),
  });
}

export async function POST(req: Request) {
  try {
    const body = CreateSchema.parse(await req.json());
    const citizen = getCitizenByLagId(body.lagId);
    if (!citizen) {
      return NextResponse.json({ error: "Citizen not found" }, { status: 404 });
    }
    const application = createServiceApplication({
      citizenId: citizen.citizenId,
      lagId: citizen.lagId,
      citizenName: `${citizen.profile.first_name} ${citizen.profile.last_name}`,
      institutionName: body.institutionName,
      institutionType: body.institutionType,
      serviceName: body.serviceName,
      latitude: body.latitude,
      longitude: body.longitude,
    });
    return NextResponse.json({ application });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid application" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = RequestDataSchema.parse(await req.json());
    const citizen = getCitizenByLagId(body.lagId);
    if (!citizen) {
      return NextResponse.json({ error: "Citizen not found" }, { status: 404 });
    }
    updateApplicationStatus(body.applicationId, "DATA_REQUESTED");
    const grant = createConsentRequest({
      citizenId: citizen.citizenId,
      lagId: citizen.lagId,
      institutionName: body.institutionName,
      institutionType: body.institutionType,
      dataSegment: body.dataSegment as DataSegment,
    });
    return NextResponse.json({ grant });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to request data" },
      { status: 400 }
    );
  }
}
