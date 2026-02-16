/**
 * ledger.js — Revenue tracking with JSON file persistence.
 *
 * MIGRATED: Removed Stacks sendSTX dependency.
 * All amounts in USDC micro-units (6 decimals).
 * Revenue distribution is simulated (logged only).
 */

import { writeFileSync, readFileSync, existsSync } from "fs";
import { join } from "path";
import config from "../config.js";
import log from "../utils/logger.js";

const LEDGER_FILE = join(process.cwd(), "ledger.json");

function loadLedger() {
  try {
    if (existsSync(LEDGER_FILE)) {
      const raw = readFileSync(LEDGER_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    log.warn("Ledger", `Failed to load ledger file: ${err.message}. Starting fresh.`);
  }
  return [];
}

function saveLedger(entries) {
  try {
    writeFileSync(LEDGER_FILE, JSON.stringify(entries, null, 2), "utf-8");
  } catch (err) {
    log.error("Ledger", `Failed to save ledger: ${err.message}`);
  }
}

let entries = loadLedger();

export function recordIncomingPayment({ txid, from, amount, skillId, timestamp }) {
  const entry = {
    id: entries.length + 1,
    type: "incoming",
    txid,
    from,
    amount,
    asset: "USDC",
    skillId,
    timestamp: timestamp || new Date().toISOString(),
    distributions: [],
  };
  entries.push(entry);
  saveLedger(entries);
  log.info("Ledger", `Recorded incoming payment #${entry.id}`, { txid, amount, skillId });
  return entry;
}

export function recordDistribution({ ledgerEntryId, txid, toAddress, toName, amount }) {
  const entry = entries.find((e) => e.id === ledgerEntryId);
  if (entry) {
    entry.distributions.push({
      txid,
      toAddress,
      toName,
      amount,
      timestamp: new Date().toISOString(),
    });
    saveLedger(entries);
  }
  log.info("Ledger", `Recorded distribution from entry #${ledgerEntryId}`, { txid, toName, amount });
}

export function getLedger() {
  return entries;
}

export function getLedgerSummary() {
  let totalIncoming = 0n;
  let totalDistributed = 0n;

  for (const entry of entries) {
    totalIncoming += BigInt(entry.amount);
    for (const dist of entry.distributions) {
      totalDistributed += BigInt(dist.amount);
    }
  }

  return {
    totalPayments: entries.length,
    totalIncomingUSDC: (Number(totalIncoming) / 1_000_000).toFixed(2),
    totalDistributedUSDC: (Number(totalDistributed) / 1_000_000).toFixed(2),
    platformBalanceUSDC: (Number(totalIncoming - totalDistributed) / 1_000_000).toFixed(2),
    entries,
  };
}

export function recordNegotiation({ bountyId, oldReward, newReward, updatedBy }) {
  const entry = {
    id: entries.length + 1,
    type: "negotiation",
    bountyId,
    oldReward,
    newReward,
    updatedBy: updatedBy || "anonymous-agent",
    timestamp: new Date().toISOString(),
    distributions: [],
  };
  entries.push(entry);
  saveLedger(entries);
  log.info("Ledger", `Recorded negotiation #${entry.id}`, { bountyId, oldReward, newReward });
  return entry;
}

/**
 * Distributes revenue from an incoming payment to providers.
 * SIMULATED: logs the distribution but doesn't send real on-chain transactions.
 */
export async function distributeRevenue({ ledgerEntryId, totalAmount, providers }) {
  const total = BigInt(totalAmount);
  const platformFee = (total * BigInt(config.platformFeePercent)) / 100n;
  const distributable = total - platformFee;

  log.info("COMMERCE", `[LEDGER] Revenue distribution for entry #${ledgerEntryId}:`);
  log.info("COMMERCE", `  Total: ${(Number(total) / 1_000_000).toFixed(2)} USDC`);
  log.info("COMMERCE", `  Platform fee (${config.platformFeePercent}%): ${(Number(platformFee) / 1_000_000).toFixed(2)} USDC`);

  const results = [];

  for (const provider of providers) {
    if (!provider.address) continue;

    const providerAmount = (distributable * BigInt(provider.sharePercent)) / 100n;
    if (providerAmount <= 0n) continue;

    const txid = `0x${Math.random().toString(16).slice(2, 18)}`;

    recordDistribution({
      ledgerEntryId,
      txid,
      toAddress: provider.address,
      toName: provider.name,
      amount: providerAmount.toString(),
    });

    results.push({
      name: provider.name,
      txid,
      amount: providerAmount.toString(),
      amountUSDC: (Number(providerAmount) / 1_000_000).toFixed(2),
    });

    log.success("COMMERCE", `  Paid ${provider.name}: ${(Number(providerAmount) / 1_000_000).toFixed(2)} USDC`);
  }

  return results;
}
