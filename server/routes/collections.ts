import { Router, Request, Response } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../db';

export const collectionsRouter = Router();

export type OutreachChannel = 'SMS' | 'WHATSAPP' | 'IVR' | 'AGENT_CALL' | 'FIELD_VISIT';
export type RiskTier = 'LOW' | 'MEDIUM' | 'HIGH' | 'HARDSHIP';
export type GrievanceStatus = 'NONE' | 'OPEN' | 'ESCALATED' | 'RESOLVED';

export interface RepaymentPlan {
  planId: string;
  title: string;
  revisedEmi: number;
  tenureMonths: number;
  moratoriumDays: number;
  withinLenderPolicy: boolean;
  affordabilityRatio: number;
  status: 'PROPOSED' | 'APPROVED' | 'HUMAN_REVIEW';
}

export interface BorrowerAccount {
  id: string;
  account_code: string;
  borrower_name: string;
  phone_masked: string;
  city: string;
  language: 'English' | 'Hindi' | 'Marathi';
  product: string;
  emi_amount: number;
  outstanding_principal: number;
  dpd: number;
  affordability_score: number;
  bureau_score: number;
  propensity_to_cure: number;
  risk_tier: RiskTier;
  consent_granted: boolean;
  dnd_active: boolean;
  contacts_this_week: number;
  max_weekly_contacts: number;
  hardship_flag: boolean;
  hardship_reason: string | null;
  grievance_status: GrievanceStatus;
  assigned_agent_name: string;
  assigned_agent_code: string;
  assigned_agent_verified: boolean;
  last_action: string;
  recommended_channel: OutreachChannel;
  human_review_required: boolean;
  repayment_plan: RepaymentPlan;
}

