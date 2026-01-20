"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { runPrediction } from "../actions";
import type { Invoice, Client } from "@/lib/types";
import { Wand, Loader, TrendingUp, TrendingDown, Percent } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

type EnrichedInvoice = Invoice & {
  client: Client;
  total: number;
};

type PredictionResult = {
  latePaymentProbability: number;
  reasoning: string;
  suggestedDiscountPercentage: number;
  discountReasoning: string;
};

export function LatePaymentPredictor({ invoice }: { invoice: EnrichedInvoice }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const { toast } = useToast();

  const handlePredict = async () => {
    setIsLoading(true);
    setResult(null);

    const response = await runPrediction({
      clientId: invoice.clientId,
      invoiceAmount: invoice.total,
    });

    if (response.error) {
      toast({
        variant: "destructive",
        title: "Prediction Failed",
        description: response.error,
      });
    } else if (response.data) {
      setResult(response.data);
    }
    
    setIsLoading(false);
    setIsOpen(true);
  };

  const probability = result ? Math.round(result.latePaymentProbability * 100) : 0;
  const probabilityColor = probability > 60 ? "text-destructive" : probability > 30 ? "text-yellow-600" : "text-accent";

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={handlePredict}
        disabled={isLoading}
        aria-label="Predict Late Payment"
      >
        {isLoading ? (
          <Loader className="h-4 w-4 animate-spin" />
        ) : (
          <Wand className="h-4 w-4" />
        )}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="font-headline flex items-center gap-2">
              <Wand className="h-5 w-5 text-primary" />
              AI Payment Analysis
            </DialogTitle>
            <DialogDescription>
              Analysis for Invoice {invoice.invoiceNumber} to {invoice.client.name}.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
            {result && (
              <>
                <Alert>
                  <TrendingUp className="h-4 w-4" />
                  <AlertTitle>Late Payment Prediction</AlertTitle>
                  <AlertDescription className="space-y-2">
                    <div className={`text-4xl font-bold font-headline ${probabilityColor}`}>{probability}%</div>
                    <p className="text-sm">{result.reasoning}</p>
                  </AlertDescription>
                </Alert>

                <Separator />

                <Alert className="bg-accent/10 border-accent/50">
                   <Percent className="h-4 w-4" />
                   <AlertTitle>Early Payment Discount Suggestion</AlertTitle>
                   <AlertDescription className="space-y-2">
                     <div className="text-4xl font-bold font-headline text-accent">{result.suggestedDiscountPercentage.toFixed(2)}%</div>
                     <p className="text-sm">{result.discountReasoning}</p>
                   </AlertDescription>
                </Alert>
              </>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setIsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
