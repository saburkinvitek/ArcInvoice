import "server-only";

import {
  generateInvoiceReview,
  isValidWalletAddress,
} from "@/lib/mockReview";
import type {
  InvoiceInput,
  InvoiceRecommendation,
  InvoiceReview,
  InvoiceReviewScores,
  RiskLevel,
} from "@/lib/types";

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
const DEFAULT_OPENAI_MODEL = "gpt-5.5";

type ReviewResult = {
  riskLevel: RiskLevel;
  recommendation: InvoiceRecommendation;
  review: InvoiceReview;
};

type OpenAiResponsePayload = {
  output_text?: unknown;
  output?: Array<{
    content?: Array<{
      type?: string;
      text?: unknown;
    }>;
  }>;
  error?: {
    message?: string;
  };
};

type RawOpenAiReview = {
  riskLevel?: unknown;
  recommendation?: unknown;
  summary?: unknown;
  completenessCheck?: unknown;
  walletRiskNotes?: unknown;
  missingInformation?: unknown;
  approvalRisks?: unknown;
  blockers?: unknown;
  warnings?: unknown;
  nextActions?: unknown;
  scores?: unknown;
  settlementInstruction?: unknown;
  recommendationReason?: unknown;
  confidenceScore?: unknown;
};

export async function generateInvoiceReviewWithFallback(
  input: InvoiceInput,
): Promise<ReviewResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    return generateInvoiceReview(input);
  }

  try {
    return await generateOpenAiInvoiceReview(input, apiKey);
  } catch (error) {
    console.warn(
      "[ArcInvoice] OpenAI review failed; falling back to rules.",
      error instanceof Error ? error.message : error,
    );
    return generateInvoiceReview(input);
  }
}

async function generateOpenAiInvoiceReview(
  input: InvoiceInput,
  apiKey: string,
): Promise<ReviewResult> {
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      instructions:
        "You are ArcInvoice, a stablecoin accounts-payable reviewer for USDC invoice settlement. Review the invoice for completeness, recipient wallet format, vendor identity, payment context, documentation, missing information, and settlement readiness. Do not approve invoices with invalid or missing wallet addresses, non-positive amounts, vague service descriptions, or missing critical payment context. Distinguish blockers from non-blocking warnings. Return concise, professional English suitable for a finance dashboard.",
      input: JSON.stringify({
        vendorName: input.vendorName,
        vendorEmail: input.vendorEmail || null,
        serviceDescription: input.serviceDescription,
        amountUSDC: input.amountUSDC,
        recipientWallet: input.recipientWallet,
        network: input.network,
        invoiceNote: input.invoiceNote,
        dueDate: input.dueDate,
        supportingLink: input.supportingLink || null,
      }),
      max_output_tokens: 900,
      store: false,
      text: {
        format: {
          type: "json_schema",
          name: "arcinvoice_review",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: [
              "riskLevel",
              "recommendation",
              "summary",
              "completenessCheck",
              "walletRiskNotes",
              "missingInformation",
              "approvalRisks",
              "blockers",
              "warnings",
              "nextActions",
              "scores",
              "settlementInstruction",
              "recommendationReason",
              "confidenceScore",
            ],
            properties: {
              riskLevel: {
                type: "string",
                enum: ["LOW", "MEDIUM", "HIGH"],
              },
              recommendation: {
                type: "string",
                enum: ["APPROVE", "REQUEST_INFO", "REJECT"],
              },
              summary: {
                type: "string",
              },
              completenessCheck: {
                type: "array",
                items: { type: "string" },
              },
              walletRiskNotes: {
                type: "array",
                items: { type: "string" },
              },
              missingInformation: {
                type: "array",
                items: { type: "string" },
              },
              approvalRisks: {
                type: "array",
                items: { type: "string" },
              },
              blockers: {
                type: "array",
                description:
                  "Issues that must be resolved before settlement. Empty array when the invoice can proceed.",
                items: { type: "string" },
              },
              warnings: {
                type: "array",
                description:
                  "Non-blocking risks or operational cautions that should remain visible to the payer.",
                items: { type: "string" },
              },
              nextActions: {
                type: "array",
                description:
                  "Concrete next steps for the submitter, reviewer, or payer wallet operator.",
                items: { type: "string" },
              },
              scores: {
                type: "object",
                additionalProperties: false,
                required: [
                  "completeness",
                  "wallet",
                  "vendor",
                  "settlement",
                  "documentation",
                ],
                properties: {
                  completeness: {
                    type: "number",
                    description: "Invoice completeness score from 0 to 100.",
                    minimum: 0,
                    maximum: 100,
                  },
                  wallet: {
                    type: "number",
                    description: "Recipient wallet readiness score from 0 to 100.",
                    minimum: 0,
                    maximum: 100,
                  },
                  vendor: {
                    type: "number",
                    description: "Vendor identity and trust context score from 0 to 100.",
                    minimum: 0,
                    maximum: 100,
                  },
                  settlement: {
                    type: "number",
                    description: "USDC settlement readiness score from 0 to 100.",
                    minimum: 0,
                    maximum: 100,
                  },
                  documentation: {
                    type: "number",
                    description: "Proof of work and invoice evidence score from 0 to 100.",
                    minimum: 0,
                    maximum: 100,
                  },
                },
              },
              settlementInstruction: {
                type: "string",
                description:
                  "One concise instruction that tells the payer whether to settle, request information, or stop.",
              },
              recommendationReason: {
                type: "string",
              },
              confidenceScore: {
                type: "number",
                description:
                  "Integer confidence percentage from 0 to 100. Use 90-100 for clear approvals, 60-85 for requests for more information, and below 60 for high uncertainty or rejection.",
                minimum: 0,
                maximum: 100,
              },
            },
          },
        },
      },
    }),
  });

  const payload = (await response.json()) as OpenAiResponsePayload;

  if (!response.ok) {
    throw new Error(payload.error?.message ?? `OpenAI HTTP ${response.status}`);
  }

  const outputText = extractOutputText(payload);

  if (!outputText) {
    throw new Error("OpenAI response did not include output text.");
  }

  const parsed = JSON.parse(outputText) as RawOpenAiReview;
  return normalizeOpenAiReview(parsed, input, model);
}

