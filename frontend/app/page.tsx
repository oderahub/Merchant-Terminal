"use client";
import { useRef, useEffect, useState } from 'react';
import { Terminal as TerminalIcon, ShieldCheck, Play, Download, DollarSign } from 'lucide-react';
import { useTerminal } from '@/hooks/useTerminal';
import SkillCard from '@/components/SkillCard';
import BountyBoard from '@/components/BountyBoard';
import AgentTreasury from '@/components/AgentTreasury';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

type Skill = {
  id: string;
  name: string;
  description: string;
  price: string;
  priceUSDC: string;
  asset: string;
};

export default function ProcurementTerminal() {
  const { logs, addLog } = useTerminal();
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [agentRunning, setAgentRunning] = useState(false);
  const [receipt, setReceipt] = useState<object | null>(null);

  // Fetch skills from backend on mount
  useEffect(() => {
    fetch(`${API_BASE}/skills`)
      .then(res => res.json())
      .then(data => {
        setSkills(data.skills || []);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Execute skill with simulated payment
  const executeSkill = async (skillId: string, price: string) => {
    addLog(`POST /skills/${skillId}/execute`, 'agent');

    try {
      // Call without payment → get 402
      const res = await fetch(`${API_BASE}/skills/${skillId}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.status === 402) {
        const data = await res.json();
        addLog(`HTTP 402: Payment Required`, 'error');
        addLog(`Chain: eip155:${data.accepts?.[0]?.network || '84532'}`, 'info');
        addLog(`Amount: ${price}`, 'info');
        addLog(`Asset: USDC on Base Sepolia`, 'info');

        // Simulate CDP wallet payment
        addLog('[CDP_SDK] Signing USDC transfer via Coinbase CDP Wallet...', 'agent');

        setTimeout(async () => {
          const txHash = `0x${Math.random().toString(16).slice(2, 18)}${Math.random().toString(16).slice(2, 18)}`;
          addLog(`[CDP_SDK] Payment broadcast! TxHash: ${txHash.slice(0, 20)}...`, 'success');

          // Retry with payment
          try {
            const paidRes = await fetch(`${API_BASE}/skills/${skillId}/execute`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-402-Payment': txHash,
              },
            });

            if (paidRes.ok) {
              addLog(`[COMMERCE] Tool executed successfully!`, 'success');
              addLog(`[LEDGER] Revenue distributed via x402 multi-hop`, 'info');
            }
          } catch (err) {
            addLog(`Error: ${err}`, 'error');
          }
        }, 1500);
      }
    } catch (err) {
      addLog(`Network error: ${err}`, 'error');
    }
  };

  // Run autonomous procurement agent
  const runAgent = async () => {
    if (agentRunning) return;
    setAgentRunning(true);
    addLog('🤖 Launching Autonomous Procurement Agent...', 'system');
    addLog('[AGENT] Agent Beta initializing on Base Sepolia...', 'agent');

    try {
      const res = await fetch(`${API_BASE}/agent/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.status === 409) {
        addLog('Agent already running', 'error');
        setAgentRunning(false);
        return;
      }
    } catch (err) {
      addLog(`Failed to start agent: ${err}`, 'error');
      setAgentRunning(false);
      return;
    }

    // Poll for agent completion and fetch receipt
    const checkAgent = setInterval(async () => {
      try {
        const statusRes = await fetch(`${API_BASE}/agent/status`);
        const status = await statusRes.json();
        if (!status.running) {
          clearInterval(checkAgent);
          setAgentRunning(false);

          // Fetch receipt
          try {
            const receiptRes = await fetch(`${API_BASE}/receipt`);
            if (receiptRes.ok) {
              const receiptData = await receiptRes.json();
              setReceipt(receiptData);
              addLog('[AP2] Commercial receipt ready for download!', 'success');
            }
          } catch { /* ignore */ }
        }
      } catch { /* ignore */ }
    }, 3000);

    // Safety timeout
    setTimeout(() => {
      clearInterval(checkAgent);
      setAgentRunning(false);
    }, 120000);
  };

  // Download AP2 receipt
  const downloadReceipt = () => {
    if (!receipt) return;
    const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ap2-receipt-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addLog('[AP2] Receipt downloaded!', 'success');
  };

  const handleNegotiate = (newPrice: number) => {
    addLog(`[COMMERCE] Bounty re-analyzed by Agent Beta.`, 'agent');
    setTimeout(() => {
      addLog(`[BUDGET] Complexity analysis: High. Requires 3 tool chains.`, 'agent');
      addLog(`[BUDGET] Counter-offer: ${newPrice} USDC for full report.`, 'agent');
    }, 500);
    setTimeout(() => {
      addLog(`[COMMERCE] Merchant accepted. Quote locked.`, 'success');
    }, 3000);
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden border border-white/5">
      {/* Header */}
      <header className="h-14 border-b border-terminal-border flex justify-between items-center px-6 bg-black">
        <div className="flex items-center gap-4">
          <div className="bg-blue-500 text-white font-bold p-1.5 text-xs">MM</div>
          <h1 className="text-sm font-bold tracking-[0.3em] uppercase">MoltMarket V2</h1>
          <div className="h-4 w-[1px] bg-white/10 mx-2" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
            <span className="text-[9px] text-green-500/80 font-bold uppercase tracking-widest">Base Sepolia • USDC</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {receipt && (
            <button
              type="button"
              onClick={downloadReceipt}
              className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition-all"
            >
              <Download size={12} />
              AP2 Receipt
            </button>
          )}
          <button
            type="button"
            onClick={runAgent}
            disabled={agentRunning}
            className={`flex items-center gap-2 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
              agentRunning
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50 animate-pulse'
                : 'bg-blue-500 text-white hover:bg-white hover:text-black'
            }`}
          >
            <Play size={12} fill="currentColor" />
            {agentRunning ? 'AGENT RUNNING...' : 'RUN AGENT'}
          </button>
          <div className="border border-white/10 px-4 py-1.5 flex items-center gap-3 bg-white/5">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
            <span className="text-[10px] font-bold tracking-[0.1em] uppercase">CDP WALLET</span>
          </div>
        </div>
      </header>

      {/* Grid Split */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left 60% - Skills & Bounties */}
        <div className="w-[60%] border-r border-terminal-border p-8 overflow-y-auto">
          <h2 className="text-[10px] text-white/40 mb-6 flex items-center gap-2 tracking-[0.2em]">
            <ShieldCheck size={14} /> PROCUREMENT TOOLS
          </h2>
          <div className="grid grid-cols-2 gap-6">
            {skills.length > 0 ? (
              skills.map((skill) => (
                <SkillCard
                  key={skill.id}
                  title={skill.name}
                  desc={skill.description.slice(0, 60) + '...'}
                  price={skill.priceUSDC}
                  onExecute={() => executeSkill(skill.id, skill.priceUSDC)}
                />
              ))
            ) : (
              <>
                <SkillCard title="Loading..." desc="Fetching tools from API" price="..." onExecute={() => {}} />
                <SkillCard title="Loading..." desc="Fetching tools from API" price="..." onExecute={() => {}} />
              </>
            )}
          </div>
          <BountyBoard onNegotiate={handleNegotiate} />
          <AgentTreasury />
        </div>

        {/* Right 40% - Terminal */}
        <div className="w-[40%] bg-black flex flex-col font-mono">
          <div className="p-3 bg-terminal border-b border-terminal-border flex items-center gap-2">
            <TerminalIcon size={14} className="text-blue-400" />
            <span className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Autonomous Agent Stream</span>
          </div>
          <div className="flex-1 p-6 overflow-y-auto space-y-3">
            {logs.map((log, i) => {
              const isStep = log.message.includes('═══') || log.message.includes('───');
              const isCommerce = log.message.includes('[COMMERCE]');
              const isBudget = log.message.includes('[BUDGET]');
              const isCDP = log.message.includes('[CDP_SDK]');
              const isBITE = log.message.includes('[BITE]') || log.message.includes('[SKALE_BITE]');
              const isAP2 = log.message.includes('[AP2]');

              return (
                <div
                  key={i}
                  className={`text-[11px] leading-relaxed break-all ${
                    isStep ? 'bg-blue-500/10 border-l-4 border-blue-500 px-3 py-2 my-2 font-bold text-blue-400' :
                    isBITE ? 'text-purple-400' :
                    isAP2 ? 'text-emerald-400' :
                    isCDP ? 'text-yellow-400' :
                    isCommerce ? 'text-cyan-400' :
                    isBudget ? 'text-amber-400' :
                    log.type === 'agent' ? 'text-blue-400' :
                    log.type === 'success' ? 'text-green-400' :
                    log.type === 'error' ? 'text-red-400' : 'text-white/60'
                  }`}
                >
                  <span className="opacity-30 mr-3 text-[9px] tabular-nums">[{log.ts}]</span>
                  {(() => {
                    // Helper to make URLs clickable
                    const parts = log.message.split(/(https?:\/\/[^\s]+)/g);
                    return parts.map((part, j) => {
                      if (part.match(/https?:\/\/[^\s]+/)) {
                        const isTx = part.includes('basescan.org/tx');
                        return (
                          <a
                            key={j}
                            href={part}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`underline hover:text-white ${isTx ? 'font-bold bg-white/10 px-1 rounded mx-1' : ''}`}
                          >
                            {isTx ? 'VIEW PROOF ↗' : part}
                          </a>
                        );
                      }
                      return <span key={j}>{part}</span>;
                    });
                  })()}
                </div>
              );
            })}
            <div ref={terminalEndRef} />
          </div>
        </div>
      </div>

      {/* Ticker Footer */}
      <footer className="h-8 bg-blue-500 text-white flex items-center overflow-hidden text-[10px] font-bold">
        <div className="whitespace-nowrap animate-marquee flex gap-12">
          <span>x402 PROTOCOL: ACTIVE ON BASE SEPOLIA</span>
          <span>AGENT BETA: AUTONOMOUS PROCUREMENT SPECIALIST</span>
          <span>PAYMENT ASSET: USDC (ERC-20)</span>
          <span>SKALE BITE: THRESHOLD ENCRYPTION ENABLED</span>
          <span>AP2: COMMERCIAL RECEIPTS LIVE</span>
          <span>CDP WALLET: COINBASE DEVELOPER PLATFORM</span>
          <span>FACILITATOR: DIRTROAD.DEV</span>
          <span>MOLTMARKET V2: AGENTIC PROCUREMENT LAYER</span>
        </div>
      </footer>
    </div>
  );
}
