export type Enrollment = { identifier: string; signature: string };

export type RiskResult = {
  final_risk_level?: string;
  riskLevel?: string;
  final_interest_rate?: string;
  decision_reason?: string;
  advisory?: string;
};
