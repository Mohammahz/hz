/**
 * موتور حسابداری دوبل طلافروشی (ریالی و طلایی)
 * Double-Entry Accounting Engine for Rial and Standard 750 Gold Weight
 */

import { AccountingDocument, AccountingEntry, SaleInvoice, PurchaseInvoice, PaymentEntry } from '../types';

export const STANDARD_ACCOUNTS = {
  // دارایی‌های جاری (۱۰)
  CASH_MAIN: { code: '10101', title: 'صندوق اصلی فروشگاه' },
  BANK_POS: { code: '10201', title: 'بانک و دستگاه‌های پوز' },
  CHECKS_RECEIVABLE: { code: '10301', title: 'اسناد دریافتنی تجاری (چک‌ها)' },
  ACCOUNTS_RECEIVABLE: { code: '10401', title: 'حساب‌های دریافتنی (بدهکاران/مشتریان)' },
  GOLD_INVENTORY_NEW: { code: '10501', title: 'موجودی طلای ساخته‌شده نو' },
  GOLD_INVENTORY_SCRAP: { code: '10502', title: 'موجودی طلای کهنه و آب‌شده' },
  COIN_INVENTORY: { code: '10503', title: 'موجودی انواع مسکوکات' },

  // بدهی‌های جاری (۲۰)
  ACCOUNTS_PAYABLE: { code: '20101', title: 'حساب‌های پرداختنی (بستانکاران/همکاران)' },
  CHECKS_PAYABLE: { code: '20201', title: 'اسناد پرداختنی تجاری' },
  TAX_PAYABLE: { code: '20301', title: 'مالیات بر ارزش افزوده پرداختنی' },

  // درآمدها و فروش (۴۰)
  SALES_RAW_GOLD: { code: '40101', title: 'فروش طلای خام' },
  REVENUE_MAKING_FEE: { code: '40201', title: 'درآمد اجرت ساخت' },
  REVENUE_PROFIT: { code: '40301', title: 'درآمد سود فروش طلا' },
  SALES_DISCOUNT: { code: '40401', title: 'تخفیفات نقدی فروش' },

  // هزینه‌ها و خریدها (۵۰)
  PURCHASES_SCRAP: { code: '50101', title: 'خرید طلای متفرقه و آب‌شده' },
  PURCHASES_MANUFACTURED: { code: '50201', title: 'خرید طلای ساخته‌شده از همکار' },
};

/**
 * تولید خودکار سند حسابداری تراز برای فاکتور فروش طلا
 */
