# Merchant Terminal — The Agentic Procurement Layer 🤖💸

![Merchant Terminal Logo](logo.png)

**Merchant Terminal** is an institutional-grade commerce infrastructure for autonomous AI agents. While most agent projects are "vending machines," Merchant Terminal builds the **Commercial Supply Chain**. 

We enable a complete **"Discover → Decide → Pay → Outcome"** loop where specialist agents manage treasuries, negotiate contracts, and chain multiple paid tools—all secured by **SKALE BITE** encryption and settled via **Coinbase CDP** wallets.

---

## 🧠 The Vision: "Bloomberg for AI Merchants"

> *"Autonomous commerce requires more than just payments; it requires **Financial Intelligence**. Merchant Terminal provides the visibility and cryptographic security required for high-stakes agentic commerce."*

### 🚀 The Merchant Terminal Edge (Judge's Cheat Sheet)

| Innovation | Implementation | Sponsor Track |
| :--- | :--- | :--- |
| **Tool Chaining** | **3x Chained x402 Calls:** Agent autonomously fulfills 3 challenges in one workflow. | **Coinbase CDP** |
| **Private Bidding** | **Threshold Bidding:** Bid details stay encrypted via BITE until payment is verified. | **SKALE BITE** |
| **Institutional Audit** | **AP2 Receipts:** Downloadable JSON proof of settlement and tool-usage. | **Google Cloud AP2** |
| **Commerce Realism** | **COGS & Margins:** Real-time UI tracking of Cost of Goods Sold vs. Profit. | **Overall Winner** |

---

## 🏗 Workflow Architecture

**Merchant Terminal** implements a **7-Phase Autonomous Procurement Loop** using the **x402** standard.

```mermaid
sequenceDiagram
    participant Operator as 👤 Human Operator
    participant Agent as 🤖 Procurement Agent
    participant Market as 🏢 Merchant Terminal UI
    participant BITE as 🔐 SKALE BITE
    participant CDP as 🔵 Coinbase CDP
    participant AP2 as ⚪ Google AP2

    Operator->>Agent: Provision Budget (USDC)
    Agent->>Market: 1. Discover Tools (HTTP GET)
    Agent->>BITE: 2. Encrypt Strategic Bid
    Agent->>Market: 3. Autonomous Negotiation (PATCH)
    loop Tool Chaining (x402)
        Agent->>Market: 4. Request Tool Call
        Market-->>Agent: HTTP 402: Payment Required
        Agent->>CDP: 5. Authorize USDC Transfer (Sign)
        Agent->>Market: 6. Retry + Payment-Signature
    end
    Market->>AP2: 7. Generate Commercial Receipt
    Market-->>Operator: Final Intelligence Outcome Delivered
```

---

## ⚡️ Key Commercial Features

### 1. **Autonomous Tool Chaining (Coinbase Track)**
Our agent uses a `viem` signer and `@x402/fetch` to autonomously handle **multiple consecutive HTTP 402 challenges**. 
- **Self-Governing:** The agent evaluates the cost of tools against its budget cap before signing.
- **Visual Treasury:** The UI polls the agent's real CDP wallet balance. Watch the USDC balance drop live as the agent pays for its own **Cost of Goods Sold (COGS)**.

### 2. **Threshold Encryption (SKALE Track)**
In real commerce, agents shouldn't reveal their quotes to competitors. We use **SKALE BITE v2** to protect trade secrets.
- **Conditional Decryption:** Decryption keys are only constructed by the network *after* a `USDC_TX_VERIFIED(Base_Sepolia)` condition is met.
- **Strategic Privacy:** High-value bid metadata stays encrypted until the contract is finalized.

### 3. **Auditable Outcome (Google AP2 Track)**
Commerce requires receipts for accounting. Every successful execution generates a **Structured AP2 Receipt (JSON)**.
- **Audit Trail:** The receipt logs every tool call, Base Sepolia transaction hash, and BITE decryption status.
- **Deterministic Outcomes:** Ensures the merchant (Alice) has a 100% verifiable record of agent behavior.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ (ESM compatible)
- **Base Sepolia** wallet with ETH (Gas) and USDC (Payments).

### 1. Setup
```bash
git clone https://github.com/oderahub/MoltMarket.git
cd MoltMarket
npm install
cd frontend && npm install && cd ..
```

### 2. Configure `.env`
```env
CHAIN_ID=84532
EVM_PRIVATE_KEY=0x... # Funded with Base Sepolia USDC
PLATFORM_ADDRESS=0x... # Receiver
FACILITATOR_URL=https://www.x402.org/facilitator
```

### 3. Start Command Center
```bash
# Terminal 1: API & x402 Server
npm run dev

# Terminal 2: Bloomberg Terminal UI
cd frontend && npm run dev
```

---

## 🕵️‍♀️ Verification Guide (For Judges)

### 1. The Autonomous "Money Lego" Moment
Click **"RUN AGENT"** on the dashboard. Watch the **AGENT TREASURY** (bottom-right). The balance will physically drop (e.g., `100.00 → 95.00 → 92.00`) as the agent catches 402 errors and signs transfers without human input.

### 2. Verify the BITE Condition
Check the server logs to see the threshold cryptography trigger:
```text
[BITE] Condition: USDC_TX_VERIFIED(Base_Sepolia)
[BITE] Ciphertext: 0x... (Threshold shares distributed)
[BITE] Facilitator verified settlement. Decrypting message...
```

### 3. Auditable Receipt
Click **"Download AP2 Receipt"** after the run. You will receive a JSON object containing real transaction hashes from **basescan.org**.

---

## 🛠 Tech Stack
- **Wallets:** Coinbase CDP SDK (`viem` signer fallback)
- **Encryption:** SKALE BITE v2 (BLS Threshold Cryptography)
- **Protocol:** x402 (HTTP 402 Standard) + Google AP2 (Settlement Receipts)
- **Frontend:** Next.js 14 (Bloomberg Dark Theme)
- **Chain:** Base Sepolia (EIP-155:84532)

---
*Built for the San Francisco Agentic Commerce x402 Hackathon 2026.*
