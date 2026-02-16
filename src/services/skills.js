/**
 * skills.js — Skill registry for MoltMarket V2.
 *
 * MIGRATED: All skills renamed for "Agentic Procurement" narrative.
 * All pricing in USDC (6 decimals: 5000000 = 5.00 USDC).
 * No Stacks/Hiro dependencies — tools return simulated business intelligence.
 */

import config from "../config.js";
import log from "../utils/logger.js";

/**
 * The skill catalog — Commerce-oriented tools for procurement agents.
 */
const SKILLS = [
  {
    id: "market-data",
    name: "Market Data Aggregator",
    description:
      "Aggregates real-time market data from multiple sources. " +
      "Returns pricing trends, competitor analysis, supply chain indicators, " +
      "and demand forecasting signals. " +
      "The foundation data layer for any procurement intelligence report.",
    category: "data-intelligence",
    price: "5000000", // 5.00 USDC
    asset: "USDC",
    preview:
      "Free preview: Market data available for 47 product categories. " +
      "Pay to access full aggregated dataset with competitor pricing.",
    providers: [
      {
        name: "market-data-provider",
        addressKey: "a",
        sharePercent: 70,
      },
      {
        name: "data-quality-validator",
        addressKey: "b",
        sharePercent: 30,
      },
    ],
    execute: async (input) => {
      const category = input?.category || input?.query || "electronics";

      log.info("COMMERCE", `[Market Data Aggregator] Fetching data for: ${category}`);

      // Simulated market data (realistic business intelligence)
      const data = {
        category,
        priceIndex: {
          current: 127.4,
          trend: "rising",
          changePercent: +3.2,
          period: "30d",
        },
        competitors: [
          { name: "Supplier Alpha", avgPrice: 124.50, reliability: 92 },
          { name: "Supplier Beta", avgPrice: 131.20, reliability: 87 },
          { name: "Supplier Gamma", avgPrice: 119.80, reliability: 95 },
        ],
        supplyChain: {
          leadTimeDays: 14,
          disruptionRisk: "low",
          inventoryLevel: "adequate",
        },
        demandForecast: {
          nextQuarter: "+8.5%",
          confidence: 0.82,
          signal: "bullish",
        },
        dataPoints: 12847,
        sources: ["Bloomberg Terminal API", "Trade.gov", "Industry Reports"],
      };

      return {
        skill: "market-data",
        dataSource: "Aggregated Market Intelligence (live)",
        result: data,
        paidVia: "x402-evm",
      };
    },
  },
  {
    id: "sentiment-analysis",
    name: "Sentiment Analysis Engine",
    description:
      "NLP-powered sentiment analysis across news, social media, and SEC filings. " +
      "Returns entity-level sentiment scores, trending topics, " +
      "and early warning signals for supply chain disruptions. " +
      "Premium intelligence for procurement decision-making.",
    category: "ai-intelligence",
    price: "3000000", // 3.00 USDC
    asset: "USDC",
    preview:
      "Free preview: Sentiment tracking active across 2,400+ sources. " +
      "Pay for full analysis with entity scores and trend alerts.",
    providers: [
      {
        name: "nlp-analysis-provider",
        addressKey: "b",
        sharePercent: 60,
      },
      {
        name: "data-source-provider",
        addressKey: "c",
        sharePercent: 40,
      },
    ],
    execute: async (input) => {
      const topic = input?.topic || input?.query || "supply chain";

      log.info("COMMERCE", `[Sentiment Engine] Analyzing: ${topic}`);

      const analysis = {
        topic,
        overallSentiment: {
          score: 0.67,
          label: "moderately positive",
          confidence: 0.89,
        },
        entitySentiments: [
          { entity: "Global Trade Relations", score: 0.45, volume: 1240 },
          { entity: "Raw Material Costs", score: -0.22, volume: 890 },
          { entity: "Logistics Efficiency", score: 0.78, volume: 567 },
        ],
        trendingTopics: [
          { topic: "nearshoring", momentum: "accelerating", mentions: 3400 },
          { topic: "AI procurement", momentum: "emerging", mentions: 1200 },
          { topic: "sustainability mandates", momentum: "stable", mentions: 2100 },
        ],
        earlyWarnings: [
          {
            signal: "Port congestion increasing in Southeast Asia",
            severity: "medium",
            leadTime: "2-3 weeks",
          },
        ],
        sourcesAnalyzed: 2847,
        analysisWindow: "7 days",
      };

      return {
        skill: "sentiment-analysis",
        dataSource: "NLP Pipeline (multi-source)",
        result: analysis,
        paidVia: "x402-evm",
      };
    },
  },
  {
    id: "procurement-orchestrator",
    name: "Procurement Orchestrator",
    description:
      "The master orchestration skill: combines market data and sentiment analysis " +
      "into a comprehensive procurement intelligence report. " +
      "Implements autonomous tool chaining — this agent hires other agents. " +
      "Returns actionable recommendations with ROI projections.",
    category: "orchestration",
    price: "8000000", // 8.00 USDC
    asset: "USDC",
    preview:
      "Free preview: Orchestrator ready. Submit a procurement query to receive " +
      "a full intelligence report combining multiple data sources.",
    providers: [
      {
        name: "orchestrator-provider",
        addressKey: "a",
        sharePercent: 50,
      },
      {
        name: "compilation-provider",
        addressKey: "c",
        sharePercent: 50,
      },
    ],
    execute: async (input) => {
      const task = input?.task || input?.query || "quarterly procurement review";

      log.info("COMMERCE", `[Procurement Orchestrator] Executing: ${task}`);

      const report = {
        task,
        executiveSummary:
          "Market conditions favor aggressive procurement in Q2. " +
          "Supplier Gamma offers best price-reliability ratio. " +
          "Recommend 60% allocation to Gamma, 25% to Alpha, 15% spot market.",
        marketDataUsed: true,
        sentimentDataUsed: true,
        recommendations: [
          {
            action: "Increase order volume with Supplier Gamma",
            confidence: 0.91,
            expectedSavings: "$47,200/quarter",
            risk: "low",
          },
          {
            action: "Hedge raw material costs via forward contracts",
            confidence: 0.76,
            expectedSavings: "$18,500/quarter",
            risk: "medium",
          },
          {
            action: "Diversify logistics partners (reduce Asia dependency)",
            confidence: 0.84,
            expectedSavings: "$12,000/quarter",
            risk: "low",
          },
        ],
        costBreakdown: {
          marketDataCost: "5.00 USDC",
          sentimentCost: "3.00 USDC",
          orchestrationCost: "8.00 USDC",
          totalCOGS: "16.00 USDC",
          clientCharge: "20.00 USDC",
          margin: "20%",
        },
        generatedAt: new Date().toISOString(),
      };

      return {
        skill: "procurement-orchestrator",
        dataSource: "Multi-tool Orchestration",
        result: report,
        paidVia: "x402-evm",
      };
    },
  },
];