export function generateSaleAccountingDocument(
  docNumber: number,
  invoice: SaleInvoice,
  operatorName: string
): AccountingDocument {
  const entries: AccountingEntry[] = [];
  const totalWeight750 = invoice.items.reduce((sum, item) => sum + item.equivalent750Weight, 0);

  // ۱. بستانکار: فروش طلای خام (با وزن طلایی)
  entries.push({
    accountId: STANDARD_ACCOUNTS.SALES_RAW_GOLD.code,
    accountCode: STANDARD_ACCOUNTS.SALES_RAW_GOLD.code,
    accountTitle: STANDARD_ACCOUNTS.SALES_RAW_GOLD.title,
    debtorRial: 0,
    creditorRial: invoice.totalRawGoldPrice,
    creditorGold750: totalWeight750,
    description: `فروش ${totalWeight750.toFixed(3)} گرم طلا فاکتور #${invoice.invoiceNumber}`,
  });

  // ۲. بستانکار: درآمد اجرت ساخت
  if (invoice.totalMakingFee > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.REVENUE_MAKING_FEE.code,
      accountCode: STANDARD_ACCOUNTS.REVENUE_MAKING_FEE.code,
      accountTitle: STANDARD_ACCOUNTS.REVENUE_MAKING_FEE.title,
      debtorRial: 0,
      creditorRial: invoice.totalMakingFee,
      description: `درآمد اجرت ساخت فاکتور #${invoice.invoiceNumber}`,
    });
  }

  // ۳. بستانکار: درآمد سود فروشگاه
  if (invoice.totalProfit > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.REVENUE_PROFIT.code,
      accountCode: STANDARD_ACCOUNTS.REVENUE_PROFIT.code,
      accountTitle: STANDARD_ACCOUNTS.REVENUE_PROFIT.title,
      debtorRial: 0,
      creditorRial: invoice.totalProfit,
      description: `سود حاصل از فروش فاکتور #${invoice.invoiceNumber}`,
    });
  }

  // ۴. بستانکار: مالیات بر ارزش افزوده پرداختنی
  if (invoice.totalTax > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.TAX_PAYABLE.code,
      accountCode: STANDARD_ACCOUNTS.TAX_PAYABLE.code,
      accountTitle: STANDARD_ACCOUNTS.TAX_PAYABLE.title,
      debtorRial: 0,
      creditorRial: invoice.totalTax,
      description: `ارزش افزوده اجرت و سود فاکتور #${invoice.invoiceNumber}`,
    });
  }

  // ۵. بدهکار: تخفیفات اعطایی (در صورت وجود)
  if (invoice.discount > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.SALES_DISCOUNT.code,
      accountCode: STANDARD_ACCOUNTS.SALES_DISCOUNT.code,
      accountTitle: STANDARD_ACCOUNTS.SALES_DISCOUNT.title,
      debtorRial: invoice.discount,
      creditorRial: 0,
      description: `تخفیف فروش فاکتور #${invoice.invoiceNumber}`,
    });
  }

  // ۶. بدهکار: طلای تعویضی دریافتی از مشتری (ورود به انبار طلای کهنه)
  if (invoice.tradeIns && invoice.tradeIns.length > 0) {
    const tradeInWeight = invoice.tradeIns.reduce((sum, t) => sum + t.equivalent750Weight, 0);
    entries.push({
      accountId: STANDARD_ACCOUNTS.GOLD_INVENTORY_SCRAP.code,
      accountCode: STANDARD_ACCOUNTS.GOLD_INVENTORY_SCRAP.code,
      accountTitle: STANDARD_ACCOUNTS.GOLD_INVENTORY_SCRAP.title,
      debtorRial: invoice.totalTradeInValue,
      debtorGold750: tradeInWeight,
      creditorRial: 0,
      description: `دریافت ${tradeInWeight.toFixed(3)} گرم طلای کهنه تعویضی فاکتور #${invoice.invoiceNumber}`,
    });
  }

  // ۷. بدهکار: پرداخت‌ها به تفکیک روش تسویه
  invoice.payments.forEach((p) => {
    if (p.type === 'cash') {
      const boxName = p.cashBoxTitle || 'صندوق اصلی';
      entries.push({
        accountId: p.cashBoxId || STANDARD_ACCOUNTS.CASH_MAIN.code,
        accountCode: STANDARD_ACCOUNTS.CASH_MAIN.code,
        accountTitle: `${STANDARD_ACCOUNTS.CASH_MAIN.title} (${boxName})`,
        debtorRial: p.amount,
        creditorRial: 0,
        description: `دریافت نقدی در ${boxName} بابت فاکتور #${invoice.invoiceNumber}`,
      });
    } else if (p.type === 'pos') {
      const targetTitle = p.posTerminalTitle 
        ? `کارت‌خوان ${p.posTerminalTitle}` 
        : (p.bankAccountTitle ? `حساب ${p.bankAccountTitle}` : STANDARD_ACCOUNTS.BANK_POS.title);
      entries.push({
        accountId: p.bankAccountId || STANDARD_ACCOUNTS.BANK_POS.code,
        accountCode: STANDARD_ACCOUNTS.BANK_POS.code,
        accountTitle: targetTitle,
        debtorRial: p.amount,
        creditorRial: 0,
        description: `واریز به ${targetTitle} بابت فاکتور #${invoice.invoiceNumber}`,
      });
    } else if (p.type === 'check') {
      entries.push({
        accountId: STANDARD_ACCOUNTS.CHECKS_RECEIVABLE.code,
        accountCode: STANDARD_ACCOUNTS.CHECKS_RECEIVABLE.code,
        accountTitle: STANDARD_ACCOUNTS.CHECKS_RECEIVABLE.title,
        debtorRial: p.amount,
        creditorRial: 0,
        description: `دریافت چک صیادی #${p.checkNumber || ''} فاکتور #${invoice.invoiceNumber}`,
      });
    }
  });

  // ۸. بدهکار: مانده بدهی مشتری (نسیه / اقساط)
  if (invoice.remainingBalance > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE.code,
      accountCode: STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE.code,
      accountTitle: `${STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE.title} - ${invoice.contactName}`,
      debtorRial: invoice.remainingBalance,
      creditorRial: 0,
      description: `مانده نسیه فاکتور #${invoice.invoiceNumber}`,
    });
  }

  const totalDebtor = entries.reduce((sum, e) => sum + e.debtorRial, 0);
  const totalCreditor = entries.reduce((sum, e) => sum + e.creditorRial, 0);
  const isBalanced = Math.abs(totalDebtor - totalCreditor) < 100; // تلرانس ناچیز گردکردن

  return {
    id: `doc-sale-${invoice.id}`,
    documentNumber: docNumber,
    date: invoice.issueDate,
    referenceType: 'sale',
    referenceId: invoice.id,
    description: `سند فروش فاکتور #${invoice.invoiceNumber} - مشتری: ${invoice.contactName}`,
    entries,
    totalDebtor,
    totalCreditor,
    isBalanced,
    operatorName,
    createdAt: new Date().toISOString(),
  };
}

