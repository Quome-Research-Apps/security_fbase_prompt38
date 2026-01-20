'use server';

/**
 * @fileOverview This file defines a Genkit flow for predicting the likelihood of late invoice payments based on client payment history.
 *
 * - predictLatePayment - Predicts the likelihood of late payment for a given client based on their payment history.
 * - PredictLatePaymentInput - The input type for the predictLatePayment function, including client ID and invoice amount.
 * - PredictLatePaymentOutput - The output type for the predictLatePayment function, including the probability of late payment and a suggested discount.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictLatePaymentInputSchema = z.object({
  clientId: z.string().describe('The ID of the client.'),
  invoiceAmount: z.number().describe('The amount of the invoice.'),
  paymentHistory: z
    .array(
      z.object({
        invoiceId: z.string(),
        dueDate: z.string().datetime(),
        paymentDate: z.string().datetime().nullable(),
        invoiceAmount: z.number(),
      })
    )
    .describe('The payment history of the client.'),
  latePaymentCostEstimate: z
    .number()
    .describe(
      'The estimated cost to the business if the invoice is paid late.'
    ),
});
export type PredictLatePaymentInput = z.infer<typeof PredictLatePaymentInputSchema>;

const PredictLatePaymentOutputSchema = z.object({
  latePaymentProbability: z
    .number()
    .describe(
      'The probability (between 0 and 1) that the invoice will be paid late.'
    ),
  suggestedDiscount: z
    .number()
    .describe(
      'A suggested discount to offer the client for early payment, based on their late payment risk and the estimated cost of late payment.'
    ),
  reasoning: z
    .string()
    .describe(
      'A brief explanation of why the model thinks the payment will be late or not.'
    ),
});
export type PredictLatePaymentOutput = z.infer<typeof PredictLatePaymentOutputSchema>;

export async function predictLatePayment(
  input: PredictLatePaymentInput
): Promise<PredictLatePaymentOutput> {
  return predictLatePaymentFlow(input);
}

const predictLatePaymentPrompt = ai.definePrompt({
  name: 'predictLatePaymentPrompt',
  input: {schema: PredictLatePaymentInputSchema},
  output: {schema: PredictLatePaymentOutputSchema},
  prompt: `You are an expert financial analyst specializing in predicting invoice payment behavior.

  Given the following client payment history and the invoice amount, predict the likelihood (probability between 0 and 1) that the invoice will be paid late.
  Also, suggest a discount to offer the client for early payment, taking into account the estimated cost to the business if the invoice is paid late.
  The discount should be a percentage of the invoice amount. Be conservative in your discount suggestions.

  Client ID: {{{clientId}}}
  Invoice Amount: {{{invoiceAmount}}}
  Late Payment Cost Estimate: {{{latePaymentCostEstimate}}}

  Payment History:
  {{#each paymentHistory}}
  Invoice ID: {{{invoiceId}}}, Due Date: {{{dueDate}}}, Payment Date: {{{paymentDate}}}, Invoice Amount: {{{invoiceAmount}}}
  {{/each}}

  Consider these factors when making your prediction:
  - Client payment history (late payments, early payments, on-time payments)
  - Invoice amount (higher amounts may be more likely to be paid late)
  - Estimated cost of late payment to the business

  Return the probability of late payment, suggested discount (as a percentage), and your reasoning for the prediction.
  `,
});

const predictLatePaymentFlow = ai.defineFlow(
  {
    name: 'predictLatePaymentFlow',
    inputSchema: PredictLatePaymentInputSchema,
    outputSchema: PredictLatePaymentOutputSchema,
  },
  async input => {
    const {output} = await predictLatePaymentPrompt(input);
    return output!;
  }
);
