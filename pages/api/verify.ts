import type { NextApiRequest, NextApiResponse } from "next";
import { airdropOneEdik } from "../../lib/erc20";

// TODO: Replace with real on-chain verification
async function verifyPaymentOnChain(_txId: string) {
  return true;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();
  const { txId, buyer } = req.body as { txId: string; buyer: string };

  if (!txId || !buyer) return res.status(400).json({ error: "Missing txId or buyer" });

  const ok = await verifyPaymentOnChain(txId);
  if (!ok) return res.status(400).json({ error: "Payment not verified" });

  try {
    const airdropTx = await airdropOneEdik(buyer);
    return res.json({ ok: true, airdropTx });
  } catch (e: any) {
    console.error("Airdrop failed", e);
    return res.status(500).json({ error: "Airdrop failed" });
  }
}
