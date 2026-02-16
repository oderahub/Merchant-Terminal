/**
 * server.js — MoltMarket V2 Express server entry point.
 *
 * MIGRATED: No Stacks dependencies.
 * Agentic Procurement Layer on Base Sepolia (EVM).
 */

import express from "express";
import cors from "cors";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import config, { validateConfig } from "./config.js";
import apiRouter from "./routes/api.js";
import { createX402Middleware } from "./middleware/paymentGate.js";
import log, { registerWSClient } from "./utils/logger.js";

// Validate config before starting
try {
  validateConfig();
} catch (err) {
  process.exit(1);
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  if (req.path === '/health') return next();
  if (req.path === '/agent/balance') return next(); // Silence annoying poll logs
  log.info("HTTP", `${req.method} ${req.path}`);
  next();
});

// x402 payment middleware — intercepts paid routes and verifies via facilitator
try {
  const x402mw = createX402Middleware();
  app.use(x402mw);
  log.success("x402", "Real x402 payment middleware active (facilitator verification)");
} catch (err) {
  log.error("x402", `Failed to initialize x402 middleware: ${err.message}`);
  log.info("x402", "Falling back to legacy payment gate");
}

// Mount all API routes
app.use("/", apiRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Not found",
    message: `${req.method} ${req.path} does not exist. Visit GET / for available endpoints.`,
  });
});

// Error handler
app.use((err, req, res, _next) => {
  log.error("Server", `Unhandled error: ${err.message}`);
  res.status(500).json({
    error: "Internal server error",
    message: err.message,
  });
});

// Create HTTP server
const server = createServer(app);

// WebSocket server for live log streaming
const wss = new WebSocketServer({ server, path: "/ws" });

wss.on("connection", (ws) => {
  log.info("WebSocket", "UI client connected to live stream");
  registerWSClient(ws);

  ws.send(JSON.stringify({
    type: "system",
    category: "WebSocket",
    message: "Connected to MoltMarket V2 — Agentic Procurement Layer",
    ts: new Date().toISOString(),
  }));
});

// Start
server.listen(config.port, config.host, () => {
  log.success("Server", `MoltMarket V2 running on http://${config.host}:${config.port}`);
  log.info("Server", `WebSocket: ws://${config.host}:${config.port}/ws`);
  log.info("Server", `Chain: ${config.chainName} (${config.chainId})`);
  log.info("Server", `Asset: USDC`);
  log.info("Server", `Platform: ${config.platformAddress}`);
  log.info("Server", `Facilitator: ${config.facilitatorUrl}`);
  console.log("\n📋 Endpoints:");
  console.log("   GET  /                    — API info");
  console.log("   GET  /health              — Health check");
  console.log("   GET  /skills              — Browse tools");
  console.log("   GET  /skills/:id          — Tool preview");
  console.log("   POST /skills/:id/execute  — Execute tool (x402 gated)");
  console.log("   POST /agent/run           — Run procurement agent");
  console.log("   GET  /receipt             — AP2 receipt");
  console.log("   GET  /ledger              — Payment ledger");
  console.log("   WS   /ws                  — Live log stream");
  console.log("");
});

// Keep-alive for Render
if (process.env.NODE_ENV === 'production') {
  const SELF_PING_INTERVAL = 10 * 60 * 1000;
  const DEPLOYED_URL = process.env.RENDER_EXTERNAL_URL || 'https://moltmarket-api.onrender.com';

  setInterval(async () => {
    try {
      const response = await fetch(`${DEPLOYED_URL}/health`);
      log.info("KeepAlive", `Self-ping: ${response.status}`);
    } catch (error) {
      log.error("KeepAlive", `Self-ping failed: ${error.message}`);
    }
  }, SELF_PING_INTERVAL);
}
