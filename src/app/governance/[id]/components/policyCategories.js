export const POLICY_CATEGORIES = [
  { value: "BOARD_SUSTAINABILITY_GOVERNANCE_POLICY", label: "Board Sustainability Governance Policy" },
  { value: "SUSTAINABILITY_BOARD_COMMITTEE_TERMS_OF_REFERENCE", label: "Sustainability Board Committee Terms of Reference" },
  { value: "BOARD_SKILLS_AND_COMPETENCY_POLICY", label: "Board Skills and Competency Policy" },
  { value: "SUSTAINABILITY_MANAGEMENT_RESPONSIBILITY_POLICY", label: "Sustainability Management Responsibility Policy" },
  { value: "SUSTAINABILITY_RISK_MANAGEMENT_POLICY", label: "Sustainability Risk Management Policy" },
  { value: "SUSTAINABILITY_REPORTING_AND_INFORMATION_POLICY", label: "Sustainability Reporting and Information Policy" },
  { value: "SUSTAINABILITY_INTERNAL_CONTROL_POLICY", label: "Sustainability Internal Control Policy" },
  { value: "SUSTAINABILITY_STRATEGY_AND_INVESTMENT_APPROVAL_POLICY", label: "Sustainability Strategy and Investment Approval Policy" },
  { value: "SUSTAINABILITY_PERFORMANCE_AND_REMUNERATION_POLICY", label: "Sustainability Performance and Remuneration Policy" },
  { value: "SUSTAINABILITY_DATA_GOVERNANCE_POLICY", label: "Sustainability Data Governance Policy" },
]

export const CATEGORY_LABELS = Object.fromEntries(
  POLICY_CATEGORIES.map((c) => [c.value, c.label])
)