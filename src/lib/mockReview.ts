import type {
  InvoiceStatus,
  InvoiceInput,
  InvoiceRecommendation,
  InvoiceReview,
  RiskLevel,
} from "@/lib/types";

const vagueTerms = ["work", "services", "consulting", "misc", "stuff", "help"];

export function isValidWalletAddress(wallet: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(wallet.trim());
}

export function generateInvoiceReview(input: InvoiceInput): {
  riskLevel: RiskLevel;
  recommendation: InvoiceRecommendation;
  review: InvoiceReview;
} {
  const missingInformation: string[] = [];
  const walletRiskNotes: string[] = [];
  const approvalRisks: string[] = [];
  const completenessCheck: string[] = [];

  if (!input.vendorName.trim()) missingInformation.push("Vendor name is missing.");
  if (!input.serviceDescription.trim()) {
    missingInformation.push("Service description is missing.");
  }
  if (!input.dueDate) missingInformation.push("Due date is missing.");
  if (!input.network.trim()) missingInformation.push("USDC network is missing.");
  if (!Number.isFinite(input.amountUSDC) || input.amountUSDC <= 0) {
    missingInformation.push("Requested USDC amount must be greater than zero.");
  }

  if (!input.recipientWallet.trim()) {
    walletRiskNotes.push("Recipient wallet is missing.");
    approvalRisks.push("No wallet is available for settlement.");
  } else if (!isValidWalletAddress(input.recipientWallet)) {
    walletRiskNotes.push("Recipient wallet does not match an EVM address format.");
    approvalRisks.push("Wallet format should be corrected before payment approval.");
  } else {
    walletRiskNotes.push("Recipient wallet matches a standard EVM address format.");
  }

  const description = input.serviceDescription.trim().toLowerCase();
  const descriptionWords = description.split(/\s+/).filter(Boolean);
  const isVague =
    descriptionWords.length < 4 ||
    vagueTerms.some((term) => description === term || description.includes(` ${term} `));

  if (isVague) {
    missingInformation.push("Service description is too vague for confident approval.");
    approvalRisks.push("Scope is not specific enough to verify the invoice.");
  } else {
    completenessCheck.push("Service description is specific enough for review.");
  }

  if (input.amountUSDC >= 250 && !input.supportingLink?.trim()) {
    approvalRisks.push("Higher-value invoice has no supporting link.");
  }

  if (input.supportingLink?.trim()) {
    completenessCheck.push("Supporting link is included for reviewer verification.");
  }

  if (input.network.trim()) {
    completenessCheck.push(`${input.network} selected for USDC settlement.`);
  }

  if (input.invoiceNote.trim()) {
    completenessCheck.push("Invoice note is present.");
  }

  const hasWalletBlocker =
    !input.recipientWallet.trim() || !isValidWalletAddress(input.recipientWallet);
  const hasHighAmountRisk = input.amountUSDC >= 300 && !input.supportingLink?.trim();
  const hasMissingCriticalInfo = missingInformation.length > 0;

  let riskLevel: RiskLevel = "LOW";
  let recommendation: InvoiceRecommendation = "APPROVE";

  if (hasWalletBlocker) {
    riskLevel = "HIGH";
    recommendation = input.recipientWallet.trim() ? "REQUEST_INFO" : "REJECT";
  } else if (hasHighAmountRisk || hasMissingCriticalInfo) {
    riskLevel = hasHighAmountRisk ? "HIGH" : "MEDIUM";
    recommendation = "REQUEST_INFO";
  } else if (input.amountUSDC >= 150 && !input.supportingLink?.trim()) {
    riskLevel = "MEDIUM";
    recommendation = "REQUEST_INFO";
    approvalRisks.push("Moderate-value invoice should include a reference or proof of work.");
  }

  const review: InvoiceReview = {
    source: "MOCK_RULES",
    summary: `${input.vendorName || "This vendor"} requested ${input.amountUSDC || 0} USDC for ${input.serviceDescription || "an unspecified service"}. The demo reviewer checked completeness, wallet format, and payment readiness before Arc settlement.`,
    completenessCheck:
      completenessCheck.length > 0
        ? completenessCheck
        : ["Required invoice evidence is not complete yet."],
    walletRiskNotes,
    missingInformation,
    approvalRisks:
      approvalRisks.length > 0
        ? approvalRisks
        : ["No major payment approval risks were detected in mock review."],
    recommendationReason: buildRecommendationReason(recommendation, riskLevel),
    confidenceScore: recommendation === "APPROVE" ? 91 : riskLevel === "HIGH" ? 63 : 76,
  };

  return { riskLevel, recommendation, review };
}

export function getAiDecisionStatus(
  recommendation: InvoiceRecommendation,
): InvoiceStatus {
  if (recommendation === "APPROVE") {
    return "APPROVED";
  }

  if (recommendation === "REJECT") {
    return "REJECTED";
  }

  return "NEEDS_INFO";
}

function buildRecommendationReason(
  recommendation: InvoiceRecommendation,
  riskLevel: RiskLevel,
) {
  if (recommendation === "APPROVE") {
    return "Invoice is complete enough for mock approval and the recipient wallet format is valid.";
  }

  if (recommendation === "REJECT") {
    return "Payment should not proceed until a valid recipient wallet is provided.";
  }

  return `Request more information before payment because the review produced a ${riskLevel.toLowerCase()} risk assessment.`;
}
