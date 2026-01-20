import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table";
  import { Badge } from "@/components/ui/badge";
  import { getInvoiceById, invoices as allInvoices } from "@/lib/data";
  import { LatePaymentPredictor } from "./late-payment-predictor";

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  };
  
  export function InvoiceList() {
    const invoices = allInvoices.map(getInvoiceById);
  
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice #</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Issue Date</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => invoice && (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
              <TableCell>{invoice.client?.name}</TableCell>
              <TableCell>
                <Badge variant={
                    invoice.status === 'Paid' ? 'default' :
                    invoice.status === 'Overdue' ? 'destructive' : 'secondary'
                } className={
                    invoice.status === 'Paid' ? 'bg-accent text-accent-foreground' : ''
                }>{invoice.status}</Badge>
              </TableCell>
              <TableCell>{invoice.issueDate}</TableCell>
              <TableCell>{invoice.dueDate}</TableCell>
              <TableCell className="text-right">
                {formatCurrency(invoice.total, invoice.currency)}
              </TableCell>
              <TableCell className="text-right">
                {formatCurrency(invoice.balance, invoice.currency)}
              </TableCell>
              <TableCell className="text-center">
                <LatePaymentPredictor invoice={invoice} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }
  