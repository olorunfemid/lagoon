import { NextResponse } from "next/server";
import {
  getOpenBankingToken,
  getBankProducts,
  getAccountStatement,
} from "@/lib/openbanking";
import { getCitizenByLagId, listTransactions } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lagId = searchParams.get("lagId") || "LAG100002";

  const citizen = getCitizenByLagId(lagId);
  const walletTxs = citizen ? listTransactions(citizen.citizenId) : [];

  const token = getOpenBankingToken();
  const products = getBankProducts();
  const statement = getAccountStatement(lagId, walletTxs);

  return NextResponse.json({
    provider: "Open Banking Nigeria (Mock Sandbox)",
    tokenType: token.token_type,
    products,
    statement,
  });
}