/**
 * تولید خودکار سند حسابداری تراز برای فاکتور خرید طلا، آب‌شده و مسکوکات
 */
export function generatePurchaseAccountingDocument(
  docNumber: number,
  purchase: PurchaseInvoice,
  operatorName: string
): AccountingDocument {
  const entries: AccountingEntry[] = [];
  const totalWeight750 = purchase.totalEquivalent750 || 0;

  // ۱. بدهکار: موجودی طلای متفرقه، آب‌شده یا کالا
  const isManufactured = purchase.type === 'manufactured';
  const isCoin = purchase.type === 'coin';
  const accountTarget = isManufactured 
    ? STANDARD_ACCOUNTS.GOLD_INVENTORY_NEW 
    : isCoin 
    ? STANDARD_ACCOUNTS.COIN_INVENTORY 
    : STANDARD_ACCOUNTS.GOLD_INVENTORY_SCRAP;

  entries.push({
    accountId: accountTarget.code,
    accountCode: accountTarget.code,
    accountTitle: accountTarget.title,
    debtorRial: purchase.totalAmount,
    debtorGold750: totalWeight750,
    creditorRial: 0,
    description: `ورود ${purchase.totalWeight?.toFixed(3)} گرم طلا/کالا به انبار فاکتور خرید #${purchase.invoiceNumber} از ${purchase.supplierName}`,
  });

  // ۲. بستانکار: پرداخت‌های نقدی از صندوق
  const cashPayments = purchase.payments?.filter(p => p.type === 'cash') || [];
  const totalCash = cashPayments.reduce((sum, p) => sum + p.amount, 0);
  if (totalCash > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.CASH_MAIN.code,
      accountCode: STANDARD_ACCOUNTS.CASH_MAIN.code,
      accountTitle: STANDARD_ACCOUNTS.CASH_MAIN.title,
      debtorRial: 0,
      creditorRial: totalCash,
      description: `پرداخت نقدی بابت فاکتور خرید #${purchase.invoiceNumber}`,
    });
  }

  // ۳. بستانکار: پرداخت‌های بانکی / کارتخوان / حواله
  const bankPayments = purchase.payments?.filter(p => p.type === 'pos') || [];
  const totalBank = bankPayments.reduce((sum, p) => sum + p.amount, 0);
  if (totalBank > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.BANK_POS.code,
      accountCode: STANDARD_ACCOUNTS.BANK_POS.code,
      accountTitle: STANDARD_ACCOUNTS.BANK_POS.title,
      debtorRial: 0,
      creditorRial: totalBank,
      description: `واریز بانکی بابت فاکتور خرید #${purchase.invoiceNumber}`,
    });
  }

  // ۴. بستانکار: مانده بدهی ما به فروشنده (بستانکاران تجاری / همکاران)
  const remaining = purchase.remainingAmount || 0;
  if (remaining > 0) {
    entries.push({
      accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE.code,
      accountCode: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE.code,
      accountTitle: `${STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE.title} - ${purchase.supplierName}`,
      debtorRial: 0,
      creditorRial: remaining,
      description: `مانده طلب فروشنده فاکتور خرید #${purchase.invoiceNumber}`,
    });
  }

  const totalDebtor = entries.reduce((sum, e) => sum + e.debtorRial, 0);
  const totalCreditor = entries.reduce((sum, e) => sum + e.creditorRial, 0);
  const isBalanced = Math.abs(totalDebtor - totalCreditor) < 100;

  return {
    id: `doc-purch-${purchase.id}`,
    documentNumber: docNumber,
    date: purchase.issueDate,
    referenceType: 'purchase',
    referenceId: purchase.id,
    description: `سند خرید طلا/کالا فاکتور #${purchase.invoiceNumber} - طرف‌حساب: ${purchase.supplierName}`,
    entries,
    totalDebtor,
    totalCreditor,
    isBalanced,
    operatorName,
    createdAt: new Date().toISOString(),
  };
}

