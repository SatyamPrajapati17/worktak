import React from 'react';
import { GlassCard } from './GlassCard';
import { BarChart3, TrendingUp, ShieldAlert } from 'lucide-react';

interface BorrowerMetric {
  account_code: string;
  borrower_name: string;
  dpd: number;
  propensity_to_cure: number;
  affordability_score: number;
  risk_tier: string;
  guardrails?: { allowed: boolean };
}

interface GraphAnalysisProps {
  accounts?: BorrowerMetric[];
  compact?: boolean;
}

const channelBenchmarks = [
  { channel: 'SMS', costPerCure: 4, cureLift: 78, color: 'bg-wt-yellow' },
  { channel: 'WHATSAPP', costPerCure: 9, cureLift: 84, color: 'bg-wt-white' },
  { channel: 'IVR / VOICE', costPerCure: 22, cureLift: 71, color: 'bg-wt-yellow' },
  { channel: 'AGENT CALL', costPerCure: 58, cureLift: 65, color: 'bg-wt-white' },
  { channel: 'FIELD VISIT', costPerCure: 100, cureLift: 52, color: 'bg-wt-red' },
];

const marketGrowth = [
  { year: '2025', value: 491, heightPct: 44 },
  { year: '2027E', value: 644, heightPct: 58 },
  { year: '2029E', value: 845, heightPct: 76 },
  { year: '2031E', value: 1106, heightPct: 100 },
];

export const GraphAnalysis: React.FC<GraphAnalysisProps> = ({ accounts = [], compact = false }) => {
  const defaultAccounts: BorrowerMetric[] =
    accounts.length > 0
      ? accounts
      : [
          { account_code: 'SH-LN-1042', borrower_name: 'Ramesh K.', dpd: 14, propensity_to_cure: 86, affordability_score: 78, risk_tier: 'LOW', guardrails: { allowed: true } },
          { account_code: 'SH-LN-1089', borrower_name: 'Priya D.', dpd: 38, propensity_to_cure: 62, affordability_score: 41, risk_tier: 'HARDSHIP', guardrails: { allowed: false } },
          { account_code: 'SH-LN-1114', borrower_name: 'Vikram S.', dpd: 26, propensity_to_cure: 74, affordability_score: 65, risk_tier: 'MEDIUM', guardrails: { allowed: false } },
          { account_code: 'SH-LN-1178', borrower_name: 'Suresh N.', dpd: 62, propensity_to_cure: 49, affordability_score: 52, risk_tier: 'HIGH', guardrails: { allowed: false } },
          { account_code: 'SH-LN-1205', borrower_name: 'Meena K.', dpd: 9, propensity_to_cure: 91, affordability_score: 84, risk_tier: 'LOW', guardrails: { allowed: true } },
        ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-mono">
      {/* Graph 1: Cure Propensity vs Guardrail Status */}
      <GlassCard variant="yellow" hud className="p-5 bg-wt-black/95 space-y-4">
        <div className="flex items-center justify-between border-b border-wt-white/20 pb-2">
          <div className="text-xs font-black uppercase text-wt-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-wt-yellow" />
            CURE PROPENSITY BY ACCOUNT
          </div>
          <span className="text-[10px] text-wt-yellow font-bold">ML + POLICY</span>
        </div>

        <div className="space-y-3">
          {defaultAccounts.map((acc) => {
            const blocked = acc.guardrails ? !acc.guardrails.allowed : acc.risk_tier === 'HARDSHIP' || acc.risk_tier === 'HIGH';
            return (
              <div key={acc.account_code} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-wt-white font-bold truncate">
                    {acc.account_code} · {acc.dpd}d DPD
                  </span>
                  <span className={blocked ? 'text-wt-red font-bold' : 'text-wt-yellow font-bold'}>
                    {acc.propensity_to_cure}% {blocked ? '(BLOCKED)' : '(CLEAR)'}
                  </span>
                </div>
                <div className="w-full h-3 bg-wt-black border border-wt-white/30 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${blocked ? 'bg-wt-red' : 'bg-wt-yellow'}`}
                    style={{ width: `${acc.propensity_to_cure}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Graph 2: Least-Invasive Channel Cost Benchmark */}
      <GlassCard variant="white" hud className="p-5 bg-wt-black/95 space-y-4">
        <div className="flex items-center justify-between border-b border-wt-white/20 pb-2">
          <div className="text-xs font-black uppercase text-wt-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-wt-red" />
            CHANNEL COST VS CURE LIFT
          </div>
          <span className="text-[10px] text-wt-gray font-bold">ESCALATION LADDER</span>
        </div>

        <div className="space-y-3">
          {channelBenchmarks.map((c) => (
            <div key={c.channel} className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-wt-white font-bold">{c.channel}</span>
                <span className="text-wt-gray">
                  Cost Index: <strong className="text-wt-white">{c.costPerCure}</strong> · Cure: <strong className="text-wt-yellow">{c.cureLift}%</strong>
                </span>
              </div>
              <div className="w-full h-3 bg-wt-black border border-wt-white/30 flex">
                <div className={`h-full ${c.color}`} style={{ width: `${c.costPerCure}%` }} />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Graph 3: India Digital Lending Market Trajectory (Ken Research) */}
      {!compact && (
        <GlassCard variant="red" hud className="p-5 bg-wt-black/95 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-wt-white/20 pb-2">
            <div className="text-xs font-black uppercase text-wt-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-wt-yellow" />
              INDIA DIGITAL LENDING TAM
            </div>
            <span className="text-[10px] text-wt-yellow font-bold">14.5% CAGR</span>
          </div>

          <div className="flex items-end justify-between gap-3 h-40 pt-4 px-2 border-b-2 border-wt-white/40">
            {marketGrowth.map((m) => (
              <div key={m.year} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                <span className="text-[10px] font-bold text-wt-yellow">${m.value}B</span>
                <div
                  className="w-full bg-wt-yellow border-2 border-wt-white transition-all duration-500"
                  style={{ height: `${m.heightPct}%` }}
                />
                <span className="text-[10px] text-wt-white font-bold pb-1">{m.year}</span>
              </div>
            ))}
          </div>

          <div className="text-[10px] text-wt-gray uppercase">
            Source: Ken Research · $491B (2025) → $1,106B (2031E)
          </div>
        </GlassCard>
      )}
    </div>
  );
};
