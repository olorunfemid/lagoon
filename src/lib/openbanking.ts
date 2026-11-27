export interface OpenBankingProduct {
  product_code: string;
  bank_name: string;
  product_name: string;
  category: string;
  interest_rate: string;
  min_score: number;
}

export interface OpenBankingStatementEntry {
  date: string;
  narration: string;
  type: "CREDIT" | "DEBIT";
  amount: number;
}

export function getOpenBankingToken() {
  return {
    access_token: "ob_ng_mock_token_" + Math.random().toString(36).slice(2, 10),
    token_type: "Bearer",
    expires_in: 3600,
  };
}

export function getBankProducts(): OpenBankingProduct[] {
  return [
    {
      product_code: "ZB-TIER3-001",
      bank_name: "Zenith Bank",
      product_name: "Instant Tier-3 Account",
      category: "Savings / Current",
      interest_rate: "4.5% p.a.",
      min_score: 500,
    },
    {
      product_code: "KD-ADV-002",
      bank_name: "Kuda MFB",
      product_name: "Salary Advance Loan",
      category: "Micro-Loan",
      interest_rate: "3.0% / mo",
      min_score: 600,
    },
    {
      product_code: "AB-SME-003",
      bank_name: "Access Bank",
      product_name: "SME Working Capital",
      category: "Credit Line",
      interest_rate: "2.5% / mo",
      min_score: 700,
    },
  ];
}

export function getAccountStatement(
  lagId: string,
  walletTransactions: Array<{
    type: string;
    amount: number;
    description: string;
    createdAt: string;
  }> = []
) {
  const baseEntries: OpenBankingStatementEntry[] = [
    { date: "2026-11-20", narration: "Salary / Gig Payout", type: "CREDIT", amount: 285000 },
    { date: "2026-11-18", narration: "EKEDC Electricity", type: "DEBIT", amount: 18500 },
    { date: "2026-11-15", narration: "Rent Transfer", type: "DEBIT", amount: 95000 },
    { date: "2026-11-10", narration: "Client Invoice Settlement", type: "CREDIT", amount: 140000 },
  ];

  const walletEntries: OpenBankingStatementEntry[] = walletTransactions.map((tx) => ({
    date: tx.createdAt.slice(0, 10),
    narration: `Micro-Wallet: ${tx.description}`,
    type:
      tx.type === "DEBIT" || tx.type === "LOAN_REPAYMENT" ? "DEBIT" : "CREDIT",
    amount: tx.amount,
  }));

  const entries = [...walletEntries, ...baseEntries];
  const totalInflow = entries
    .filter((e) => e.type === "CREDIT")
    .reduce((acc, e) => acc + e.amount, 0);
  const totalOutflow = entries
    .filter((e) => e.type === "DEBIT")
    .reduce((acc, e) => acc + e.amount, 0);

  return {
    lagId,
    currency: "NGN",
    totalInflow,
    totalOutflow,
    netCashflow: totalInflow - totalOutflow,
    entries,
  };
}