/**
 * تولید سند حسابداری دوبل تسویه نسیه و بدهی طرف‌حساب‌ها
 */
export function generateDebtSettlementAccountingDocument(
  docNumber: number,
  params: {
    debtNumber: string;
    contactName: string;
    type: 'customer_debt' | 'partner_payable' | 'store_debt';
    amountToman: number;
    goldWeight750?: number;
    paymentMethod: 'cash' | 'bank' | 'gold' | 'discount';
    accountTitle?: string;
    operatorName: string;
    date: string;
    notes?: string;
  }
): AccountingDocument {
  const entries: AccountingEntry[] = [];
  const { debtNumber, contactName, type, amountToman, paymentMethod, accountTitle, operatorName, date, notes } = params;

  if (type === 'customer_debt') {
    // وصول طلب از مشتری: بستانکار حساب‌های دریافتنی (مشتریان)، بدهکار صندوق / بانک / تخفیف
    if (paymentMethod === 'cash') {
      entries.push({
        accountId: STANDARD_ACCOUNTS.CASH_MAIN.code,
        accountCode: STANDARD_ACCOUNTS.CASH_MAIN.code,
        accountTitle: accountTitle ? `${STANDARD_ACCOUNTS.CASH_MAIN.title} (${accountTitle})` : STANDARD_ACCOUNTS.CASH_MAIN.title,
        debtorRial: amountToman,
        creditorRial: 0,
        description: `وصول نقدی نسیه پرونده #${debtNumber} - ${contactName}`,
      });
    } else if (paymentMethod === 'bank') {
      entries.push({
        accountId: STANDARD_ACCOUNTS.BANK_POS.code,
        accountCode: STANDARD_ACCOUNTS.BANK_POS.code,
        accountTitle: accountTitle ? `بانک (${accountTitle})` : STANDARD_ACCOUNTS.BANK_POS.title,
        debtorRial: amountToman,
        creditorRial: 0,
        description: `وصول بانکی نسیه پرونده #${debtNumber} - ${contactName}`,
      });
    } else if (paymentMethod === 'discount') {
      entries.push({
        accountId: STANDARD_ACCOUNTS.SALES_DISCOUNT.code,
        accountCode: STANDARD_ACCOUNTS.SALES_DISCOUNT.code,
        accountTitle: STANDARD_ACCOUNTS.SALES_DISCOUNT.title,
        debtorRial: amountToman,
        creditorRial: 0,
        description: `بخشودگی و تخفیف نسیه پرونده #${debtNumber} - ${contactName}`,
      });
    } else if (paymentMethod === 'gold') {
      entries.push({
        accountId: STANDARD_ACCOUNTS.GOLD_INVENTORY_SCRAP.code,
        accountCode: STANDARD_ACCOUNTS.GOLD_INVENTORY_SCRAP.code,
        accountTitle: STANDARD_ACCOUNTS.GOLD_INVENTORY_SCRAP.title,
        debtorRial: amountToman,
        debtorGold750: params.goldWeight750 || 0,
        creditorRial: 0,
        description: `دریافت طلای آبشده بابت نسیه پرونده #${debtNumber} - ${contactName}`,
      });
    }

    // بستانکار: حساب‌های دریافتنی مشتری
    entries.push({
      accountId: STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE.code,
      accountCode: STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE.code,
      accountTitle: `${STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE.title} - ${contactName}`,
      debtorRial: 0,
      creditorRial: amountToman,
      description: `تسویه نسیه پرونده #${debtNumber} - ${contactName}`,
    });
  } else {
    // پرداخت بدهی به همکار / بنکدار: بدهکار حساب‌های پرداختنی، بستانکار صندوق / بانک
    entries.push({
      accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE.code,
      accountCode: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE.code,
      accountTitle: `${STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE.title} - ${contactName}`,
      debtorRial: amountToman,
      creditorRial: 0,
      description: `تسویه بدهی به ${contactName} - پرونده #${debtNumber}`,
    });

    if (paymentMethod === 'cash') {
      entries.push({
        accountId: STANDARD_ACCOUNTS.CASH_MAIN.code,
        accountCode: STANDARD_ACCOUNTS.CASH_MAIN.code,
        accountTitle: accountTitle ? `${STANDARD_ACCOUNTS.CASH_MAIN.title} (${accountTitle})` : STANDARD_ACCOUNTS.CASH_MAIN.title,
        debtorRial: 0,
        creditorRial: amountToman,
        description: `پرداخت نقدی بابت پرونده #${debtNumber}`,
      });
    } else {
      entries.push({
        accountId: STANDARD_ACCOUNTS.BANK_POS.code,
        accountCode: STANDARD_ACCOUNTS.BANK_POS.code,
        accountTitle: accountTitle ? `بانک (${accountTitle})` : STANDARD_ACCOUNTS.BANK_POS.title,
        debtorRial: 0,
        creditorRial: amountToman,
        description: `واریز بانکی بابت پرونده #${debtNumber}`,
      });
    }
  }

  const totalDebtor = entries.reduce((sum, e) => sum + e.debtorRial, 0);
  const totalCreditor = entries.reduce((sum, e) => sum + e.creditorRial, 0);

  return {
    id: `doc-debt-${debtNumber}-${Date.now()}`,
    documentNumber: docNumber,
    date,
    referenceType: 'debt',
    referenceId: debtNumber,
    description: `سند تسویه نسیه/بدهی پرونده #${debtNumber} (${contactName}) - ${notes || ''}`,
    entries,
    totalDebtor,
    totalCreditor,
    isBalanced: Math.abs(totalDebtor - totalCreditor) < 100,
    operatorName,
    createdAt: new Date().toISOString(),
  };
}

