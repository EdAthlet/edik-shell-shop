import { useState, useEffect } from "react";
import { payViaBridge, getWalletAddress } from "../lib/minikit";

export default function Home() {
  const [qty, setQty] = useState(1);
  const [token, setToken] = useState<"USDC" | "WLD">("USDC");
  const [price, setPrice] = useState<{ unitPrice: string; total: string } | null>(null);
  const [buyer, setBuyer] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    (async () => {
      setBuyer(await getWalletAddress());
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const r = await fetch(`/api/price?qty=${qty}&token=${token}`).then((r) => r.json());
      setPrice(r);
    })();
  }, [qty, token]);

  async function onPay() {
    setStatus("Requesting payment...");
    const ref = `order-${Date.now()}`;
    const res: any = await payViaBridge({ token, amount: price!.total, reference: ref });
    if (!res) {
      setStatus("Payment failed/closed");
      return;
    }

    setStatus("Verifying on-chain...");
    const v = await fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ txId: (res.txId as string) || ref, buyer }),
    }).then((r) => r.json());

    if (v.ok) setStatus(`✅ Paid. Airdropped 1 EDIK! Tx: ${String(v.airdropTx || "").slice(0, 10)}...`);
    else setStatus(`❌ ${v.error || "Verification failed"}`);
  }

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: 16 }}>
        <h1>EDIK Shell Shop</h1>
        <p className="badge">1 Shell = 1 EDIK (you pay in {token}, we airdrop 1 EDIK after payment)</p>
        <hr />
        <div className="grid">
          <div className="card">
            <img
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb"
              alt="Shell"
              style={{ width: "100%", borderRadius: 12, objectFit: "cover", height: 140 }}
            />
            <h3 style={{ margin: "12px 0 4px" }}>Sea Mini-Shell</h3>
            <p style={{ color: "var(--muted)" }}>Collected on the seaside. Each purchase earns 1 EDIK.</p>
            <div className="row" style={{ marginTop: 8 }}>
              <label>Qty</label>
              <input
                className="input"
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(parseInt(e.target.value || "1"))}
                style={{ width: 100 }}
              />
            </div>
            <div className="row" style={{ marginTop: 8 }}>
              <button className={token === "USDC" ? "btn" : "btn secondary"} onClick={() => setToken("USDC")}>
                USDC
              </button>
              <button className={token === "WLD" ? "btn" : "btn secondary"} onClick={() => setToken("WLD")}>
                WLD
              </button>
            </div>
            <div style={{ marginTop: 8 }}>
              Total: <b>{price?.total ?? "…"} {token}</b>
            </div>
            <button className="btn" style={{ marginTop: 12 }} onClick={onPay}>
              Pay & get 1 EDIK
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>How it works</h3>
        <ol>
          <li>Sign in with World App (handled by the mini-app).</li>
          <li>Choose USDC or WLD and pay — World App handles the wallet UI.</li>
          <li>We verify the transaction, then airdrop <b>1 EDIK</b> to your wallet.</li>
          <li>View/trade EDIK in the <b>PUF mini-app</b>, or add the token in any World-Chain-compatible wallet.</li>
        </ol>
        <p style={{ color: "var(--muted)" }}>Buyer: {buyer}</p>
        <p>{status}</p>
      </div>
    </div>
  );
}
