import type { Client, Invoice, Payment } from './types';

export const clients: Client[] = [
  { id: '1', name: 'Innovate LLC', email: 'contact@innovatellc.com', address: '123 Tech Park, Silicon Valley, CA', paymentTerms: 'Net 30', avatarUrl: 'https://picsum.photos/seed/101/100/100' },
  { id: '2', name: 'Quantum Solutions', email: 'accounts@quantum.co', address: '456 Quantum Rd, Boston, MA', paymentTerms: 'Net 15', avatarUrl: 'https://picsum.photos/seed/102/100/100' },
  { id: '3', name: 'Creative Minds Inc.', email: 'billing@creativeminds.com', address: '789 Art St, New York, NY', paymentTerms: 'Net 60', avatarUrl: 'https://picsum.photos/seed/103/100/100' },
  { id: '4', name: 'Synergy Group', email: 'pay@synergy.com', address: '101 Collaboration Ave, Chicago, IL', paymentTerms: 'On Receipt', avatarUrl: 'https://picsum.photos/seed/104/100/100' },
];

export const invoices: Invoice[] = [
  {
    id: 'inv-001',
    clientId: '1',
    invoiceNumber: '2024-001',
    issueDate: '2024-07-01',
    dueDate: '2024-07-31',
    items: [
      { id: 'item-1', description: 'Web Development Services', quantity: 40, unitPrice: 150 },
      { id: 'item-2', description: 'Monthly Hosting', quantity: 1, unitPrice: 100 },
    ],
    taxRate: 0.08,
    currency: 'USD',
    status: 'Paid',
  },
  {
    id: 'inv-002',
    clientId: '2',
    invoiceNumber: '2024-002',
    issueDate: '2024-07-15',
    dueDate: '2024-07-30',
    items: [
      { id: 'item-3', description: 'Quantum Computing Consultation', quantity: 10, unitPrice: 500 },
    ],
    taxRate: 0,
    currency: 'USD',
    status: 'Sent',
  },
  {
    id: 'inv-003',
    clientId: '3',
    invoiceNumber: '2024-003',
    issueDate: '2024-06-10',
    dueDate: '2024-08-09',
    items: [
      { id: 'item-4', description: 'Graphic Design Package', quantity: 1, unitPrice: 3500 },
      { id: 'item-5', description: 'Stock Photo License', quantity: 10, unitPrice: 25 },
    ],
    taxRate: 0.1,
    currency: 'EUR',
    status: 'Sent',
  },
  {
    id: 'inv-004',
    clientId: '4',
    invoiceNumber: '2024-004',
    issueDate: '2024-05-20',
    dueDate: '2024-05-20',
    items: [
      { id: 'item-6', description: 'Team Building Workshop', quantity: 1, unitPrice: 2000 },
    ],
    taxRate: 0,
    currency: 'USD',
    status: 'Overdue',
  },
  {
    id: 'inv-005',
    clientId: '1',
    invoiceNumber: '2024-005',
    issueDate: '2024-08-01',
    dueDate: '2024-08-31',
    items: [
      { id: 'item-7', description: 'Backend API Development', quantity: 60, unitPrice: 180 },
    ],
    taxRate: 0.08,
    currency: 'USD',
    status: 'Draft',
  },
];

export const payments: Payment[] = [
  { id: 'pay-001', invoiceId: 'inv-001', paymentDate: '2024-07-25', amount: 6588, method: 'Bank Transfer' },
];

export const getClientById = (id: string) => clients.find(c => c.id === id);

export const getInvoiceById = (id: string) => {
    const invoice = invoices.find(i => i.id === id);
    if (!invoice) return undefined;
    const client = getClientById(invoice.clientId);
    const subtotal = invoice.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const tax = subtotal * invoice.taxRate;
    const total = subtotal + tax;

    const payment = payments.find(p => p.invoiceId === id);
    const amountPaid = payment?.amount ?? 0;
    const balance = total - amountPaid;

    return {
        ...invoice,
        client,
        subtotal,
        tax,
        total,
        amountPaid,
        balance,
    };
}

export const getClientPaymentHistory = (clientId: string) => {
    return invoices
        .filter(inv => inv.clientId === clientId && (inv.status === 'Paid' || inv.status === 'Overdue'))
        .map(inv => {
            const payment = payments.find(p => p.invoiceId === inv.id);
            const total = inv.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0) * (1 + inv.taxRate);
            return {
                invoiceId: inv.id,
                dueDate: inv.dueDate,
                paymentDate: payment?.paymentDate || null,
                invoiceAmount: total
            };
        });
}