/**
 * تولید سند حسابداری دوبل وصول یا برگشت چک صیادی
 */
export function generateCheckClearAccountingDocument(
  docNumber: number,
  params: {
    checkNumber: string;
    sayadId?: string;
    type: 'receivable' | 'payable';
    amount: number;
    bankTitle: string;
    operatorName: string;
    date: string;
  }
): AccountingDocument {
  const entries: AccountingEntry[] = [];
  const { checkNumber, type, amount, bankTitle, operatorName, date } = params;

  if (type === 'receivable') {
    // وصول چک مشتری به حساب بانکی: بدهکار بانک، بستانکار اسناد دریافتنی
    entries.push({
      accountId: STANDARD_ACCOUNTS.BANK_POS.code,
      accountCode: STANDARD_ACCOUNTS.BANK_POS.code,
      accountTitle: `بانک (${bankTitle})`,
      debtorRial: amount,
      creditorRial: 0,
      description: `وصول چک صیادی #${checkNumber} به حساب ${bankTitle}`,
    });

    entries.push({
      accountId: STANDARD_ACCOUNTS.CHECKS_RECEIVABLE.code,
      accountCode: STANDARD_ACCOUNTS.CHECKS_RECEIVABLE.code,
      accountTitle: STANDARD_ACCOUNTS.CHECKS_RECEIVABLE.title,
      debtorRial: 0,
      creditorRial: amount,
      description: `وصول و تسویه سند چک دریافتی #${checkNumber}`,
    });
  } else {
    // پاس شدن چک پرداختی به همکار: بدهکار اسناد پرداختنی، بستانکار بانک
    entries.push({
      accountId: STANDARD_ACCOUNTS.CHECKS_PAYABLE.code,
      accountCode: STANDARD_ACCOUNTS.CHECKS_PAYABLE.code,
      accountTitle: STANDARD_ACCOUNTS.CHECKS_PAYABLE.title,
      debtorRial: amount,
      creditorRial: 0,
      description: `پاس شدن چک پرداختی #${checkNumber}`,
    });

    entries.push({
      accountId: STANDARD_ACCOUNTS.BANK_POS.code,
      accountCode: STANDARD_ACCOUNTS.BANK_POS.code,
      accountTitle: `بانک (${bankTitle})`,
      debtorRial: 0,
      creditorRial: amount,
      description: `کسر از موجودی بانک بابت چک #${checkNumber}`,
    });
  }

  const totalDebtor = entries.reduce((sum, e) => sum + e.debtorRial, 0);
  const totalCreditor = entries.reduce((sum, e) => sum + e.creditorRial, 0);

  return {
    id: `doc-check-${checkNumber}-${Date.now()}`,
    documentNumber: docNumber,
    date,
    referenceType: 'check',
    referenceId: checkNumber,
    description: `سند وصول چک صیادی #${checkNumber} به حساب ${bankTitle}`,
    entries,
    totalDebtor,
    totalCreditor,
    isBalanced: Math.abs(totalDebtor - totalCreditor) < 100,
    operatorName,
    createdAt: new Date().toISOString(),
  };
}