let borrowerAccounts: BorrowerAccount[] = [
  {
    id: 'br-001',
    account_code: 'SH-LN-1042',
    borrower_name: 'Ramesh Kulkarni',
    phone_masked: '+91 ••••• •4821',
    city: 'Pune, MH',
    language: 'Marathi',
    product: 'MSME Working Capital',
    emi_amount: 14500,
    outstanding_principal: 185000,
    dpd: 14,
    affordability_score: 78,
    bureau_score: 712,
    propensity_to_cure: 86,
    risk_tier: 'LOW',
    consent_granted: true,
    dnd_active: false,
    contacts_this_week: 1,
    max_weekly_contacts: 3,
    hardship_flag: false,
    hardship_reason: null,
    grievance_status: 'NONE',
    assigned_agent_name: 'Satyam Prajapati',
    assigned_agent_code: 'EMP-OWNER',
    assigned_agent_verified: true,
    last_action: 'Multilingual SMS Reminder (Marathi) · 3d ago',
    recommended_channel: 'SMS',
    human_review_required: false,
    repayment_plan: {
      planId: 'PLN-1042-A',
      title: 'Standard 14-Day Cure Grace',
      revisedEmi: 14500,
      tenureMonths: 12,
      moratoriumDays: 0,
      withinLenderPolicy: true,
      affordabilityRatio: 24,
      status: 'PROPOSED',
    },
  },
  {
    id: 'br-002',
    account_code: 'SH-LN-1089',
    borrower_name: 'Priya Deshmukh',
    phone_masked: '+91 ••••• •9104',
    city: 'Mumbai, MH',
    language: 'Hindi',
    product: 'Personal Loan',
    emi_amount: 9800,
    outstanding_principal: 92000,
    dpd: 38,
    affordability_score: 41,
    bureau_score: 645,
    propensity_to_cure: 62,
    risk_tier: 'HARDSHIP',
    consent_granted: true,
    dnd_active: false,
    contacts_this_week: 2,
    max_weekly_contacts: 3,
    hardship_flag: true,
    hardship_reason: 'Medical hospitalization documented · Temporary income disruption',
    grievance_status: 'NONE',
    assigned_agent_name: 'Ananya Sharma',
    assigned_agent_code: 'EMP002',
    assigned_agent_verified: true,
    last_action: 'Hardship Flagged · Automated Outreach Paused',
    recommended_channel: 'AGENT_CALL',
    human_review_required: true,
    repayment_plan: {
      planId: 'PLN-1089-H',
      title: '30-Day Medical Hardship Step-Down (45% EMI)',
      revisedEmi: 5400,
      tenureMonths: 18,
      moratoriumDays: 30,
      withinLenderPolicy: true,
      affordabilityRatio: 19,
      status: 'HUMAN_REVIEW',
    },
  },
  {
    id: 'br-003',
    account_code: 'SH-LN-1114',
    borrower_name: 'Vikram Singhania',
    phone_masked: '+91 ••••• •7732',
    city: 'Jaipur, RJ',
    language: 'Hindi',
    product: 'Consumer Durable EMI',
    emi_amount: 4200,
    outstanding_principal: 29400,
    dpd: 26,
    affordability_score: 65,
    bureau_score: 688,
    propensity_to_cure: 74,
    risk_tier: 'MEDIUM',
    consent_granted: true,
    dnd_active: false,
    contacts_this_week: 3,
    max_weekly_contacts: 3,
    hardship_flag: false,
    hardship_reason: null,
    grievance_status: 'NONE',
    assigned_agent_name: 'Rohan Mehta',
    assigned_agent_code: 'EMP003',
    assigned_agent_verified: true,
    last_action: 'Weekly Contact Limit Reached (3/3) · Cooldown Active',
    recommended_channel: 'WHATSAPP',
    human_review_required: false,
    repayment_plan: {
      planId: 'PLN-1114-B',
      title: 'Split-Pay Biweekly Cure Plan',
      revisedEmi: 2100,
      tenureMonths: 14,
      moratoriumDays: 7,
      withinLenderPolicy: true,
      affordabilityRatio: 21,
      status: 'PROPOSED',
    },
  },
  {
    id: 'br-004',
    account_code: 'SH-LN-1178',
    borrower_name: 'Suresh Nair',
    phone_masked: '+91 ••••• •3390',
    city: 'Kochi, KL',
    language: 'English',
    product: 'Credit Card Overdue',
    emi_amount: 18200,
    outstanding_principal: 142000,
    dpd: 62,
    affordability_score: 52,
    bureau_score: 610,
    propensity_to_cure: 49,
    risk_tier: 'HIGH',
    consent_granted: false,
    dnd_active: true,
    contacts_this_week: 1,
    max_weekly_contacts: 3,
    hardship_flag: false,
    hardship_reason: null,
    grievance_status: 'ESCALATED',
    assigned_agent_name: 'Satyam Prajapati',
    assigned_agent_code: 'EMP-OWNER',
    assigned_agent_verified: true,
    last_action: 'Grievance Escalated (Billing Dispute) · Calls Frozen',
    recommended_channel: 'AGENT_CALL',
    human_review_required: true,
    repayment_plan: {
      planId: 'PLN-1178-G',
      title: 'Dispute Hold · Principal Restructuring Pending',
      revisedEmi: 11500,
      tenureMonths: 15,
      moratoriumDays: 15,
      withinLenderPolicy: true,
      affordabilityRatio: 28,
      status: 'HUMAN_REVIEW',
    },
  },
  {
    id: 'br-005',
    account_code: 'SH-LN-1205',
    borrower_name: 'Meena Kumari',
    phone_masked: '+91 ••••• •6619',
    city: 'Patna, BR',
    language: 'Hindi',
    product: 'Microfinance JLG',
    emi_amount: 2650,
    outstanding_principal: 21200,
    dpd: 9,
    affordability_score: 84,
    bureau_score: 735,
    propensity_to_cure: 91,
    risk_tier: 'LOW',
    consent_granted: true,
    dnd_active: false,
    contacts_this_week: 0,
    max_weekly_contacts: 3,
    hardship_flag: false,
    hardship_reason: null,
    grievance_status: 'NONE',
    assigned_agent_name: 'Ananya Sharma',
    assigned_agent_code: 'EMP002',
    assigned_agent_verified: true,
    last_action: 'Auto-Scheduled Hindi Payment Link Ready',
    recommended_channel: 'SMS',
    human_review_required: false,
    repayment_plan: {
      planId: 'PLN-1205-A',
      title: 'On-Time UPI AutoPay Reminder',
      revisedEmi: 2650,
      tenureMonths: 8,
      moratoriumDays: 0,
      withinLenderPolicy: true,
      affordabilityRatio: 16,
      status: 'PROPOSED',
    },
  },
];

