"use client";
import { useState, useEffect } from 'react';
import { Wallet, DollarSign, Activity } from 'lucide-react';

export default function AgentTreasury() {
  const [data, setData] = useState({
    balance: 100,
    spent: 0,
    wallet: "0x...",
    running: false,
    paymentMode: "simulated"
  });

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:3000/agent/balance');
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to fetch agent balance", err);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const { balance, spent, paymentMode } = data;
  // Calculate margin based on spent vs fixed client charge of 20 USDC
  // Margin = (Profit / Revenue) * 100
  // Profit = Revenue (20) - Cost (spent)
  const margin = spent > 0 ? ((20 - spent) / 20 * 100).toFixed(0) : "100";

  return (
    <div className="mt-8 border border-white/5 bg-terminal/50 p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-[10px] text-white/40 flex items-center gap-2 tracking-[0.2em]">
          <Wallet size={14} /> AGENT TREASURY (CDP WALLET)
        </h2>
        <span className={`text-[9px] font-bold px-2 py-0.5 border uppercase flex items-center gap-1 ${
          paymentMode === "real" 
            ? "text-blue-400 bg-blue-500/10 border-blue-500/20" 
            : "text-yellow-400 bg-yellow-500/10 border-yellow-500/20"
        }`}>
          <Activity size={10} /> {paymentMode === "real" ? "Base Sepolia" : "Simulated"}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-black/40 p-3 border border-white/5">
          <span className="text-[8px] text-white/30 uppercase block mb-1">Balance</span>
          <div className="text-sm font-bold tabular-nums">
            {balance.toFixed(2)}
            <span className="text-[10px] opacity-50 text-blue-400 ml-1">USDC</span>
          </div>
        </div>
        <div className="bg-black/40 p-3 border border-white/5">
          <span className="text-[8px] text-white/30 uppercase block mb-1">Spent (COGS)</span>
          <div className="text-sm font-bold tabular-nums text-red-400">
            -{spent.toFixed(2)}
            <span className="text-[10px] opacity-50 text-white ml-1">USDC</span>
          </div>
        </div>
        <div className="bg-black/40 p-3 border border-white/5 relative overflow-hidden">
          <span className="text-[8px] text-white/30 uppercase block mb-1">Margin</span>
          <div className="text-sm font-bold tabular-nums text-green-400">
            {margin}%
          </div>
          <DollarSign size={40} className="absolute -right-2 -bottom-2 text-blue-500/10" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-[9px] text-white/30 flex items-center gap-1">
          <Activity size={12} /> Coinbase Developer Platform
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-white/20">Chain: Base Sepolia</span>
          <div className={`w-1.5 h-1.5 rounded-full ${data.running ? "bg-green-500 animate-pulse" : "bg-white/20"}`} />
        </div>
      </div>
    </div>
  );
}
