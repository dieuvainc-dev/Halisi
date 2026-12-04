import { postToHalisi } from './http';

export type RiskResponse = {
  loan_type?: string;
  riskLevel?: string;
  final_risk_level?: string;
  final_interest_rate?: string;
  decision_reason?: string;
  advisory?: string;
};

export function assessCredit(
  loanAmount: number,
  annualIncome: number,
  answers: Record<string, string>,
) {
  // Le service attend les identifiants q001–q010 et les valeurs API des réponses.
  return postToHalisi<RiskResponse>('/credit-risk-assessment', {
    currency: 'USD',
    loan_amount: loanAmount,
    annual_income: annualIncome,
    answers,
  });
}
