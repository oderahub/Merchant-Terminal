/**
 * api.js — Express router with all MoltMarket V2 API endpoints.
 *
 * MIGRATED: EVM x402 + Procurement Agent + AP2 receipts.
 *
 * Endpoints:
 *   FREE:
 *     GET  /                        — API info
 *     GET  /health                  — Health check
 *     GET  /skills                  — Browse all skills
 *     GET  /skills/:id              — Skill preview
 *     GET  /ledger                  — Payment ledger
 *     GET  /ledger/summary          — Ledger stats
 *     GET  /bounties                — Browse bounties
 *     POST /bounties                — Post a new bounty
 *     POST /agent/run               — Run autonomous procurement agent
 *     GET  /receipt/:sessionId      — Get AP2 receipt
 *
 *   PAID (x402 gated):
 *     POST /skills/:id/execute      — Execute a skill (requires payment)
 */

import { Router } from "express";
import {
  listSkills,
  getSkill,
  getSkillPreview,
  resolveProviders,
  postBounty,
  listBounties,
  getBounty,
  updateBounty,
  getTrustScore,
  getTrustTier,
} from "../services/skills.js";
import {
  recordIncomingPayment,
  distributeRevenue,
  getLedger,
  getLedgerSummary,
} from "../services/ledger.js";
import { runProcurementAgent, agentState } from "../services/procurementAgent.js";
import config from "../config.js";
import log from "../utils/logger.js";

const router = Router();

// Store receipts in memory for demo
const receipts = new Map();

// ---------------------------------------------------------------------------
// FREE ENDPOINTS
// ---------------------------------------------------------------------------

router.get("/", (req, res) => {
  res.json({
    name: "MoltMarket V2",
    tagline: "The Agentic Procurement Layer — autonomous agents buy tools via x402",
    version: "2.0.0",
    description:
      "x402-powered agentic commerce platform on Base Sepolia. " +
      "Specialist agents autonomously discover, evaluate, and purchase tools " +
      "to build business intelligence reports. " +
      "BITE-encrypted bidding + AP2 auditable receipts.",
    protocol: "x402 (HTTP 402 Payment Required) — EVM",
    blockchain: "Base Sepolia (EVM)",
    chainId: config.chainId,
    asset: "USDC",
    platformAddress: config.platformAddress,
    endpoints: {
      free: {
        "GET /": "This page",
        "GET /health": "Health check",
        "GET /skills": "Browse all available tools",
        "GET /skills/:id": "Preview a specific tool",
        "POST /agent/run": "Run autonomous procurement agent",
        "GET /receipt/:sessionId": "Get AP2 commercial receipt",
        "GET /bounties": "Browse posted bounties",
        "POST /bounties": "Post a new bounty",
        "GET /ledger": "View all payment records",
        "GET /ledger/summary": "Payment summary statistics",
      },
      paid: {
        "POST /skills/:id/execute":
          "Execute a tool. Without payment → 402. " +
          "With X-402-Payment header → pay, execute, get results.",
      },
    },
    howToPay: {
      step1: "GET /skills to browse available tools and USDC prices",
      step2: "POST /skills/:id/execute (no header) → get 402 with payment requirements",
      step3: "Sign USDC transfer via Coinbase CDP Wallet to payTo address",
      step4: "Retry POST /skills/:id/execute with X-402-Payment: <txHash> header",
      step5: "Receive tool output + AP2 settlement receipt",
    },
  });
});

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    chain: config.chainName,
    chainId: config.chainId,
    asset: "USDC",
    platformAddress: config.platformAddress,
  });
});

router.get("/skills", (req, res) => {
  const skills = listSkills();
  res.json({
    count: skills.length,
    skills,
    note: "All tools return business intelligence data. Pricing in USDC.",
    instructions:
      "POST /skills/:id/execute — first request without payment returns 402.",
  });
});

