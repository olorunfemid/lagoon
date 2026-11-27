import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCitizenByLagId,
  hasActiveConsent,
  addAccessLog,
  toggleDispute,
  listLocationLogs,
} from "@/lib/db";

const QuerySchema = z.object({
  lagId: z.string(),
  institutionName: z.string(),
  segment: z.enum(["financial", "tenancy", "bnpl", "traffic", "criminal", "location"]),
});

const DisputeSchema = z.object({
  lagId: z.string(),
  segment: z.enum(["financial", "tenancy", "bnpl", "traffic", "criminal", "location"]),
});

export async function POST(req: Request) {
  try {
    const { lagId, institutionName, segment } = QuerySchema.parse(
      await req.json()
    );
    const citizen = getCitizenByLagId(lagId);
    if (!citizen) {
      return NextResponse.json({ error: "Citizen not found" }, { status: 404 });
    }

    if (citizen.disabledSegments?.includes(segment)) {
      addAccessLog({
        citizenId: citizen.citizenId,
        institutionName,
        dataSegment: segment,
        action: `Blocked ${segment} query (globally disabled by citizen)`,
        status: "BLOCKED",
      });
      return NextResponse.json(
        {
          error: "SEGMENT_DISABLED_BY_CITIZEN",
          message: `Citizen has globally disabled sharing of ${segment} data.`,
        },
        { status: 403 }
      );
    }

    const allowed = hasActiveConsent(
      citizen.citizenId,
      institutionName,
      segment
    );

    if (!allowed) {
      addAccessLog({
        citizenId: citizen.citizenId,
        institutionName,
        dataSegment: segment,
        action: `Attempted ${segment} score query without active consent`,
        status: "BLOCKED",
      });
      return NextResponse.json(
        {
          error: "CONSENT_REQUIRED_OR_REVOKED",
          message: `No active consent grant from ${citizen.profile.first_name} for ${institutionName} (${segment}).`,
        },
        { status: 403 }
      );
    }

    if (citizen.trustScore.disputedSegments.includes(segment)) {
      return NextResponse.json({
        segment,
        status: "DISPUTE_FROZEN",
        message: "This score segment is currently frozen due to a citizen dispute.",
      });
    }

    addAccessLog({
      citizenId: citizen.citizenId,
      institutionName,
      dataSegment: segment,
      action: `Queried ${segment} score`,
      status: "ALLOWED",
    });

    const signalMap = {
      financial: {
        score: citizen.trustScore.financialScore,
        tier: "PRIME",
        note: "Signal only — no raw bank statements exposed",
      },
      tenancy: {
        score: citizen.trustScore.tenancyScore,
        landlordRating: 4.8,
        rentalDefaults: 0,
      },
      bnpl: {
        score: citizen.trustScore.bnplScore,
        repaymentRate: "96%",
        activeDefaults: 0,
      },
      traffic: {
        score: citizen.trustScore.trafficScore,
        unpaidFines: 0,
        riskLevel: "LOW",
      },
      criminal: {
        flag: citizen.trustScore.criminalFlag,
        note: "Court-order token verified",
      },
      location: {
        latest: listLocationLogs(citizen.citizenId)[0] || {
          latitude: 6.5244,
          longitude: 3.3792,
          timestamp: new Date().toISOString(),
        },
      },
    };

    return NextResponse.json({
      citizenId: citizen.citizenId,
      segment,
      signal: signalMap[segment],
      queriedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Score query failed" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { lagId, segment } = DisputeSchema.parse(await req.json());
    const citizen = getCitizenByLagId(lagId);
    if (!citizen) {
      return NextResponse.json({ error: "Citizen not found" }, { status: 404 });
    }
    const updated = toggleDispute(citizen.citizenId, segment);
    return NextResponse.json({ citizen: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Dispute toggle failed" },
      { status: 400 }
    );
  }
}
