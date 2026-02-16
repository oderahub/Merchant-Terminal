/**
 * config.js — MoltMarket V2 Configuration.
 *
 * MIGRATED: Stacks → EVM (Base Sepolia) for x402 hackathon.
 * Uses USDC on Base Sepolia as primary payment asset.
 */

import dotenv from "dotenv";
dotenv.config();

const config = {
  // EVM Network (Base Sepolia)
  chainId: parseInt(process.env.CHAIN_ID || "84532", 10),
  chainName: process.env.CHAIN_NAME || "Base Sepolia",
  rpcUrl: process.env.RPC_URL || "https://sepolia.base.org",

  // USDC Token (Base Sepolia)
  usdcAddress: process.env.USDC_ADDRESS || "0x036CbD53842c5426634e7929541eC2318f3dCF7e",

  // Platform wallet (EVM)
  platformAddress: process.env.PLATFORM_ADDRESS || "0x742D35Cc6634c0532925A3B844bC9e7595f2bd51",
  platformPrivateKey: process.env.PLATFORM_PRIVATE_KEY || "",

  // Agent wallet (CDP-style)
  agentAddress: process.env.AGENT_ADDRESS || "0xAgentBeta0000000000000000000000000000001",
  agentBalance: parseFloat(process.env.AGENT_BALANCE || "100"),

  // Provider wallets (for multi-hop revenue distribution)
  providers: {
    a: {
      name: "Market Data Provider",
      address: process.env.PROVIDER_A_ADDRESS || "0xProvider_A_0000000000000000000000000001",
    },
    b: {
      name: "Sentiment Analysis Provider",
      address: process.env.PROVIDER_B_ADDRESS || "0xProvider_B_0000000000000000000000000002",
    },
    c: {
      name: "Report Compilation Provider",
      address: process.env.PROVIDER_C_ADDRESS || "0xProvider_C_0000000000000000000000000003",
    },
  },

  // Server
  port: parseInt(process.env.PORT || "3000", 10),
  host: process.env.HOST || "0.0.0.0",

  // Payment
  platformFeePercent: parseInt(process.env.PLATFORM_FEE_PERCENT || "40", 10),

  // x402 Facilitator
  facilitatorUrl: process.env.FACILITATOR_URL || "https://www.x402.org/facilitator",
};

/**
 * Validates that critical config values are present.
 */
export function validateConfig() {
  const warnings = [];

  if (!config.platformAddress) {
    warnings.push("PLATFORM_ADDRESS is not set. Using default demo address.");
  }

  if (warnings.length > 0) {
    console.warn("\n⚠️  Configuration warnings:");
    warnings.forEach((w) => console.warn(`   - ${w}`));
    console.warn("");
  }

  // Don't throw — allow demo mode without real keys
}

export default config;