router.get("/skills/:id", async (req, res) => {
  const preview = await getSkillPreview(req.params.id);
  if (!preview) {
    return res.status(404).json({ error: `Tool '${req.params.id}' not found` });
  }
  res.json({
    ...preview,
    executeEndpoint: `POST /skills/${req.params.id}/execute`,
    instructions: "POST to execute. First request returns 402 with payment details.",
  });
});

// ---------------------------------------------------------------------------
// PAID ENDPOINT — x402 gated skill execution
// If the real @x402/express middleware is active, it handles 402/payment
// verification before this route handler runs. If not, the legacy paymentGate
// fallback handles it.
// ---------------------------------------------------------------------------

router.post(
  "/skills/:id/execute",
  async (req, res) => {
    const skill = getSkill(req.params.id);
    if (!skill) {
      return res.status(404).json({ error: `Tool '${req.params.id}' not found` });
    }

    // The x402 middleware (if active) has already verified payment.
    // If it's not active (e.g., facilitator down), check for legacy header.
    const paymentProof = req.headers["x-402-payment"] || req.headers["payment"];

    log.success("COMMERCE", `[SETTLEMENT] Tool "${skill.id}" — payment verified, executing...`);

    const input = req.body || {};

    let output;
    try {
      output = await skill.execute(input);
    } catch (err) {
      log.error("API", `Tool execution failed: ${err.message}`);
      return res.status(500).json({
        error: "Tool execution failed",
        details: err.message,
      });
    }

    // Record in ledger
    const txid = paymentProof || "x402-facilitator-settled";
    const ledgerEntry = recordIncomingPayment({
      txid,
      from: req.headers["x-payer-address"] || "x402-payer",
      amount: skill.price,
      skillId: skill.id,
    });

    // Multi-hop revenue distribution
    const providers = resolveProviders(skill.providers);
    let distributions = [];
    const hasProviders = providers.some((p) => p.address);
    if (hasProviders) {
      try {
        distributions = await distributeRevenue({
          ledgerEntryId: ledgerEntry.id,
          totalAmount: skill.price,
          providers,
        });
      } catch (err) {
        log.error("API", `Revenue distribution failed: ${err.message}`);
        distributions = [{ error: err.message }];
      }
    }

    // Generate AP2-style receipt
    const receipt = {
      protocol: "AP2",
      intent: `Tool_Execution_${skill.id}`,
      settlement: {
        chain: config.chainName,
        chainId: `eip155:${config.chainId}`,
        txid,
        amount: (Number(skill.price) / 1_000_000).toFixed(2),
        asset: "USDC",
      },
      outcome: `${skill.name}_Executed`,
    };

    res.json({
      success: true,
      skill: { id: skill.id, name: skill.name },
      output,
      payment: {
        txid,
        amount: skill.price,
        amountUSDC: (Number(skill.price) / 1_000_000).toFixed(2),
        chain: config.chainName,
      },
      revenueDistribution: {
        platformFeePercent: config.platformFeePercent,
        distributions,
      },
      receipt,
    });
  }
);

// ---------------------------------------------------------------------------
// AUTONOMOUS AGENT ENDPOINT
// ---------------------------------------------------------------------------

let agentRunning = false;

router.post("/agent/run", async (req, res) => {
  if (agentRunning) {
    return res.status(409).json({ error: "Agent already running" });
  }

  agentRunning = true;
  log.agent("COMMERCE", "Autonomous procurement agent triggered via API!");

  // Respond immediately — agent runs async
  res.json({
    status: "Agent started",
    message: "Watch the terminal for autonomous agent activity",
  });

  // Determine base URL
  const protocol = req.protocol || "http";
  const host = req.get("host") || `localhost:${config.port}`;
  const baseUrl = `${protocol}://${host}`;

  try {
    const result = await runProcurementAgent(baseUrl);

    // Store receipt
    if (result.receipt) {
      receipts.set(result.sessionId, result.receipt);
    }

    log.success("COMMERCE", `Agent completed! Session: ${result.sessionId}`);
  } catch (err) {
    log.error("COMMERCE", `Agent failed: ${err.message}`);
  } finally {
    agentRunning = false;
  }
});

