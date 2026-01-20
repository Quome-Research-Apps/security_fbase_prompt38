export type Client = {
  id: string;
  name: string;
  email: string;
  address: string;
  paymentTerms: string;
  avatarUrl: string;
};

export type InvoiceItem = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type Invoice = {
  id: string;
  clientId: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  taxRate: number;
  currency: 'USD' | 'EUR' | 'GBP';
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Partial';
  notes?: string;
};

export type Payment = {
  id: string;
  invoiceId: string;
  paymentDate: string;
  amount: number;
  method: 'Credit Card' | 'Bank Transfer' | 'PayPal';
};

export type PaymentHistory = {
  invoiceId: string;
  dueDate: string;
  paymentDate: string | null;
  invoiceAmount: number;
}
