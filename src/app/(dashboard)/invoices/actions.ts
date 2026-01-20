"use server";

import { predictLatePayment } from "@/ai/flows/late-payment-prediction";
import { suggestEarlyPaymentDiscounts } from "@/ai/flows/suggest-early-payment-discounts";
import { getClientPaymentHistory } from "@/lib/data";
import { differenceInDays, parseISO } from "date-fns";

interface RunPredictionInput {
  clientId: string;
  invoiceAmount: number;
}

export async function runPrediction({ clientId, invoiceAmount }: RunPredictionInput) {
  try {
    const paymentHistory = getClientPaymentHistory(clientId);

    if (paymentHistory.length === 0) {
      return { error: "Not enough payment history for this client to make a prediction." };
    }

    const latePaymentCostEstimate = invoiceAmount * 0.05; // Assume 5% cost

    const prediction = await predictLatePayment({
      clientId,
      invoiceAmount,
      paymentHistory,
      latePaymentCostEstimate,
    });
    
    const latencyDays = paymentHistory.map(h => {
        if (!h.paymentDate) return 30; // Assume 30 days late if not paid
        return differenceInDays(parseISO(h.paymentDate), parseISO(h.dueDate));
    });
    const averagePaymentLatencyDays = latencyDays.reduce((a, b) => a + b, 0) / latencyDays.length;

    const discountSuggestion = await suggestEarlyPaymentDiscounts({
        clientId,
        invoiceAmount,
        averagePaymentLatencyDays,
        latePaymentCostEstimate
    });

    return {
      data: {
        latePaymentProbability: prediction.latePaymentProbability,
        reasoning: prediction.reasoning,
        suggestedDiscountPercentage: discountSuggestion.suggestedDiscountPercentage,
        discountReasoning: discountSuggestion.reasoning,
      }
    };
  } catch (error) {
    console.error("Prediction failed:", error);
    return { error: "An unexpected error occurred while running the prediction." };
  }
}
