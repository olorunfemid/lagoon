import { NextResponse } from "next/server";
import { z } from "zod";
import { getCitizenByLagId, walletAction, listTransactions } from "@/lib/db";

const WalletSchema = z.object({
  lagId: z.string(),
  action: z.enum(["TOPUP", "PAY", "LOAN", "REPAY", "TOGGLE_FREEZE"]),
  amount: z.number().nonnegative().optional(),
  description: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = WalletSchema.parse(await req.json());
    const citizen = getCitizenByLagId(body.lagId);
    if (!citizen) {
      return NextResponse.json({ error: "Citizen not found" }, { status: 404 });
    }
    const result = walletAction(
      citizen.citizenId,
      body.action,
      body.amount || 0,
      body.description || ""
    );
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({
      citizen: result.citizen,
      transactions: listTransactions(citizen.citizenId),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Wallet action failed" },
      { status: 400 }
    );
  }
}
