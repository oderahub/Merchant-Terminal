"use client";

/**
 * OperatorConnect — Placeholder component.
 * The original Stacks wallet connection has been replaced by
 * CDP Wallet (Coinbase Developer Platform) for EVM.
 * 
 * In the V2 demo, agents use backend CDP wallets (no browser extension needed).
 * This component is kept as a stub to prevent import errors.
 */
export default function OperatorConnect({ 
  onLog, 
  onConnect 
}: { 
  onLog: (msg: string, type: string) => void;
  onConnect: (address: string) => void;
}) {
  return null;
}
