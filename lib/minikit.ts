// Tiny client shim so the app runs in a normal browser for dev
// In World App, a proper MiniKit bridge will provide window.miniKit.pay, etc.

export async function payViaBridge(opts: { token: 'USDC'|'WLD'; amount: string; reference: string }) {
  const mk: any = (globalThis as any).miniKit || (globalThis as any).worldApp;
  if (mk?.pay) {
    return mk.pay({
      tokens: [{ symbol: opts.token, token_amount: opts.amount }],
      reference: opts.reference
    });
  }

  // Dev fallback: simulate success
  console.warn('[DEV] MiniKit bridge not found — simulating Pay success');
  return { ok: true, txId: `dev-tx-${Date.now()}` };
}

export async function getWalletAddress(): Promise<string|null> {
  const mk: any = (globalThis as any).miniKit || (globalThis as any).worldApp;
  if (mk?.wallet?.getAddress) return mk.wallet.getAddress();

  // Dev fallback: fake address
  return '0xFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFA';
}
