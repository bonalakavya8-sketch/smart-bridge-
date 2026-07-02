export interface UserProfile {
  id: string;
  name: string;
  email: string;
  monthlyIncome: number;
  necessaryExpenses: number;
  otherObligations: number;
}

export interface Loan {
  id: string;
  userId: string;
  lenderName: string;
  originalAmount: number;
  outstandingBalance: number;
  interestRate: number;
  monthlyEMI: number;
  overdueMonths: number;
  status: 'active' | 'negotiating' | 'settled' | 'paid_off';
  settlementOfferAccepted?: boolean;
  notes?: string;
  createdAt: string;
}

export interface NegotiationLog {
  id: string;
  userId: string;
  loanId: string;
  lenderName: string;
  documentType: 'email' | 'letter';
  subject: string;
  content: string;
  date: string;
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'countered';
}

export interface RecommendationAnalysis {
  debtStressLevel: 'low' | 'medium' | 'high' | 'critical';
  debtStressScore: number;
  emiToIncomeRatio: number;
  monthlySurplus: number;
  repaymentCapacity: string;
  strategyType: 'lump_sum_settlement' | 'payment_plan_restructure' | 'debt_consolidation_priority' | 'hardship_forbearance';
  recommendedSettlementAmount: number;
  savingsEstimate: number;
  justification: string;
  repaymentSteps: string[];
  likelihoodOfSuccess: number;
}

export interface RecommendationResponse {
  recommendationId: string;
  analysis: RecommendationAnalysis;
}

export interface GeneratedDocument {
  subject: string;
  salutation: string;
  body: string;
  signOff: string;
  proTips: string[];
}

export interface NegotiationResponse {
  negotiationId: string;
  document: GeneratedDocument;
}
