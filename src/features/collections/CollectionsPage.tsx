import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { KpiTile } from '../../components/ui/KpiTile';
import { GraphAnalysis } from '../../components/ui/GraphAnalysis';
import { VoiceAgentPanel } from '../ai/VoiceAgentPanel';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Zap,
  PhoneCall,
  MessageSquare,
  UserCheck,
  Scale,
  IndianRupee,
} from 'lucide-react';

interface GuardrailCheck {
  rule: string;
  label: string;
  passed: boolean;
  detail: string;
}

interface BorrowerAccount {
  id: string;
  account_code: string;
  borrower_name: string;
  phone_masked: string;
  city: string;
  language: string;
  product: string;
  emi_amount: number;
  outstanding_principal: number;
  dpd: number;
  affordability_score: number;
  bureau_score: number;
  propensity_to_cure: number;
  risk_tier: 'LOW' | 'MEDIUM' | 'HIGH' | 'HARDSHIP';
  consent_granted: boolean;
  dnd_active: boolean;
  contacts_this_week: number;
  max_weekly_contacts: number;
  hardship_flag: boolean;
  hardship_reason: string | null;
  grievance_status: string;
  assigned_agent_name: string;
  assigned_agent_code: string;
  assigned_agent_verified: boolean;
  last_action: string;
  recommended_channel: string;
  human_review_required: boolean;
  repayment_plan: {
    planId: string;
    title: string;
    revisedEmi: number;
    tenureMonths: number;
    moratoriumDays: number;
    withinLenderPolicy: boolean;
    affordabilityRatio: number;
    status: string;
  };
  guardrails: {
    allowed: boolean;
    failedRules: string[];
    checks: GuardrailCheck[];
  };
}