function extractOutputText(payload: OpenAiResponsePayload) {
  if (typeof payload.output_text === "string") {
    return payload.output_text;
  }

  for (const item of payload.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") {
        return content.text;
      }
    }
  }

  return undefined;
}

function normalizeOpenAiReview(
  raw: RawOpenAiReview,
  input: InvoiceInput,
  model: string,
): ReviewResult {
  let riskLevel = isRiskLevel(raw.riskLevel) ? raw.riskLevel : undefined;
  let recommendation = isRecommendation(raw.recommendation)
    ? raw.recommendation
    : undefined;

  if (!riskLevel || !recommendation || typeof raw.summary !== "string") {
    throw new Error("OpenAI review did not match the expected schema.");
  }

  const walletHasBlocker =
    !input.recipientWallet.trim() || !isValidWalletAddress(input.recipientWallet);

  const walletRiskNotes = toStringArray(raw.walletRiskNotes);
  const missingInformation = toStringArray(raw.missingInformation);
  const approvalRisks = toStringArray(raw.approvalRisks);
  const blockers = toStringArray(raw.blockers);
  const warnings = toStringArray(raw.warnings);
  const nextActions = toStringArray(raw.nextActions);

  if (walletHasBlocker) {
    riskLevel = "HIGH";
    if (recommendation === "APPROVE") {
      recommendation = input.recipientWallet.trim() ? "REQUEST_INFO" : "REJECT";
    }
    walletRiskNotes.push(
      input.recipientWallet.trim()
        ? "Recipient wallet does not match an EVM address format."
        : "Recipient wallet is missing.",
    );
    blockers.push(
      input.recipientWallet.trim()
        ? "Correct the recipient wallet before settlement."
        : "Add a recipient wallet before settlement.",
    );
  }

  const review: InvoiceReview = {
    source: "OPENAI",
    model,
    reviewedAt: new Date().toISOString(),
    summary: raw.summary,
    completenessCheck: withFallback(
      toStringArray(raw.completenessCheck),
      "Invoice completeness was reviewed by OpenAI.",
    ),
    walletRiskNotes: withFallback(
      walletRiskNotes,
      "Recipient wallet format was checked.",
    ),
    missingInformation,
    approvalRisks: withFallback(approvalRisks, "No major approval risks were found."),
    blockers: recommendation === "APPROVE" ? blockers : withFallback(blockers, "Resolve the requested information before settlement."),
    warnings: withFallback(warnings, "Verify vendor wallet ownership before signing."),
    nextActions: withFallback(
      nextActions,
      recommendation === "APPROVE"
        ? "Confirm wallet ownership, then settle on the selected USDC network."
        : "Collect the missing context and rerun the invoice review.",
    ),
    scores: normalizeScores(raw.scores, recommendation, walletHasBlocker),
    settlementInstruction:
      typeof raw.settlementInstruction === "string"
        ? raw.settlementInstruction
        : buildDefaultSettlementInstruction(recommendation, input.network),
    recommendationReason:
      typeof raw.recommendationReason === "string"
        ? raw.recommendationReason
        : "OpenAI generated this payment readiness recommendation.",
    confidenceScore: normalizeConfidence(raw.confidenceScore),
  };

  return { riskLevel, recommendation, review };
}

function toStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function withFallback(items: string[], fallback: string) {
  return items.length > 0 ? items : [fallback];
}

function normalizeConfidence(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 72;
  }

  if (value > 0 && value <= 1) {
    return Math.round(value * 100);
  }

  return Math.max(0, Math.min(100, Math.round(value)));
}

function normalizeScores(
  value: unknown,
  recommendation: InvoiceRecommendation,
  walletHasBlocker: boolean,
): InvoiceReviewScores {
  const record = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const defaultScore = recommendation === "APPROVE" ? 90 : recommendation === "REJECT" ? 35 : 68;

  return {
    completeness: normalizeScore(record.completeness, defaultScore),
    wallet: walletHasBlocker ? 20 : normalizeScore(record.wallet, defaultScore),
    vendor: normalizeScore(record.vendor, recommendation === "APPROVE" ? 82 : 62),
    settlement: normalizeScore(record.settlement, defaultScore),
    documentation: normalizeScore(record.documentation, recommendation === "APPROVE" ? 84 : 58),
  };
}

function normalizeScore(value: unknown, fallback: number) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  if (value > 0 && value <= 1) {
    return Math.round(value * 100);
  }

  return Math.max(0, Math.min(100, Math.round(value)));
}

function buildDefaultSettlementInstruction(
  recommendation: InvoiceRecommendation,
  network: string,
) {
  if (recommendation === "APPROVE") {
    return `Ready for ${network || "selected network"} USDC settlement after payer wallet confirmation.`;
  }

  if (recommendation === "REJECT") {
    return "Do not settle this invoice until the blocker is corrected and the review is rerun.";
  }

  return "Request the missing information before preparing a USDC transaction.";
}

function isRiskLevel(value: unknown): value is RiskLevel {
  return value === "LOW" || value === "MEDIUM" || value === "HIGH";
}

function isRecommendation(value: unknown): value is InvoiceRecommendation {
  return (
    value === "APPROVE" ||
    value === "REQUEST_INFO" ||
    value === "REJECT"
  );
}
