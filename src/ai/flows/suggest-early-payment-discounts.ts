'use server';
/**
 * @fileOverview This file contains a Genkit flow that suggests early payment discounts based on client payment history
 * and the user's late-payment cost estimates.
 *
 * - suggestEarlyPaymentDiscounts - A function that suggests early payment discounts.
 * - SuggestEarlyPaymentDiscountsInput - The input type for the suggestEarlyPaymentDiscounts function.
 * - SuggestEarlyPaymentDiscountsOutput - The return type for the suggestEarlyPaymentDiscounts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestEarlyPaymentDiscountsInputSchema = z.object({
  clientId: z.string().describe('The ID of the client.'),
  invoiceAmount: z.number().describe('The total amount of the invoice.'),
  averagePaymentLatencyDays: z
    .number()
    .describe(
      'The average number of days this client pays past the due date.  A negative value indicates the client pays early on average.'
    ),
  latePaymentCostEstimate: z
    .number()
    .describe(
      'The estimated cost to the user (in currency) of a late payment for this invoice.'
    ),
});
export type SuggestEarlyPaymentDiscountsInput = z.infer<
  typeof SuggestEarlyPaymentDiscountsInputSchema
>;

const SuggestEarlyPaymentDiscountsOutputSchema = z.object({
  suggestedDiscountPercentage: z
    .number()
    .describe(
      'The suggested discount percentage to offer for early payment, to incentivize timely payment and minimize financial losses. Should be between 0 and 100.'
    ),
  reasoning: z
    .string()
    .describe(
      'Explanation of why this discount percentage was suggested, including factors like client payment history and late payment cost estimates.'
    ),
});
export type SuggestEarlyPaymentDiscountsOutput = z.infer<
  typeof SuggestEarlyPaymentDiscountsOutputSchema
>;

export async function suggestEarlyPaymentDiscounts(
  input: SuggestEarlyPaymentDiscountsInput
): Promise<SuggestEarlyPaymentDiscountsOutput> {
  return suggestEarlyPaymentDiscountsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestEarlyPaymentDiscountsPrompt',
  input: {schema: SuggestEarlyPaymentDiscountsInputSchema},
  output: {schema: SuggestEarlyPaymentDiscountsOutputSchema},
  prompt: `You are a financial advisor specializing in optimizing invoice payments for freelancers and small businesses.

  Based on the client's payment history, the invoice amount, and the estimated cost of late payments, suggest an appropriate discount percentage to offer for early payment.

  Consider these factors:
  - A client with a history of late payments should be offered a higher discount to incentivize timely payment.
  - The higher the late payment cost estimate, the more aggressive the discount should be.
  - Avoid suggesting discounts that are so high that they significantly reduce profitability.

  Here's the information you have:
  - Client ID: {{{clientId}}}
  - Invoice Amount: {{{invoiceAmount}}}
  - Average Payment Latency (days): {{{averagePaymentLatencyDays}}}
  - Late Payment Cost Estimate: {{{latePaymentCostEstimate}}}

  Suggest a discount percentage and explain your reasoning.
  The suggestedDiscountPercentage should be a number between 0 and 100.
  The reasoning should be a string explaining the suggestion.
  `,
});

const suggestEarlyPaymentDiscountsFlow = ai.defineFlow(
  {
    name: 'suggestEarlyPaymentDiscountsFlow',
    inputSchema: SuggestEarlyPaymentDiscountsInputSchema,
    outputSchema: SuggestEarlyPaymentDiscountsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
