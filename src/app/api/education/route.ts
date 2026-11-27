import { NextResponse } from "next/server";
import { z } from "zod";
import { batchLookupLagIds } from "@/lib/lag-id";
import {
  upsertStudent,
  listStudents,
  getStudentByLagId,
  updateStudent,
} from "@/lib/db";

const MapSchema = z.object({
  lagIds: z.array(z.string()).min(1).max(100),
  schoolName: z.string().default("Lagos State University (LASU)"),
  mappedBy: z.string().default("Ministry of Education"),
});

const PatchSchema = z.object({
  lagId: z.string(),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  bursaryPaid: z.boolean().optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lagId = searchParams.get("lagId");
  if (lagId) {
    const student = getStudentByLagId(lagId);
    return NextResponse.json({ student: student || null });
  }
  return NextResponse.json({ students: listStudents() });
}

export async function POST(req: Request) {
  try {
    const body = MapSchema.parse(await req.json());
    const batch = await batchLookupLagIds(body.lagIds);
    const mapped = [];
    for (const item of batch.data?.results || []) {
      if (item.status === "FOUND" && item.identity) {
        const student = upsertStudent({
          lagId: item.lag_id,
          fullName: `${item.identity.first_name} ${item.identity.last_name}`,
          schoolName: body.schoolName,
          mappedBy: body.mappedBy,
        });
        mapped.push(student);
      }
    }
    return NextResponse.json({ mappedCount: mapped.length, students: mapped });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to map students" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = PatchSchema.parse(await req.json());
    const student = updateStudent(body.lagId, {
      bankName: body.bankName,
      accountNumber: body.accountNumber,
      bursaryPaid: body.bursaryPaid,
    });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json({ student });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update student" },
      { status: 400 }
    );
  }
}
