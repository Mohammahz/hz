/**
 * Multi-Module Excel & CSV Export Engine for Gold & Jewelry Accounting
 * Encodes in UTF-8 with BOM to ensure 100% perfect Persian character display in Microsoft Excel.
 */

import { 
  Product, SaleInvoice, Contact, PurchaseInvoice, 
  CheckItem, AccountingDocument, WorkshopOrder, DebtItem, BankAccount, CashBox 
} from '../types';

function triggerDownload(content: string, filename: string, mimeType = 'text/csv;charset=utf-8;') {
  // UTF-8 BOM so Excel opens Persian text without encoding issues
  const bom = '\uFEFF';
  const blob = new Blob([bom + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCSV(val: any): string {
  if (val === undefined || val === null) return '';
  const str = String(val).replace(/"/g, '""');
  if (str.includes(',') || str.includes('\n') || str.includes('"')) {
    return `"${str}"`;
  }
  return str;
}

/**
 * Export Products (Inventory & Showcase)
 */
export function exportProductsToCSV(products: Product[]) {
  const headers = [
    'شناسه', 'کد کالا (SKU)', 'بارکد', 'نام کالا', 'دسته‌بندی', 
    'نوع طلا', 'عیار', 'وزن ناخالص (گرم)', 'وزن نگین/سنگ (گرم)', 'وزن خالص طلا (گرم)', 
    'نوع اجرت', 'مقدار اجرت', 'درصد سود', 'درصد مالیات', 'قیمت خرید (تومان)', 
    'قیمت فروش تقریبی (تومان)', 'موقعیت/ویترین', 'تأمین‌کننده', 'وضعیت'
  ];

  const categoryLabels: Record<string, string> = {
    bangle: 'النگو',
    bracelet: 'دستبند',
    necklace: 'گردنبند و زنجیر',
    ring: 'انگشتر',
    earring: 'گوشواره',
    set: 'سرویس و نیم‌ست',
    pendant: 'پلاک و مدال',
    coin: 'سکه و مسکوکات',
    bullion: 'شمش طلا',
    melted_gold: 'طلای آب‌شده',
    scrap: 'طلای کهنه/متفرقه',
    currency: 'ارز و مسکوکات',
    gemstone: 'سنگ و جواهر',
    silver: 'نقره و زیورآلات',
    other: 'سایر مصنوعات',
  };

  const rows = products.map(p => [
    escapeCSV(p.id),
    escapeCSV(p.sku),
    escapeCSV(p.barcode),
    escapeCSV(p.name),
    escapeCSV(categoryLabels[p.category] || p.category),
    escapeCSV(p.goldType || 'ساخته‌شده'),
    escapeCSV(p.purity || 750),
    escapeCSV(p.weight || 0),
    escapeCSV(p.stoneWeight || 0),
    escapeCSV(p.netGoldWeight || p.weight || 0),
    escapeCSV(p.makingFeeType === 'percent' ? 'درصدی' : 'تومانی'),
    escapeCSV(p.makingFee || 0),
    escapeCSV(p.profitPercent || 7),
    escapeCSV(p.taxPercent || 0),
    escapeCSV(p.purchasePrice || 0),
    escapeCSV(p.salePrice || 0),
    escapeCSV(p.location || 'ویترین اصلی'),
    escapeCSV(p.supplierName || '-'),
    escapeCSV(p.status === 'available' ? 'موجود' : p.status === 'sold' ? 'فروخته‌شده' : 'در کارگاه')
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  triggerDownload(csvContent, `gold_inventory_export_${new Date().toISOString().slice(0, 10)}.csv`);
}

/**
 * Export Sale Invoices
 */
export function exportInvoicesToCSV(invoices: SaleInvoice[]) {
  const headers = [
    'شماره فاکتور', 'تاریخ ثبت', 'نام خریدار', 'شماره تماس خریدار', 
    'تعداد اقلام', 'وزن کل طلا (گرم)', 'بهای طلای خام (تومان)', 
    'مجموع اجرت ساخت (تومان)', 'مجموع سود طلافروش (تومان)', 'مالیات ارزش افزوده (تومان)', 
    'مبلغ تخفیف (تومان)', 'مبلغ نهایی فاکتور (تومان)', 'پرداخت نقدی/پوز (تومان)', 
    'مبلغ چک (تومان)', 'بهای طلای کهنه تعویضی (تومان)', 'مانده نسیه (تومان)', 'وضعیت فاکتور'
  ];

  const statusMap: Record<string, string> = {
    completed: 'تکمیل شده',
    draft: 'پیش‌نویس',
    cancelled: 'ابطال شده',
    returned: 'مرجوعی',
  };

  const rows = invoices.map(inv => {
    const totalWeight = inv.items.reduce((s, i) => s + (i.netGoldWeight || i.weight || 0), 0);
    const cashOrPos = (inv.payments || [])
      .filter(p => p.type === 'cash' || p.type === 'pos')
      .reduce((s, p) => s + p.amount, 0);
    const checkAmount = (inv.payments || [])
      .filter(p => p.type === 'check')
      .reduce((s, p) => s + p.amount, 0);
    const tradeInAmount = (inv.tradeIns || []).reduce((s, t) => s + t.totalValue, 0);

    return [
      escapeCSV(inv.invoiceNumber),
      escapeCSV(inv.issueDate),
      escapeCSV(inv.contactName || 'مشتری متفرقه'),
      escapeCSV(inv.contactPhone || '-'),
      escapeCSV(inv.items.length),
      escapeCSV(totalWeight.toFixed(3)),
      escapeCSV(inv.totalRawGoldPrice || 0),
      escapeCSV(inv.totalMakingFee || 0),
      escapeCSV(inv.totalProfit || 0),
      escapeCSV(inv.totalTax || 0),
      escapeCSV(inv.discount || 0),
      escapeCSV(inv.finalPayable || 0),
      escapeCSV(cashOrPos),
      escapeCSV(checkAmount),
      escapeCSV(tradeInAmount),
      escapeCSV(inv.remainingBalance || 0),
      escapeCSV(statusMap[inv.status] || inv.status)
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  triggerDownload(csvContent, `gold_sales_invoices_${new Date().toISOString().slice(0, 10)}.csv`);
}

/**
 * Export Contacts (Customers, Wholesalers, Workshops)
 */
export function exportContactsToCSV(contacts: Contact[]) {
  const headers = [
    'کد طرف‌حساب', 'نام و نام خانوادگی', 'شرکت / مجموعه', 'نوع طرف‌حساب', 'عنوان رسته / سمت',
    'شماره تماس', 'کد ملی / شناسه ملی', 'کد اقتصادی', 'شهر / آدرس', 
    'شماره کارت / شبا', 'نام بانک', 'مانده ریالی (تومان)', 
    'تراز وزنی طلا (گرم ۷۵۰)', 'سقف اعتبار ریالی (تومان)', 'سقف اعتبار طلایی (گرم)',
    'رتبه اعتباری', 'مهلت تسویه (روز)', 'مجموع خریدها (تومان)', 'مجموع فروش‌ها (تومان)', 'برچسب‌ها', 'وضعیت حساب'
  ];

  const typeLabels: Record<string, string> = {
    customer: 'مشتری خریدار طلا',
    partner: 'همکار / بنکدار طلا',
    supplier: 'تأمین‌کننده طلا و شمش',
    workshop: 'کارگاه طلاسازی و مخراجی',
    wholesaler: 'بنکدار / کیفی',
    staff: 'پرسنل و کادر فروشگاه',
  };

  const statusLabels: Record<string, string> = {
    gold_verified: 'اعتبار طلایی ویژه (VIP)',
    trusted: 'بسیار خوش‌حساب و معتبر',
    normal: 'وضعیت عادی',
    caution: 'نیازمند احتیاط / بررسی',
    blocked: 'مسدود / پرریسک',
  };

  const rows = contacts.map(c => {
    let accountStatus = 'بی‌حساب و تسویه';
    if ((c.rialBalance || 0) < 0) accountStatus = `بدهکار به فروشگاه (${Math.abs(c.rialBalance).toLocaleString()} تومان)`;
    else if ((c.rialBalance || 0) > 0) accountStatus = `طلبکار از فروشگاه (${c.rialBalance.toLocaleString()} تومان)`;

    return [
      escapeCSV(c.code || c.id),
      escapeCSV(c.name),
      escapeCSV(c.companyName || '-'),
      escapeCSV(typeLabels[c.type] || c.type),
      escapeCSV(c.roleTitle || '-'),
      escapeCSV(c.phone || '-'),
      escapeCSV(c.nationalCode || '-'),
      escapeCSV(c.economicCode || '-'),
      escapeCSV(c.address || c.city || '-'),
      escapeCSV(c.cardOrIbanNumber || '-'),
      escapeCSV(c.bankName || '-'),
      escapeCSV(c.rialBalance || 0),
      escapeCSV(c.goldBalance750 || 0),
      escapeCSV(c.creditLimitRial || 0),
      escapeCSV(c.creditLimitGold750 || 0),
      escapeCSV(c.creditStatus ? (statusLabels[c.creditStatus] || c.creditStatus) : 'وضعیت عادی'),
      escapeCSV(c.paymentDeadlineDays || 0),
      escapeCSV(c.totalPurchases || 0),
      escapeCSV(c.totalSales || 0),
      escapeCSV((c.tags || []).join(' | ')),
      escapeCSV(accountStatus)
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  triggerDownload(csvContent, `gold_contacts_ledger_${new Date().toISOString().slice(0, 10)}.csv`);
}

/**
 * Export Checks & Sayad Notes
 */
export function exportChecksToCSV(checks: CheckItem[]) {
  const headers = [
    'نوع چک', 'شماره چک', 'شناسه ۱۶ رقمی صیاد', 'بانک صادرکننده', 
    'مبلغ (تومان)', 'تاریخ سررسید', 'صادرکننده / صاحب چک', 'دریافت‌کننده', 
    'وضعیت چک', 'توضیحات و بابت'
  ];

  const statusLabels: Record<string, string> = {
    received: 'دریافت شده / نزد صندوق',
    in_clearing: 'در حال وصول / خوابانده به حساب',
    cleared: 'وصول شده / واریز به حساب',
    bounced: 'برگشت خورده / لاوصول',
    passed: 'خرج شده / واگذار به همکار',
    cancelled: 'باطل شده',
  };

  const rows = checks.map(chk => [
    escapeCSV(chk.type === 'receivable' ? 'چک دریافتی' : 'چک پرداختی'),
    escapeCSV(chk.checkNumber),
    escapeCSV(chk.sayadId || '-'),
    escapeCSV(chk.bankName),
    escapeCSV(chk.amount),
    escapeCSV(chk.dueDate),
    escapeCSV(chk.issuerName || '-'),
    escapeCSV(chk.recipientName || 'طلافروشی'),
    escapeCSV(statusLabels[chk.status] || chk.status),
    escapeCSV(chk.notes || '-')
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  triggerDownload(csvContent, `gold_checks_registry_${new Date().toISOString().slice(0, 10)}.csv`);
}

/**
 * Export Accounting Journal (دفتر روزنامه و اسناد دوبل)
 */
export function exportAccountingDocsToCSV(docs: AccountingDocument[]) {
  const headers = [
    'شماره سند', 'تاریخ ثبت', 'شرح کلی سند', 'کاربر ثبت‌کننده', 
    'کد حساب معین/تفصیلی', 'عنوان حساب', 'شرح آرتیکل', 'بدهکار (تومان)', 'بستانکار (تومان)'
  ];

  const rows: string[][] = [];
  docs.forEach(doc => {
    (doc.entries || []).forEach(entry => {
      rows.push([
        escapeCSV(doc.documentNumber),
        escapeCSV(doc.date),
        escapeCSV(doc.description),
        escapeCSV(doc.operatorName || 'سیستم'),
        escapeCSV(entry.accountCode || '-'),
        escapeCSV(entry.accountTitle),
        escapeCSV(entry.description || doc.description),
        escapeCSV(entry.debtor || entry.debtorRial || 0),
        escapeCSV(entry.creditor || entry.creditorRial || 0),
      ]);
    });
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  triggerDownload(csvContent, `gold_accounting_journal_${new Date().toISOString().slice(0, 10)}.csv`);
}

/**
 * Export Workshop Orders
 */
export function exportWorkshopOrdersToCSV(orders: WorkshopOrder[]) {
  const headers = [
    'شماره سفارش', 'عنوان کار سفارشی', 'کارگاه همکار', 'وزن طلای خام تحویلی (گرم)', 
    'عیار طلا', 'وزن محصول نهایی دریافتی (گرم)', 'کسری / افت ذوب و ساخت (گرم)', 
    'اجرت کارگاه (تومان)', 'تاریخ ثبت', 'تاریخ سررسید آماده‌سازی', 'وضعیت کارگاه'
  ];

  const statusLabels: Record<string, string> = {
    sent: 'ارسال شده به کارگاه',
    in_progress: 'در دست ساخت و آبکاری',
    ready_for_delivery: 'آماده تحویل',
    delivered: 'تحویل گرفته شده',
    completed: 'تکمیل شده و در ویترین',
  };

  const rows = orders.map(o => [
    escapeCSV(o.orderNumber),
    escapeCSV(o.title),
    escapeCSV(o.workshopName),
    escapeCSV(o.initialRawGoldWeight || 0),
    escapeCSV(o.initialGoldPurity || 750),
    escapeCSV(o.finishedGoldWeight || 0),
    escapeCSV(o.goldLossWeight || 0),
    escapeCSV(o.totalWage || 0),
    escapeCSV(o.orderDate || '-'),
    escapeCSV(o.expectedDeliveryDate || '-'),
    escapeCSV(statusLabels[o.status] || o.status)
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  triggerDownload(csvContent, `gold_workshop_orders_${new Date().toISOString().slice(0, 10)}.csv`);
}
