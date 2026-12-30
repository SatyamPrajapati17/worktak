import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { GlassCard } from '../../components/ui/GlassCard';
import { ScanFace, Bot, CircleDollarSign, ShieldCheck, ArrowRight, Landmark, PhoneCall, MessageSquare } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-wt-black text-wt-white font-sans cyber-grid selection:bg-wt-yellow selection:text-wt-black flex flex-col justify-between">
      {/* Top Cyber Nav */}
      <nav className="border-b-2 border-wt-white bg-wt-black/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="font-display text-3xl font-black text-wt-white tracking-tight">SAFE</span>
          <span className="bg-wt-yellow text-wt-black font-display text-3xl px-1.5 font-black">HISAAB</span>
          <span className="w-2.5 h-2.5 bg-wt-red ml-0.5 inline-block" />
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-wt-gray uppercase hidden md:inline-block">
            QUASAR 5.0 · TEAM NAMSTAG · PS 01
          </span>
          <Button variant="primary" size="sm" onClick={() => navigate('/login')}>
            [ ENTER SAFEHISAAB ]
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-16 md:py-24 max-w-6xl mx-auto w-full flex flex-col items-center text-center relative">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-wt-black border-2 border-wt-yellow text-wt-yellow font-mono text-xs font-bold uppercase mb-6 tracking-widest">
          <span className="w-2 h-2 bg-wt-yellow status-dot-pulse" />
          QUASAR 5.0 · PS 01 · FINTECH – AI-POWERED DEBT COLLECTIONS
        </div>

        <h1 className="font-display text-5xl sm:text-7xl md:text-8xl font-black tracking-tight uppercase leading-[0.9] mb-6 text-wt-white glitch-hover">
          ETHICAL RECOVERY.<br />
          <span className="text-wt-yellow">GUARDRAILED</span> BY AI.
        </h1>

        <p className="font-mono text-sm sm:text-base md:text-lg text-wt-gray max-w-2xl mb-10 uppercase tracking-wider">
          SafeHisaab orchestrates next-best debt collection actions across SMS, WhatsApp, IVR, and named agents—enforcing consent, contact caps, hardship flags, and SHA-256 audit trails before every action.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button variant="primary" size="lg" onClick={() => navigate('/login')} className="text-base px-8">
            LAUNCH CONTROL ROOM <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/onboarding')} className="text-base px-6">
            SETUP WIZARD
          </Button>
        </div>

        {/* Floating Cyber HUD Preview */}
        <div className="w-full max-w-3xl mt-16 relative">
          <GlassCard variant="red" hud className="p-8 bg-wt-black/90">
            <div className="scanline-overlay" />
            <div className="flex items-center justify-between border-b border-wt-white/20 pb-3 mb-6 font-mono text-xs text-wt-gray">
              <span className="text-wt-yellow font-bold">SYSTEM DEMO PREVIEW</span>
              <span className="flex items-center gap-1.5 text-wt-white">
                <span className="w-2 h-2 bg-wt-red status-dot-pulse" />
                ACTIVE ENGINE: FACE-API 128-D
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              <div className="p-4 border-2 border-wt-white bg-wt-black">
                <Landmark className="w-6 h-6 text-wt-yellow mb-2" />
                <div className="font-mono text-xs uppercase font-bold text-wt-white">01 NEXT-BEST ACTION</div>
                <div className="font-mono text-[11px] text-wt-gray mt-1">Policy + propensity scoring selects the least-invasive channel and affordable EMI plan.</div>
              </div>

              <div className="p-4 border-2 border-wt-white bg-wt-black">
                <ShieldCheck className="w-6 h-6 text-wt-red mb-2" />
                <div className="font-mono text-xs uppercase font-bold text-wt-white">02 CONDUCT GUARDRAILS</div>
                <div className="font-mono text-[11px] text-wt-gray mt-1">Consent, DND, contact limits, hardship flags & human review enforced before outreach.</div>
              </div>

              <div className="p-4 border-2 border-wt-white bg-wt-black">
                <ScanFace className="w-6 h-6 text-wt-white mb-2" />
                <div className="font-mono text-xs uppercase font-bold text-wt-white">03 AGENT ID & FINANCE</div>
                <div className="font-mono text-[11px] text-wt-gray mt-1">Biometric agent verification, KYC OCR matching, payroll & SHA-256 audit chain.</div>
              </div>
            </div>

            {/* Shadow Connecting Soon Strip */}
            <div className="mt-4 pt-4 border-t border-wt-white/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left opacity-65">
              <div
                onClick={() => navigate('/')}
                className="p-3 border border-dashed border-wt-white/40 bg-wt-black/60 flex items-center justify-between cursor-pointer hover:border-wt-yellow transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-4 h-4 text-wt-yellow" />
                  <div>
                    <div className="font-mono text-[11px] font-bold text-wt-white uppercase">VOICE AI / IVR DIALER</div>
                    <div className="font-mono text-[10px] text-wt-gray">Connecting Soon · Shadow Preview</div>
                  </div>
                </div>
                <span className="font-mono text-[9px] px-1.5 py-0.5 border border-wt-yellow text-wt-yellow font-bold">SOON</span>
              </div>

              <div
                onClick={() => navigate('/')}
                className="p-3 border border-dashed border-wt-white/40 bg-wt-black/60 flex items-center justify-between cursor-pointer hover:border-wt-yellow transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-4 h-4 text-wt-yellow" />
                  <div>
                    <div className="font-mono text-[11px] font-bold text-wt-white uppercase">WHATSAPP BUSINESS API</div>
                    <div className="font-mono text-[10px] text-wt-gray">Connecting Soon · Shadow Preview</div>
                  </div>
                </div>
                <span className="font-mono text-[9px] px-1.5 py-0.5 border border-wt-yellow text-wt-yellow font-bold">SOON</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Hazard Stripe Divider */}
      <div className="hazard-stripe h-6 w-full border-y-2 border-wt-white" />

      {/* Feature Blocks */}
      <section className="px-6 py-16 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-mono">
          <div className="p-6 border-2 border-wt-white bg-wt-black shadow-hardSm">
            <div className="text-2xl font-black text-wt-yellow mb-1">01</div>
            <div className="font-bold text-sm uppercase text-wt-white mb-2">5 ROLE DASHBOARDS</div>
            <div className="text-xs text-wt-gray">ADMIN, HR, FINANCE, MANAGER, and EMPLOYEE get tailored control panels.</div>
          </div>

          <div className="p-6 border-2 border-wt-white bg-wt-black shadow-hardSm">
            <div className="text-2xl font-black text-wt-red mb-1">02</div>
            <div className="font-bold text-sm uppercase text-wt-white mb-2">AI DOCUMENT OCR</div>
            <div className="text-xs text-wt-gray">ID verification, auto-extraction of fields, and identity profile matching.</div>
          </div>

          <div className="p-6 border-2 border-wt-white bg-wt-black shadow-hardSm">
            <div className="text-2xl font-black text-wt-yellow mb-1">03</div>
            <div className="font-bold text-sm uppercase text-wt-white mb-2">ANOMALY DETECTION</div>
            <div className="text-xs text-wt-gray">Z-score check-in outliers, late streaks, and payroll change alarms.</div>
          </div>

          <div className="p-6 border-2 border-wt-white bg-wt-black shadow-hardSm">
            <div className="text-2xl font-black text-wt-white mb-1">04</div>
            <div className="font-bold text-sm uppercase text-wt-white mb-2">AUDIT CHAIN</div>
            <div className="text-xs text-wt-gray">Immutable SHA-256 hash chaining on all critical corporate events.</div>
          </div>
        </div>
      </section>

      {/* Cyber Footer */}
      <footer className="border-t-2 border-wt-white bg-wt-black p-6 font-mono text-xs text-wt-gray flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          SAFEHISAAB · TEAM NAMSTAG (SATYAM PRAJAPATI, KALASH MENDOLE, RUDRA SINGH, GURVESH PATIL) · QUASAR 5.0 PS-01 · PORT 3002
        </div>
        <div className="text-wt-white font-bold">
          [ STATUS: ALL SYSTEMS NOMINAL ]
        </div>
      </footer>
    </div>
  );
};
