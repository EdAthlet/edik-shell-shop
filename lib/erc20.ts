import { ethers } from "ethers";

const ERC20_ABI = [
  "function transfer(address to, uint256 amount) returns (bool)",
  "function decimals() view returns (uint8)",
];

export function getProvider() {
  const url = process.env.WORLDCHAIN_RPC_URL!;
  return new ethers.JsonRpcProvider(url);
}

export function getWallet() {
  const provider = getProvider();
  const pk = process.env.AIRDROP_PRIVATE_KEY!;
  return new ethers.Wallet(pk, provider);
}

export function getToken() {
  const wallet = getWallet();
  const addr = process.env.EDIK_TOKEN_ADDRESS!;
  return new ethers.Contract(addr, ERC20_ABI, wallet);
}

export async function airdropOneEdik(to: string) {
  const token = getToken();
  const decimals: number = await token.decimals();
  const amount = ethers.parseUnits("1", decimals);
  const tx = await token.transfer(to, amount);
  const rcpt = await tx.wait();
  return rcpt?.hash ?? tx.hash;
}