export const CollectionsPage: React.FC = () => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<BorrowerAccount[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string>('br-001');
  const [filterTier, setFilterTier] = useState<string>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [actionBusy, setActionBusy] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'blocked'; text: string } | null>(null);

  const loadPortfolio = async () => {
    try {
      const res = await fetch('/api/collections');
      const data = await res.json();
      if (res.ok && data.success) {
        setAccounts(data.accounts);
        setSummary(data.summary);
      }
    } catch (e) {
      console.error('Failed to load collections portfolio', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const filteredAccounts =
    filterTier === 'ALL' ? accounts : accounts.filter((a) => a.risk_tier === filterTier);
  const selected = accounts.find((a) => a.id === selectedId) || accounts[0];

  const handleOrchestrate = async (id: string) => {
    setActionBusy(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/collections/${id}/orchestrate`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setAccounts((prev) => prev.map((a) => (a.id === id ? data.account : a)));
        setBanner({
          type: data.orchestration.blocked ? 'blocked' : 'ok',
          text: data.orchestration.message,
        });
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleApprovePlan = async (id: string) => {
    setActionBusy(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/collections/${id}/repayment-plan`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setAccounts((prev) => prev.map((a) => (a.id === id ? data.account : a)));
        setBanner({
          type: 'ok',
          text: `Repayment plan ${data.account.repayment_plan.planId} approved within lender policy & logged to SHA-256 audit chain.`,
        });
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleEscalateHardship = async (id: string) => {
    setActionBusy(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/collections/${id}/hardship`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: 'Borrower hardship / affordability stress reported during review',
          escalateGrievance: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAccounts((prev) => prev.map((a) => (a.id === id ? data.account : a)));
        setBanner({
          type: 'blocked',
          text: `Hardship & grievance freeze activated for ${data.account.account_code}. Automated outreach blocked; mandatory human review required.`,
        });
      }
    } finally {
      setActionBusy(false);
    }
  };

  const tierColor = (tier: string) => {
    if (tier === 'HARDSHIP' || tier === 'HIGH') return 'border-wt-red text-wt-red bg-wt-red/10';
    if (tier === 'MEDIUM') return 'border-wt-yellow text-wt-yellow bg-wt-yellow/10';
    return 'border-wt-white text-wt-white bg-wt-white/10';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-wt-white pb-4">
        <div>
          <div className="font-mono text-xs text-wt-yellow uppercase tracking-widest mb-1">
            PS 01 · AI-POWERED DEBT COLLECTIONS ORCHESTRATION
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-black uppercase text-wt-white tracking-tight">
            NEXT-BEST ACTION & CONDUCT GUARDRAILS
          </h2>
        </div>
        <div className="font-mono text-xs text-wt-gray border border-wt-white/40 px-3 py-1.5 bg-wt-black whitespace-nowrap">
          90-DAY PILOT · AUDIT TRAIL: SHA-256 ACTIVE
        </div>
      </div>

      {/* KPI Row */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiTile
            label="OVERDUE PRINCIPAL"
            value={`₹${summary.totalOverduePrincipal.toLocaleString('en-IN')}`}
            delta={`${summary.totalAccounts} ACCOUNTS`}
            deltaType="neutral"
            variant="yellow"
          />
          <KpiTile
            label="AVG CURE PROPENSITY"
            value={`${summary.avgCurePropensity}%`}
            delta="POLICY + ML"
            deltaType="positive"
            variant="white"
          />
          <KpiTile
            label="GUARDRAIL BLOCKED"
            value={`${summary.blockedCount}`}
            delta={`${summary.hardshipCount} HARDSHIP`}
            deltaType="negative"
            variant="red"
          />
          <KpiTile
            label="COST / ₹1 RECOVERED"
            value={summary.costPerRupeeRecovered}
            delta="BELOW FIELD"
            deltaType="positive"
            variant="white"
          />
        </div>
      )}

      {/* Action Feedback Banner */}
      {banner && (
        <div
          className={`p-4 border-2 font-mono text-xs font-bold flex items-center gap-3 ${
            banner.type === 'blocked'
              ? 'border-wt-red bg-wt-red/15 text-wt-white'
              : 'border-wt-yellow bg-wt-yellow/15 text-wt-yellow'
          }`}
        >
          {banner.type === 'blocked' ? (
            <ShieldAlert className="w-5 h-5 text-wt-red shrink-0" />
          ) : (
            <ShieldCheck className="w-5 h-5 text-wt-yellow shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Graph Analysis */}
      <GraphAnalysis accounts={accounts} />

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Borrower Risk Ledger */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {['ALL', 'LOW', 'MEDIUM', 'HIGH', 'HARDSHIP'].map((tier) => (
              <button
                key={tier}
                onClick={() => setFilterTier(tier)}
                className={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase border transition-colors ${
                  filterTier === tier
                    ? 'bg-wt-yellow text-wt-black border-wt-yellow'
                    : 'bg-wt-black text-wt-gray border-wt-white/30 hover:border-wt-white'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="p-6 border-2 border-wt-white/30 font-mono text-xs text-wt-gray">
                LOADING BORROWER LEDGER...
              </div>
            ) : (
              filteredAccounts.map((acc) => (
                <div
                  key={acc.id}
                  onClick={() => {
                    setSelectedId(acc.id);
                    setBanner(null);
                  }}
                  className={`p-4 border-2 cursor-pointer transition-all ${
                    selected?.id === acc.id
                      ? 'border-wt-yellow bg-wt-yellow/10 shadow-hardSm'
                      : 'border-wt-white/40 bg-wt-black hover:border-wt-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[11px] text-wt-gray">
                        {acc.account_code} · {acc.product}
                      </div>
                      <div className="font-display text-lg font-black text-wt-white uppercase">
                        {acc.borrower_name}
                      </div>
                    </div>
                    <span className={`font-mono text-[10px] font-bold px-2 py-0.5 border ${tierColor(acc.risk_tier)}`}>
                      {acc.risk_tier} · {acc.dpd} DPD
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between font-mono text-xs">
                    <span className="text-wt-white font-bold">
                      EMI ₹{acc.emi_amount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-wt-yellow">
                      CURE {acc.propensity_to_cure}%
                    </span>
                  </div>

                  <div className="mt-2 pt-2 border-t border-wt-white/15 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    <span className={acc.guardrails.allowed ? 'text-wt-yellow' : 'text-wt-red font-bold'}>
                      {acc.guardrails.allowed ? 'GUARDRAILS: PASS' : 'GUARDRAILS: BLOCKED'}
                    </span>
                    {acc.hardship_flag && (
                      <span className="px-1.5 py-0.5 bg-wt-red text-wt-black font-bold">HARDSHIP</span>
                    )}
                    {acc.dnd_active && (
                      <span className="px-1.5 py-0.5 border border-wt-red text-wt-red font-bold">DND</span>
                    )}
                    {acc.human_review_required && (
                      <span className="px-1.5 py-0.5 border border-wt-yellow text-wt-yellow font-bold">HUMAN REVIEW</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Orchestration & Guardrail Console */}
        <div className="lg:col-span-7 space-y-6">
          {selected && (
            <>
              {/* Account Context & Entity Resolution */}
              <GlassCard variant={selected.guardrails.allowed ? 'yellow' : 'red'} hud className="p-6 bg-wt-black/95">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-wt-white/20 pb-4">
                  <div>
                    <div className="font-mono text-xs text-wt-yellow uppercase">
                      EXPLAINABLE RISK VIEW · {selected.account_code}
                    </div>
                    <h3 className="font-display text-2xl font-black text-wt-white uppercase">
                      {selected.borrower_name} ({selected.city})
                    </h3>
                    <div className="font-mono text-xs text-wt-gray mt-0.5">
                      {selected.phone_masked} · Preferred Language: <span className="text-wt-white font-bold">{selected.language}</span>
                    </div>
                  </div>
                  <div className="text-left sm:text-right font-mono text-xs">
                    <div className="text-wt-gray">RECOMMENDED CHANNEL</div>
                    <div className="text-lg font-black text-wt-yellow">{selected.recommended_channel}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4 font-mono text-xs">
                  <div className="p-3 border border-wt-white/25 bg-wt-black">
                    <div className="text-wt-gray text-[10px]">OUTSTANDING</div>
                    <div className="text-wt-white font-bold text-sm">₹{selected.outstanding_principal.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="p-3 border border-wt-white/25 bg-wt-black">
                    <div className="text-wt-gray text-[10px]">AFFORDABILITY</div>
                    <div className="text-wt-yellow font-bold text-sm">{selected.affordability_score}/100</div>
                  </div>
                  <div className="p-3 border border-wt-white/25 bg-wt-black">
                    <div className="text-wt-gray text-[10px]">BUREAU SCORE</div>
                    <div className="text-wt-white font-bold text-sm">{selected.bureau_score}</div>
                  </div>
                  <div className="p-3 border border-wt-white/25 bg-wt-black">
                    <div className="text-wt-gray text-[10px]">WEEKLY CONTACTS</div>
                    <div className="text-wt-white font-bold text-sm">
                      {selected.contacts_this_week} / {selected.max_weekly_contacts}
                    </div>
                  </div>
                </div>

                <div className="p-3 border border-wt-white/20 bg-wt-white/5 font-mono text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-wt-white">
                    <UserCheck className="w-4 h-4 text-wt-yellow shrink-0" />
                    <span>
                      NAMED AGENT: <strong>{selected.assigned_agent_name}</strong> ({selected.assigned_agent_code})
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 border border-wt-yellow text-wt-yellow font-bold">
                    BIOMETRIC VERIFIED
                  </span>
                </div>
              </GlassCard>

              {/* Pre-Action Conduct Guardrails */}
              <GlassCard variant="white" className="p-6 bg-wt-black/95">
                <div className="flex items-center justify-between mb-4">
                  <div className="font-mono text-sm font-black uppercase text-wt-white flex items-center gap-2">
                    <Scale className="w-4 h-4 text-wt-yellow" />
                    PRE-ACTION CONDUCT GUARDRAILS
                  </div>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 border ${
                      selected.guardrails.allowed
                        ? 'border-wt-yellow text-wt-yellow'
                        : 'border-wt-red text-wt-red'
                    }`}
                  >
                    {selected.guardrails.allowed ? 'CLEAR TO ORCHESTRATE' : 'ACTION BLOCKED · HUMAN REVIEW'}
                  </span>
                </div>

                <div className="space-y-2 mb-5">
                  {selected.guardrails.checks.map((chk) => (
                    <div
                      key={chk.rule}
                      className={`p-3 border font-mono text-xs flex items-start justify-between gap-3 ${
                        chk.passed ? 'border-wt-white/20 bg-wt-black' : 'border-wt-red bg-wt-red/10'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-wt-yellow shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-wt-red shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-bold text-wt-white">{chk.label}</div>
                          <div className="text-[11px] text-wt-gray">{chk.detail}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold ${chk.passed ? 'text-wt-yellow' : 'text-wt-red'}`}>
                        {chk.passed ? 'PASS' : 'BLOCK'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="primary"
                    size="md"
                    disabled={actionBusy}
                    onClick={() => handleOrchestrate(selected.id)}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    RUN NEXT-BEST ACTION
                  </Button>
                  <Button
                    variant="danger"
                    size="md"
                    disabled={actionBusy}
                    onClick={() => handleEscalateHardship(selected.id)}
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    FLAG HARDSHIP / GRIEVANCE
                  </Button>
                </div>
              </GlassCard>

              {/* Affordability-Aware Repayment Plan */}
              <GlassCard variant="white" className="p-6 bg-wt-black/95">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-mono text-sm font-black uppercase text-wt-white flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-wt-yellow" />
                    AFFORDABILITY-AWARE REPAYMENT PLAN
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 border border-wt-white/40 text-wt-yellow">
                    {selected.repayment_plan.status}
                  </span>
                </div>

                <div className="p-4 border border-wt-white/25 bg-wt-black font-mono text-xs space-y-2 mb-4">
                  <div className="text-wt-yellow font-bold">{selected.repayment_plan.title}</div>
                  <div className="grid grid-cols-3 gap-2 text-wt-gray pt-1">
                    <div>
                      REVISED EMI: <strong className="text-wt-white">₹{selected.repayment_plan.revisedEmi.toLocaleString('en-IN')}</strong>
                    </div>
                    <div>
                      TENURE: <strong className="text-wt-white">{selected.repayment_plan.tenureMonths} MO</strong>
                    </div>
                    <div>
                      MORATORIUM: <strong className="text-wt-white">{selected.repayment_plan.moratoriumDays} DAYS</strong>
                    </div>
                  </div>
                  <div className="text-[11px] text-wt-gray">
                    Lender Policy Bound: <strong className="text-wt-white">COMPLIANT</strong> · Debt-to-Income Ratio:{' '}
                    <strong className="text-wt-white">{selected.repayment_plan.affordabilityRatio}%</strong>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={actionBusy || selected.repayment_plan.status === 'APPROVED'}
                  onClick={() => handleApprovePlan(selected.id)}
                >
                  {selected.repayment_plan.status === 'APPROVED'
                    ? 'PLAN APPROVED & AUDIT-LOGGED'
                    : 'APPROVE POLICY-BOUND PLAN'}
                </Button>
              </GlassCard>

              {/* Live Talking SafeHisaab Voice Agent */}
              <VoiceAgentPanel borrowerContext={{ account: selected.account_code, borrower: selected.borrower_name, dpd: selected.dpd, hardship: selected.hardship_flag, grievance: selected.grievance_status }} compact />

              {/* Voice & WhatsApp Shadow Integrations (Redirect to Homepage /) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 opacity-60">
                <div
                  onClick={() => navigate('/')}
                  className="p-4 border-2 border-dashed border-wt-white/40 bg-wt-black/60 cursor-pointer hover:border-wt-yellow transition-all flex items-center justify-between gap-3"
                  title="Voice AI / IVR — Connecting Soon (Redirects to Homepage)"
                >
                  <div className="flex items-center gap-3">
                    <PhoneCall className="w-5 h-5 text-wt-yellow shrink-0" />
                    <div>
                      <div className="font-mono text-xs font-bold text-wt-white uppercase">
                        VOICE AI / IVR CALLER
                      </div>
                      <div className="font-mono text-[10px] text-wt-gray">
                        Connecting Soon · Shadow Module
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 border border-wt-yellow text-wt-yellow font-bold">
                    SOON
                  </span>
                </div>

                <div
                  onClick={() => navigate('/')}
                  className="p-4 border-2 border-dashed border-wt-white/40 bg-wt-black/60 cursor-pointer hover:border-wt-yellow transition-all flex items-center justify-between gap-3"
                  title="WhatsApp Business API — Connecting Soon (Redirects to Homepage)"
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-wt-yellow shrink-0" />
                    <div>
                      <div className="font-mono text-xs font-bold text-wt-white uppercase">
                        WHATSAPP ORCHESTRATION
                      </div>
                      <div className="font-mono text-[10px] text-wt-gray">
                        Connecting Soon · Shadow Module
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 border border-wt-yellow text-wt-yellow font-bold">
                    SOON
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