function evaluateGuardrails(account: BorrowerAccount) {
  const checks = [
    {
      rule: 'CONSENT_AND_DND',
      label: 'Borrower Consent & DND Check',
      passed: account.consent_granted && !account.dnd_active,
      detail: account.dnd_active
        ? 'DND active / explicit consent withdrawn'
        : account.consent_granted
        ? 'Explicit digital & voice consent verified'
        : 'Missing channel consent',
    },
    {
      rule: 'CONTACT_FREQUENCY_CAP',
      label: 'Weekly Contact Limit Guardrail',
      passed: account.contacts_this_week < account.max_weekly_contacts,
      detail: `${account.contacts_this_week}/${account.max_weekly_contacts} touches used this week`,
    },
    {
      rule: 'HARDSHIP_PROTECTION',
      label: 'Hardship & Vulnerability Flag',
      passed: !account.hardship_flag,
      detail: account.hardship_flag
        ? `Hardship active: ${account.hardship_reason || 'Mandatory human review required'}`
        : 'No hardship flags on account',
    },
    {
      rule: 'GRIEVANCE_FREEZE',
      label: 'Grievance Escalation Freeze',
      passed: account.grievance_status !== 'OPEN' && account.grievance_status !== 'ESCALATED',
      detail:
        account.grievance_status === 'NONE' || account.grievance_status === 'RESOLVED'
          ? 'Zero open grievances'
          : `Grievance status: ${account.grievance_status} — automated outreach frozen`,
    },
    {
      rule: 'NAMED_AGENT_IDENTITY',
      label: 'Biometric Named Agent Verification',
      passed: account.assigned_agent_verified,
      detail: `${account.assigned_agent_name} (${account.assigned_agent_code}) biometrically verified`,
    },
  ];

  const failed = checks.filter((c) => !c.passed);
  return {
    allowed: failed.length === 0,
    failedRules: failed.map((f) => f.rule),
    checks,
  };
}

// 1. Get Collections Portfolio & Guardrail Summary
collectionsRouter.get('/', requireAuth, (req: Request, res: Response) => {
  const totalOverduePrincipal = borrowerAccounts.reduce((s, b) => s + b.outstanding_principal, 0);
  const hardshipCount = borrowerAccounts.filter((b) => b.hardship_flag || b.human_review_required).length;
  const blockedCount = borrowerAccounts.filter((b) => !evaluateGuardrails(b).allowed).length;
  const avgCurePropensity = Math.round(
    borrowerAccounts.reduce((s, b) => s + b.propensity_to_cure, 0) / borrowerAccounts.length
  );

  res.json({
    success: true,
    summary: {
      totalAccounts: borrowerAccounts.length,
      totalOverduePrincipal,
      hardshipCount,
      blockedCount,
      avgCurePropensity,
      costPerRupeeRecovered: '₹0.04',
      pilotDurationDays: 90,
    },
    accounts: borrowerAccounts.map((acc) => ({
      ...acc,
      guardrails: evaluateGuardrails(acc),
    })),
  });
});

