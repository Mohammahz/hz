export interface PersianCalendarTask {
  id: string;
  title: string;
  date: string; // YYYY/MM/DD (Jalali, e.g. 1404/06/08)
  time?: string; // HH:MM
  category: 'gold_delivery' | 'cheque_due' | 'customer_order' | 'supplier_payment' | 'meeting' | 'workshop' | 'other';
  priority: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  contactName?: string;
  contactPhone?: string;
  amount?: number;
  notes?: string;
  createdAt: string;
}
