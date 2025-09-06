import type { NextApiRequest, NextApiResponse } from "next";

const USDC_PER_SHELL = "1"; // demo price
const WLD_PER_SHELL = "1";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { qty = "1", token = "USDC" } = req.query as { qty: string; token: "USDC" | "WLD" };
  const n = Math.max(1, parseInt(qty, 10) || 1);
  const per = token === "USDC" ? USDC_PER_SHELL : WLD_PER_SHELL;
  return res.json({ token, unitPrice: per, total: (n * Number(per)).toString() });
}
