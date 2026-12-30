import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { GraphAnalysis } from '../../components/ui/GraphAnalysis';
import { 
  BarChart3, 
  Download, 
  Sparkles, 
  Calendar, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Lightbulb,
  Mail,
  Send,
  Share2,
  FileSpreadsheet
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [reportType, setReportType] = useState('COLLECTIONS_AUDIT');
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto-Email & Employer Dashboard Share State
  const [recipientEmail, setRecipientEmail] = useState('cricledge8292@gmail.com');
  const [recipientRole, setRecipientRole] = useState('ADMIN');
  const [shareNote, setShareNote] = useState('');
  const [autoEmailOnGenerate, setAutoEmailOnGenerate] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [sharedLog, setSharedLog] = useState<any[]>([]);

  const loadReports = async () => {
    try {
      const [repRes, shrRes] = await Promise.all([
        fetch('/api/ai/reports'),
        fetch('/api/ai/reports/shared'),
      ]);
      const data = await repRes.json();
      if (repRes.ok && data.success) {
        setReports(data.reports);
        if (data.reports.length > 0) {
          setSelectedReport(data.reports[0]);
        }
      }
      const shrData = await shrRes.json();
      if (shrRes.ok && shrData.success) {
        setSharedLog(shrData.sharedReports || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const shareReport = async (reportToShare: any, noteOverride?: string) => {
    if (!reportToShare) return;
    setIsSharing(true);
    setShareFeedback(null);
    try {
      const res = await fetch('/api/ai/reports/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: reportToShare.id,
          recipientEmail,
          recipientRole,
          note: noteOverride ?? shareNote,
          sendEmail: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setShareFeedback(data.message);
        setSharedLog((prev) => [data.shared, ...prev]);
        setShareNote('');
      } else {
        setShareFeedback(data.error?.message || 'Failed to email/share report.');
      }
    } catch {
      setShareFeedback('Network error while sharing report.');
    } finally {
      setIsSharing(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setShareFeedback(null);
    try {
      const res = await fetch('/api/ai/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportType }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReports([data.report, ...reports]);
        setSelectedReport(data.report);
        if (autoEmailOnGenerate && recipientEmail.trim()) {
          await shareReport(data.report, 'Auto-emailed & synced upon report generation.');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadCsv = (reportId: string) => {
    window.location.href = `/api/ai/reports/${reportId}/download`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-wt-white/20 pb-4">
        <div>
          <div className="font-mono text-xs text-wt-gray uppercase tracking-widest">EXECUTIVE INTELLIGENCE</div>
          <h2 className="font-display text-3xl font-black text-wt-white uppercase">AI REPORT GENERATOR</h2>
        </div>
        <Badge status="ACTIVE" label="SYNTHESIS ENGINE" size="md" />
      </div>

      {/* Generator Controls */}
      <GlassCard variant="yellow" hud className="p-6 bg-wt-black/95 font-mono">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex-1 w-full">
            <label className="text-xs uppercase font-bold text-wt-white block mb-1">
              REPORT CLASSIFICATION
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 bg-wt-black text-wt-white font-mono text-xs border-2 border-wt-white outline-none focus:border-wt-yellow"
            >
              <option value="COLLECTIONS_AUDIT">DEBT COLLECTIONS & CONDUCT GUARDRAILS AUDIT</option>
              <option value="ATTENDANCE_MONTHLY">ATTENDANCE & PUNCTUALITY AUDIT</option>
              <option value="PAYROLL_SUMMARY">PAYROLL & COMPENSATION BREAKDOWN</option>
              <option value="LEAVE_SUMMARY">ANNUAL LEAVE & ABSENTEEISM ANALYSIS</option>
              <option value="COMPANY_OVERVIEW">EXECUTIVE 360 COMPANY AUDIT</option>
            </select>
            <label className="mt-2 inline-flex items-center gap-2 text-[11px] text-wt-yellow cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoEmailOnGenerate}
                onChange={(e) => setAutoEmailOnGenerate(e.target.checked)}
                className="accent-wt-yellow"
              />
              <span>AUTO-EMAIL EMPLOYER & SYNC TO DASHBOARD ON GENERATE</span>
            </label>
          </div>

          <div className="w-full md:w-auto pt-5">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={isGenerating}
              onClick={handleGenerate}
              className="whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {isGenerating ? 'SYNTHESIZING REPORT...' : '[ GENERATE INTELLIGENCE REPORT ]'}
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Report Display */}
      {selectedReport && (
        <GlassCard variant="white" hud className="p-8 bg-wt-black/95 font-mono space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-wt-white">
            <div>
              <div className="text-xs text-wt-yellow font-bold uppercase tracking-widest">
                EXECUTIVE STATEMENT · {selectedReport.reportType}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-black text-wt-white uppercase mt-1">
                {selectedReport.headline}
              </h3>
              <div className="text-xs text-wt-gray mt-1">
                Period: {selectedReport.periodFrom} to {selectedReport.periodTo} · Generated by Hisaab AI
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button variant="secondary" size="md" onClick={() => handleDownloadCsv(selectedReport.id)}>
                <FileSpreadsheet className="w-4 h-4 mr-1.5 text-wt-yellow" /> EXPORT CSV
              </Button>
              <Button variant="secondary" size="md" onClick={() => window.print()}>
                <Download className="w-4 h-4 mr-1.5" /> EXPORT PDF
              </Button>
            </div>
          </div>

          {/* Auto-Email & Share to Employer Dashboard Panel */}
          <div className="p-4 border-2 border-wt-yellow/70 bg-wt-black space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-mono text-xs font-black uppercase text-wt-yellow flex items-center gap-2">
                <Mail className="w-4 h-4" />
                AUTO-EMAIL & SHARE TO EMPLOYER DASHBOARD
              </div>
              <span className="text-[10px] text-wt-gray uppercase">ADMIN / EMPLOYER SYNC</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="Employer / Admin Email (e.g. cricledge8292@gmail.com)"
                className="md:col-span-4 bg-wt-black border border-wt-white/50 text-wt-white font-mono text-xs px-3 py-2 outline-none focus:border-wt-yellow"
              />
              <select
                value={recipientRole}
                onChange={(e) => setRecipientRole(e.target.value)}
                className="md:col-span-2 bg-wt-black border border-wt-white/50 text-wt-yellow font-mono text-xs px-2 py-2 outline-none focus:border-wt-yellow"
              >
                <option value="ADMIN">ADMIN / EMPLOYER</option>
                <option value="FINANCE">FINANCE</option>
                <option value="HR">HR</option>
                <option value="MANAGER">MANAGER</option>
              </select>
              <input
                type="text"
                value={shareNote}
                onChange={(e) => setShareNote(e.target.value)}
                placeholder="Optional note for employer..."
                className="md:col-span-3 bg-wt-black border border-wt-white/50 text-wt-white font-mono text-xs px-3 py-2 outline-none focus:border-wt-yellow"
              />
              <div className="md:col-span-3">
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  disabled={isSharing || !recipientEmail.trim()}
                  onClick={() => shareReport(selectedReport)}
                  className="h-full min-h-[38px]"
                >
                  <Send className="w-3.5 h-3.5 mr-1.5" />
                  {isSharing ? 'SENDING...' : 'EMAIL & SHARE'}
                </Button>
              </div>
            </div>

            {shareFeedback && (
              <div className="p-2.5 border border-wt-yellow bg-wt-yellow/10 text-wt-yellow text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{shareFeedback}</span>
              </div>
            )}
          </div>

          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(selectedReport.metrics || {}).map(([key, val]: any) => (
              <div key={key} className="p-4 border-2 border-wt-white bg-wt-black">
                <div className="text-[10px] text-wt-gray uppercase font-bold">{key}</div>
                <div className="font-mono text-2xl font-black text-wt-yellow mt-1">{val}</div>
              </div>
            ))}
          </div>

          {/* 3 Columns: Highlights / Risks / Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {/* Highlights */}
            <div className="p-5 border-2 border-wt-white bg-wt-black space-y-3">
              <div className="flex items-center gap-2 font-bold text-wt-yellow uppercase text-xs border-b border-wt-white/20 pb-2">
                <CheckCircle2 className="w-4 h-4 text-wt-yellow" />
                KEY HIGHLIGHTS
              </div>
              <ul className="space-y-2 text-xs text-wt-gray">
                {(selectedReport.highlights || []).map((h: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-wt-yellow font-bold">›</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risks */}
            <div className="p-5 border-2 border-wt-red bg-wt-black space-y-3">
              <div className="flex items-center gap-2 font-bold text-wt-red uppercase text-xs border-b border-wt-white/20 pb-2">
                <AlertTriangle className="w-4 h-4 text-wt-red" />
                IDENTIFIED RISKS
              </div>
              <ul className="space-y-2 text-xs text-wt-gray">
                {(selectedReport.risks || []).map((r: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-wt-red font-bold">⚠</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="p-5 border-2 border-wt-white bg-wt-black space-y-3">
              <div className="flex items-center gap-2 font-bold text-wt-white uppercase text-xs border-b border-wt-white/20 pb-2">
                <Lightbulb className="w-4 h-4 text-wt-yellow" />
                RECOMMENDED ACTIONS
              </div>
              <ul className="space-y-2 text-xs text-wt-gray">
                {(selectedReport.recommendations || []).map((rec: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-wt-white font-bold">✓</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Visual Graph Analysis */}
          <div className="pt-4 border-t border-wt-white/20">
            <GraphAnalysis />
          </div>
        </GlassCard>
      )}

      {/* Shared & Auto-Emailed Delivery Log */}
      {sharedLog.length > 0 && (
        <GlassCard variant="white" className="p-6 bg-wt-black/95 font-mono space-y-3">
          <div className="flex items-center justify-between border-b border-wt-white/20 pb-2">
            <div className="text-xs font-black uppercase text-wt-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-wt-yellow" />
              AUTO-EMAILED & DASHBOARD-SHARED REPORTS LOG
            </div>
            <span className="text-[10px] text-wt-yellow font-bold">{sharedLog.length} DISPATCHED</span>
          </div>
          <div className="space-y-2">
            {sharedLog.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="p-3 border border-wt-white/20 bg-wt-black flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="text-wt-white font-bold">{item.headline}</div>
                  <div className="text-[11px] text-wt-gray">
                    To: <span className="text-wt-yellow">{item.recipientEmail}</span> ({item.recipientRole}) · Note: {item.note}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 border border-wt-yellow text-wt-yellow text-[10px] font-bold">
                    {item.emailStatus} · DASHBOARD SYNCED
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Visual Graph Analysis */}
          <div className="pt-4 border-t border-wt-white/20">
            <GraphAnalysis />
          </div>
        </GlassCard>
      )}
    </div>
  );
};
