/**
 * lib/stacks.ts — DEPRECATED stub.
 * 
 * MoltMarket V2 uses EVM (Base Sepolia) instead of Stacks.
 * This file is kept only to prevent import errors from any remaining references.
 */

// No longer used — EVM chain config is in the backend
export const NETWORK = "base-sepolia";
export const PLATFORM_ADDRESS = "0x742d35Cc6634C0532925a3b844Bc9E7595f2bD51";

export function getExplorerTxUrl(txHash: string): string {
  return `https://sepolia.basescan.org/tx/${txHash}`;
}

export function getExplorerAddressUrl(address: string): string {
  return `https://sepolia.basescan.org/address/${address}`;
}