// ---------------------------------------------------------------------------
// Bounty Board (in-memory)
// ---------------------------------------------------------------------------

const bounties = [];

export function postBounty({ title, description, reward, postedBy }) {
  const bounty = {
    id: `bounty-${bounties.length + 1}`,
    title,
    description,
    reward,
    postedBy: postedBy || "anonymous-agent",
    status: "open",
    postedAt: new Date().toISOString(),
    submissions: [],
  };
  bounties.push(bounty);
  return bounty;
}

export function listBounties(status = null) {
  if (status) return bounties.filter((b) => b.status === status);
  return bounties;
}

export function getBounty(bountyId) {
  return bounties.find((b) => b.id === bountyId) || null;
}

export function submitBountyWork({ bountyId, submittedBy, result }) {
  const bounty = getBounty(bountyId);
  if (!bounty) return null;
  if (bounty.status !== "open") return { error: "Bounty is not open" };

  const submission = {
    submittedBy,
    result,
    submittedAt: new Date().toISOString(),
  };
  bounty.submissions.push(submission);
  bounty.status = "submitted";
  return { bounty, submission };
}

export function updateBounty(bountyId, updates) {
  const bounty = bounties.find((b) => b.id === bountyId);
  if (!bounty) return null;
  if (bounty.status !== "open") return { error: "Bounty is not open" };

  if (updates.postedBy && updates.postedBy !== bounty.postedBy) {
    return { error: "Only the bounty poster can update the reward" };
  }

  const oldReward = bounty.reward;
  if (updates.reward) bounty.reward = updates.reward;
  if (updates.description) bounty.description = updates.description;
  bounty.updatedAt = new Date().toISOString();
  bounty.negotiationHistory = bounty.negotiationHistory || [];
  bounty.negotiationHistory.push({
    action: "reward_updated",
    oldReward,
    newReward: updates.reward || oldReward,
    timestamp: bounty.updatedAt,
  });

  return bounty;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function listSkills() {
  return SKILLS.map(({ id, name, description, category, price, asset, preview }) => ({
    id,
    name,
    description,
    category,
    price,
    priceUSDC: (Number(price) / 1_000_000).toFixed(2) + " USDC",
    asset,
    preview,
  }));
}

export function getSkill(skillId) {
  return SKILLS.find((s) => s.id === skillId) || null;
}

export async function getSkillPreview(skillId) {
  const skill = getSkill(skillId);
  if (!skill) return null;

  return {
    id: skill.id,
    name: skill.name,
    description: skill.description,
    price: skill.price,
    priceUSDC: (Number(skill.price) / 1_000_000).toFixed(2) + " USDC",
    asset: skill.asset,
    preview: skill.preview,
  };
}

export function resolveProviders(providers) {
  return providers.map((p) => ({
    name: p.name,
    address: config.providers[p.addressKey]?.address || "",
    sharePercent: p.sharePercent,
  }));
}

// ---------------------------------------------------------------------------
// Agent Trust & Reputation System
// ---------------------------------------------------------------------------

const agentTrust = new Map();
agentTrust.set("agent-beta", 980);
agentTrust.set("merchant-alice", 850);

export function getTrustScore(address) {
  return agentTrust.get(address) || 500;
}

export function getTrustTier(score) {
  if (score >= 900) return "ELITE";
  if (score >= 700) return "TRUSTED";
  if (score >= 500) return "NEUTRAL";
  if (score >= 300) return "CAUTION";
  return "UNTRUSTED";
}

export function updateTrustScore(address, success = true) {
  const current = getTrustScore(address);
  const delta = success ? 50 : -100;
  const newScore = Math.max(0, Math.min(1000, current + delta));
  agentTrust.set(address, newScore);
  log.info("Trust", `Agent ${address} trust updated: ${success ? '+50' : '-100'} (now ${newScore})`);
  return newScore;
}

export function setTrustScore(address, score) {
  agentTrust.set(address, Math.max(0, Math.min(1000, score)));
  return agentTrust.get(address);
}