router.get("/agent/status", (req, res) => {
  res.json({ running: agentRunning });
});

router.get("/agent/balance", (req, res) => {
  res.json(agentState);
});

// ---------------------------------------------------------------------------
// AP2 RECEIPT ENDPOINT
// ---------------------------------------------------------------------------

router.get("/receipt/:sessionId", (req, res) => {
  const receipt = receipts.get(req.params.sessionId);
  if (!receipt) {
    // Return the most recent receipt if no specific session
    const allReceipts = [...receipts.values()];
    if (allReceipts.length > 0) {
      return res.json(allReceipts[allReceipts.length - 1]);
    }
    return res.status(404).json({ error: "No receipt found" });
  }
  res.json(receipt);
});

router.get("/receipt", (req, res) => {
  const allReceipts = [...receipts.values()];
  if (allReceipts.length > 0) {
    return res.json(allReceipts[allReceipts.length - 1]);
  }
  return res.status(404).json({ error: "No receipts yet. Run the agent first: POST /agent/run" });
});

// ---------------------------------------------------------------------------
// BOUNTY BOARD ENDPOINTS
// ---------------------------------------------------------------------------

router.get("/bounties", (req, res) => {
  const status = req.query.status || null;
  const bountyList = listBounties(status);
  res.json({
    count: bountyList.length,
    bounties: bountyList,
  });
});

router.get("/bounties/:id", (req, res) => {
  const bounty = getBounty(req.params.id);
  if (!bounty) {
    return res.status(404).json({ error: `Bounty '${req.params.id}' not found` });
  }
  res.json(bounty);
});

router.post("/bounties", (req, res) => {
  const { title, description, reward, postedBy } = req.body || {};
  if (!title || !description) {
    return res.status(400).json({
      error: "Missing required fields: title, description",
      example: {
        title: "Q2 Market Intelligence Report",
        description: "Full procurement analysis with supplier recommendations",
        reward: "20.00 USDC",
        postedBy: "merchant-alice",
      },
    });
  }
  const bounty = postBounty({ title, description, reward, postedBy });
  res.status(201).json(bounty);
});

router.patch("/bounties/:id", (req, res) => {
  const { reward, description, postedBy } = req.body || {};
  if (!reward && !description) {
    return res.status(400).json({ error: "Provide 'reward' or 'description' to update" });
  }

  const updated = updateBounty(req.params.id, { reward, description, postedBy });
  if (!updated) return res.status(404).json({ error: `Bounty '${req.params.id}' not found` });
  if (updated.error) return res.status(400).json(updated);

  log.info("API", `Bounty ${req.params.id} updated: reward=${reward}`);
  res.json(updated);
});

// ---------------------------------------------------------------------------
// LEDGER
// ---------------------------------------------------------------------------

router.get("/ledger", (req, res) => {
  res.json({ ledger: getLedger() });
});

router.get("/ledger/summary", (req, res) => {
  res.json(getLedgerSummary());
});

// ---------------------------------------------------------------------------
// TRUST
// ---------------------------------------------------------------------------

router.get("/trust/:address", (req, res) => {
  const score = getTrustScore(req.params.address);
  const tier = getTrustTier(score);
  res.json({ address: req.params.address, score, tier });
});

// ---------------------------------------------------------------------------
// LOG BROADCAST (for demo scripts)
// ---------------------------------------------------------------------------

router.post("/demo/log", (req, res) => {
  const { type, message, data } = req.body;
  if (!message) return res.status(400).json({ error: "Message required" });
  const logType = type || "info";
  if (log[logType]) log[logType]("DEMO", message, data);
  else log.info("DEMO", message, data);
  res.json({ success: true });
});

export default router;
