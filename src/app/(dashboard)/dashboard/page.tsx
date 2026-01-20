import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getInvoiceById, invoices as allInvoices, clients } from "@/lib/data";
import { DollarSign, Users, FileText, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

export default function DashboardPage() {
    const totalRevenue = allInvoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => {
        const invoiceData = getInvoiceById(inv.id);
        return sum + (invoiceData?.total ?? 0);
    }, 0);

    const outstandingBalance = allInvoices
    .filter(inv => inv.status === 'Sent' || inv.status === 'Overdue' || inv.status === 'Partial')
    .reduce((sum, inv) => {
        const invoiceData = getInvoiceById(inv.id);
        return sum + (invoiceData?.balance ?? 0);
    }, 0);

  const recentInvoices = allInvoices.slice(0, 5).map(getInvoiceById);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{formatCurrency(totalRevenue, 'USD')}</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{formatCurrency(outstandingBalance, 'USD')}</div>
            <p className="text-xs text-muted-foreground">
              Across {allInvoices.filter(i => ['Sent', 'Overdue', 'Partial'].includes(i.status)).length} invoices
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">+{allInvoices.filter(i => i.status === 'Sent').length}</div>
            <p className="text-xs text-muted-foreground">
              +19% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{clients.length}</div>
            <p className="text-xs text-muted-foreground">
              +2 new this month
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle className="font-headline">Recent Invoices</CardTitle>
                <CardDescription>An overview of your most recent invoices.</CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
                <Link href="/invoices">
                    View All
                    <ArrowUpRight className="h-4 w-4" />
                </Link>
            </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Due Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentInvoices.map((invoice) => invoice && (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <div className="font-medium">{invoice.client?.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {invoice.invoiceNumber}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      invoice.status === 'Paid' ? 'default' :
                      invoice.status === 'Overdue' ? 'destructive' : 'secondary'
                    } className={
                        invoice.status === 'Paid' ? 'bg-accent text-accent-foreground' : ''
                    }>{invoice.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(invoice.total, invoice.currency)}
                  </TableCell>
                  <TableCell className="text-right">{invoice.dueDate}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