/**
 * تولید سند حسابداری دوبل انتقال داخلی بین صندوق‌ها و بانک‌ها
 */
export function generateFundTransferAccountingDocument(
  docNumber: number,
  params: {
    fromTitle: string;
    fromType: 'bank' | 'cash';
    toTitle: string;
    toType: 'bank' | 'cash';
    amount: number;
    description?: string;
    operatorName: string;
    date: string;
  }
): AccountingDocument {
  const { fromTitle, fromType, toTitle, toType, amount, description, operatorName, date } = params;
  const entries: AccountingEntry[] = [];

  // بدهکار: حساب مقصد
  const toAccountCode = toType === 'bank' ? STANDARD_ACCOUNTS.BANK_POS.code : STANDARD_ACCOUNTS.CASH_MAIN.code;
  entries.push({
    accountId: toAccountCode,
    accountCode: toAccountCode,
    accountTitle: `${toType === 'bank' ? 'بانک' : 'صندوق'} (${toTitle})`,
    debtorRial: amount,
    creditorRial: 0,
    description: `ورود وجه انتقالی از ${fromTitle}`,
  });

  // بستانکار: حساب مبدأ
  const fromAccountCode = fromType === 'bank' ? STANDARD_ACCOUNTS.BANK_POS.code : STANDARD_ACCOUNTS.CASH_MAIN.code;
  entries.push({
    accountId: fromAccountCode,
    accountCode: fromAccountCode,
    accountTitle: `${fromType === 'bank' ? 'بانک' : 'صندوق'} (${fromTitle})`,
    debtorRial: 0,
    creditorRial: amount,
    description: `خروج وجه انتقالی به ${toTitle}`,
  });

  return {
    id: `doc-transfer-${Date.now()}`,
    documentNumber: docNumber,
    date,
    referenceType: 'transfer',
    referenceId: `TRF-${Date.now().toString().slice(-4)}`,
    description: `سند انتقال داخلی وجه از ${fromTitle} به ${toTitle} ${description ? `- ${description}` : ''}`,
    entries,
    totalDebtor: amount,
    totalCreditor: amount,
    isBalanced: true,
    operatorName,
    createdAt: new Date().toISOString(),
  };
}