// 2. Run Next-Best-Action Orchestration with Pre-Action Conduct Guardrails
collectionsRouter.post(
  '/:id/orchestrate',
  requireAuth,
  requireRole('ADMIN', 'FINANCE', 'MANAGER'),
  async (req: Request, res: Response) => {
    const account = borrowerAccounts.find((b) => b.id === req.params.id);
    if (!account) {
      return res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Borrower account not found.' } });
    }

    const evaluation = evaluateGuardrails(account);

    if (!evaluation.allowed) {
      account.human_review_required = true;
      account.last_action = `BLOCKED by Guardrail (${evaluation.failedRules.join(', ')}) · Routed to Human Review`;

      await logAudit({
        company_id: req.user!.companyId,
        actor_user_id: req.user!.userId,
        actor_role: req.user!.role,
        action: 'COLLECTION_ACTION_BLOCKED',
        entity: 'borrower_account',
        entity_id: account.id,
        metadata: {
          accountCode: account.account_code,
          failedRules: evaluation.failedRules,
          routedTo: 'HUMAN_REVIEW',
        },
        ip: req.ip,
      });

      return res.json({
        success: true,
        orchestration: {
          executed: false,
          blocked: true,
          channel: account.recommended_channel,
          message: `Pre-action conduct guardrail blocked automated outreach. Account routed to mandatory human review.`,
          guardrails: evaluation,
        },
        account: { ...account, guardrails: evaluation },
      });
    }

    // Least-invasive Next-Best-Action selection
    const channel: OutreachChannel =
      account.dpd <= 15 ? 'SMS' : account.dpd <= 30 ? 'WHATSAPP' : account.dpd <= 45 ? 'IVR' : 'AGENT_CALL';

    account.recommended_channel = channel;
    account.contacts_this_week += 1;
    account.last_action = `Dispatched ${channel} (${account.language}) by ${account.assigned_agent_name}`;

    await logAudit({
      company_id: req.user!.companyId,
      actor_user_id: req.user!.userId,
      actor_role: req.user!.role,
      action: 'COLLECTION_NEXT_BEST_ACTION',
      entity: 'borrower_account',
      entity_id: account.id,
      metadata: {
        accountCode: account.account_code,
        channel,
        language: account.language,
        propensityToCure: account.propensity_to_cure,
      },
      ip: req.ip,
    });

    const updatedEval = evaluateGuardrails(account);
    res.json({
      success: true,
      orchestration: {
        executed: true,
        blocked: false,
        channel,
        message: `Least-invasive action (${channel} in ${account.language}) dispatched with verified agent identity ${account.assigned_agent_code}.`,
        guardrails: updatedEval,
      },
      account: { ...account, guardrails: updatedEval },
    });
  }
);

// 3. Approve Affordability-Aware Repayment Plan
collectionsRouter.post(
  '/:id/repayment-plan',
  requireAuth,
  requireRole('ADMIN', 'FINANCE', 'MANAGER'),
  async (req: Request, res: Response) => {
    const account = borrowerAccounts.find((b) => b.id === req.params.id);
    if (!account) {
      return res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Borrower account not found.' } });
    }

    account.repayment_plan.status = 'APPROVED';
    account.human_review_required = false;
    account.last_action = `Repayment Plan ${account.repayment_plan.planId} Approved (₹${account.repayment_plan.revisedEmi.toLocaleString('en-IN')}/mo)`;

    await logAudit({
      company_id: req.user!.companyId,
      actor_user_id: req.user!.userId,
      actor_role: req.user!.role,
      action: 'REPAYMENT_PLAN_APPROVED',
      entity: 'borrower_account',
      entity_id: account.id,
      metadata: {
        accountCode: account.account_code,
        planId: account.repayment_plan.planId,
        revisedEmi: account.repayment_plan.revisedEmi,
        moratoriumDays: account.repayment_plan.moratoriumDays,
      },
      ip: req.ip,
    });

    res.json({
      success: true,
      account: { ...account, guardrails: evaluateGuardrails(account) },
    });
  }
);

// 4. Escalate Hardship or Grievance (Forces Human Review)
collectionsRouter.post(
  '/:id/hardship',
  requireAuth,
  async (req: Request, res: Response) => {
    const account = borrowerAccounts.find((b) => b.id === req.params.id);
    if (!account) {
      return res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Borrower account not found.' } });
    }

    const { reason, escalateGrievance } = req.body;
    account.hardship_flag = true;
    account.hardship_reason = reason || 'Borrower-reported financial hardship';
    account.risk_tier = 'HARDSHIP';
    account.human_review_required = true;
    if (escalateGrievance) {
      account.grievance_status = 'ESCALATED';
    }
    account.repayment_plan.status = 'HUMAN_REVIEW';
    account.last_action = `Hardship/Grievance Escalated · Automated Actions Frozen`;

    await logAudit({
      company_id: req.user!.companyId,
      actor_user_id: req.user!.userId,
      actor_role: req.user!.role,
      action: 'HARDSHIP_ESCALATED',
      entity: 'borrower_account',
      entity_id: account.id,
      metadata: {
        accountCode: account.account_code,
        reason: account.hardship_reason,
        grievanceStatus: account.grievance_status,
      },
      ip: req.ip,
    });

    res.json({
      success: true,
      account: { ...account, guardrails: evaluateGuardrails(account) },
    });
  }
);