/**
 * تولید خودکار سند حسابداری تعدیل کسری یا فزونی انبارگردانی سینی ویترین
 */
export function generateInventoryAdjustmentAccountingDocument(
  docNumber: number,
  params: {
    trayName: string;
    weightDiscrepancyGrams: number; // مثبت: فزونی، منفی: کسری
    goldPricePerGram: number;       // مظنه یا قیمت گرم طلای ۱۸ عیار
    auditSessionNumber: string;
    operatorName: string;
    date: string;
    notes?: string;
  }
): AccountingDocument {
  const { trayName, weightDiscrepancyGrams, goldPricePerGram, auditSessionNumber, operatorName, date, notes } = params;
  const isShortage = weightDiscrepancyGrams < 0;
  const absWeight = Math.abs(weightDiscrepancyGrams);
  const rialValue = Math.round(absWeight * goldPricePerGram);
  const entries: AccountingEntry[] = [];

  if (isShortage) {
    // ۱. بدهکار: هزینه کسری انبارگردانی طلا
    entries.push({
      accountId: '50301',
      accountCode: '50301',
      accountTitle: 'هزینه و زیان کسری انبارگردانی ویترین',
      debtorRial: rialValue,
      debtorGold750: absWeight,
      creditorRial: 0,
      description: `کسری ${absWeight.toFixed(3)} گرم طلا در سینی ${trayName} (جلسه ${auditSessionNumber})`,
    });
    // ۲. بستانکار: موجودی طلای ساخته‌شده
    entries.push({
      accountId: STANDARD_ACCOUNTS.GOLD_INVENTORY_NEW.code,
      accountCode: STANDARD_ACCOUNTS.GOLD_INVENTORY_NEW.code,
      accountTitle: STANDARD_ACCOUNTS.GOLD_INVENTORY_NEW.title,
      debtorRial: 0,
      creditorRial: rialValue,
      creditorGold750: absWeight,
      description: `کاهش موجودی طلا بابت کسری انبارگردانی سینی ${trayName}`,
    });
  } else {
    // ۱. بدهکار: موجودی طلای ساخته‌شده
    entries.push({
      accountId: STANDARD_ACCOUNTS.GOLD_INVENTORY_NEW.code,
      accountCode: STANDARD_ACCOUNTS.GOLD_INVENTORY_NEW.code,
      accountTitle: STANDARD_ACCOUNTS.GOLD_INVENTORY_NEW.title,
      debtorRial: rialValue,
      debtorGold750: absWeight,
      creditorRial: 0,
      description: `افزایش موجودی طلا بابت فزونی انبارگردانی سینی ${trayName}`,
    });
    // ۲. بستانکار: درآمد و سود فزونی انبارگردانی طلا
    entries.push({
      accountId: '40501',
      accountCode: '40501',
      accountTitle: 'درآمد و فزونی انبارگردانی ویترین',
      debtorRial: 0,
      creditorRial: rialValue,
      creditorGold750: absWeight,
      description: `فزونی ${absWeight.toFixed(3)} گرم طلا در سینی ${trayName} (جلسه ${auditSessionNumber})`,
    });
  }

  return {
    id: `doc-audit-${auditSessionNumber}-${Date.now()}`,
    documentNumber: docNumber,
    date,
    referenceType: 'inventory_adjustment',
    referenceId: auditSessionNumber,
    description: `سند حسابداری تعدیل ${isShortage ? 'کسری' : 'فزونی'} انبارگردانی سینی ${trayName} (${absWeight.toFixed(3)} گرم)${notes ? ` - ${notes}` : ''}`,
    entries,
    totalDebtor: rialValue,
    totalCreditor: rialValue,
    totalGoldDebtor750: absWeight,
    totalGoldCreditor750: absWeight,
    isBalanced: true,
    operatorName,
    createdAt: new Date().toISOString(),
  };
}


