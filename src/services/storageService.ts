import { 
  GoldRate, Product, Contact, CashBox, BankAccount, CheckItem, 
  SaleInvoice, PurchaseInvoice, WorkshopOrder, AppSettings, 
  AccountingDocument, AuditLog, CheckStatus, PosTerminal, DebtItem, DebtStatus,
  TrayDefinition, TrayAuditSession, PaymentEntry, ColleagueLedgerTransaction
} from '../types';
import { PersianCalendarTask } from '../types/calendar';
import { 
  INITIAL_RATES, INITIAL_PRODUCTS, INITIAL_CONTACTS, 
  INITIAL_CASHBOXES, INITIAL_BANK_ACCOUNTS, INITIAL_CHECKS, 
  INITIAL_INVOICES, INITIAL_WORKSHOP_ORDERS, DEFAULT_SETTINGS,
  INITIAL_POS_TERMINALS, INITIAL_DEBTS, INITIAL_COLLEAGUE_TRANSACTIONS
} from './mockData';
import { INITIAL_TRAYS, INITIAL_TRAY_AUDITS } from './trayAuditMockData';
import { INITIAL_CALENDAR_TASKS } from './calendarMockData';
import { 
  generateSaleAccountingDocument, 
  generatePurchaseAccountingDocument,
  generateDebtSettlementAccountingDocument,
  generateCheckClearAccountingDocument,
  generateFundTransferAccountingDocument
} from './accountingService';

const STORAGE_KEYS = {
  RATES: 'hz_gold_rates_v1',
  PRODUCTS: 'hz_gold_products_v1',
  CONTACTS: 'hz_gold_contacts_v1',
  CASHBOXES: 'hz_gold_cashboxes_v1',
  BANKS: 'hz_gold_banks_v1',
  POS_TERMINALS: 'hz_gold_pos_terminals_v1',
  DEBTS: 'hz_gold_debts_v1',
  CHECKS: 'hz_gold_checks_v1',
  INVOICES: 'hz_gold_invoices_v1',
  PURCHASES: 'hz_gold_purchases_v1',
  WORKSHOPS: 'hz_gold_workshops_v1',
  ACCOUNTING_DOCS: 'hz_gold_accounting_docs_v1',
  AUDIT_LOGS: 'hz_gold_audit_logs_v1',
  SETTINGS: 'hz_gold_settings_v1',
  CALENDAR_TASKS: 'hz_gold_calendar_tasks_v1',
  TRAYS: 'hz_gold_trays_v1',
  TRAY_AUDITS: 'hz_gold_tray_audits_v1',
  COLLEAGUE_TRANSACTIONS: 'hz_gold_colleague_transactions_v1',
};

// Helper for localStorage
function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item !== null ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error saving to localStorage for key ${key}:`, err);
  }
}

class StorageService {
  // Rates
  getRates(): GoldRate[] {
    return loadFromStorage<GoldRate[]>(STORAGE_KEYS.RATES, INITIAL_RATES);
  }

  saveRates(rates: GoldRate[]): void {
    saveToStorage(STORAGE_KEYS.RATES, rates);
  }

  updateRate(assetType: string, newPrice: number): GoldRate[] {
    const rates = this.getRates();
    const updated = rates.map((r) => {
      if (r.assetType === assetType) {
        const changeAmount = newPrice - r.price;
        const changePercent = r.price > 0 ? Number(((changeAmount / r.price) * 100).toFixed(2)) : 0;
        const history = r.history || [];
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        return {
          ...r,
          price: newPrice,
          changeAmount,
          changePercent,
          lastUpdated: `بروزرسانی ${timeStr}`,
          history: [...history.slice(-10), { time: timeStr, price: newPrice }],
        };
      }
      return r;
    });
    saveToStorage(STORAGE_KEYS.RATES, updated);
    this.addAuditLog('تغییر نرخ', `بروزرسانی نرخ ${assetType} به ${newPrice.toLocaleString()} تومان`);
    return updated;
  }

  getGold18kRate(): number {
    const rates = this.getRates();
    const rate18k = rates.find((r) => r.assetType === 'gold_18k');
    return rate18k ? rate18k.price : 4850000;
  }

  // Products
  getProducts(): Product[] {
    return loadFromStorage<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }

  saveProduct(product: Product): Product {
    const products = this.getProducts();
    const existingIndex = products.findIndex((p) => p.id === product.id);
    let updated: Product[];
    if (existingIndex >= 0) {
      updated = [...products];
      updated[existingIndex] = { ...product, updatedAt: new Date().toLocaleDateString('fa-IR') };
      this.addAuditLog('ویرایش کالا', `ویرایش مشخصات کالای ${product.name} با کد ${product.sku}`);
    } else {
      updated = [product, ...products];
      this.addAuditLog('افزودن کالا', `ثبت کالای جدید ${product.name} با کد ${product.sku}`);
    }
    saveToStorage(STORAGE_KEYS.PRODUCTS, updated);
    return product;
  }

  saveProductsBulk(newProducts: Product[]): Product[] {
    if (!newProducts || newProducts.length === 0) return [];
    const products = this.getProducts();
    const updated = [...newProducts, ...products];
    saveToStorage(STORAGE_KEYS.PRODUCTS, updated);
    this.addAuditLog('افزودن دسته‌ای کالا به ویترین', `افزودن ${newProducts.length} قلم کالای طلای جدید با کدهای متنوع به ویترین`);
    return updated;
  }

  deleteProduct(productId: string): boolean {
    const products = this.getProducts();
    const target = products.find((p) => p.id === productId);
    const updated = products.filter((p) => p.id !== productId);
    saveToStorage(STORAGE_KEYS.PRODUCTS, updated);
    if (target) {
      this.addAuditLog('حذف کالا', `حذف کالای ${target.name} (${target.sku})`);
    }
    return true;
  }

  // Contacts
  getContacts(): Contact[] {
    return loadFromStorage<Contact[]>(STORAGE_KEYS.CONTACTS, INITIAL_CONTACTS);
  }

  saveContact(contact: Contact): Contact {
    const contacts = this.getContacts();
    const existingIndex = contacts.findIndex((c) => c.id === contact.id);
    let updated: Contact[];
    if (existingIndex >= 0) {
      updated = [...contacts];
      updated[existingIndex] = contact;
      this.addAuditLog('ویرایش طرف‌حساب', `ویرایش اطلاعات ${contact.name}`);
    } else {
      updated = [contact, ...contacts];
      this.addAuditLog('افزودن طرف‌حساب', `تعریف شخص جدید ${contact.name}`);
    }
    saveToStorage(STORAGE_KEYS.CONTACTS, updated);
    return contact;
  }

  deleteContact(contactId: string): boolean {
    const contacts = this.getContacts();
    const target = contacts.find((c) => c.id === contactId);
    const updated = contacts.filter((c) => c.id !== contactId);
    saveToStorage(STORAGE_KEYS.CONTACTS, updated);
    if (target) {
      this.addAuditLog('حذف طرف‌حساب', `حذف طرف‌حساب ${target.name} (${target.code})`);
    }
    return true;
  }

  // Cashboxes & Banks & POS
  getCashboxes(): CashBox[] {
    return loadFromStorage<CashBox[]>(STORAGE_KEYS.CASHBOXES, INITIAL_CASHBOXES);
  }

  saveCashbox(cashbox: CashBox): CashBox {
    const cashboxes = this.getCashboxes();
    const index = cashboxes.findIndex((c) => c.id === cashbox.id);
    let updated: CashBox[];
    if (index >= 0) {
      updated = [...cashboxes];
      updated[index] = cashbox;
      this.addAuditLog('ویرایش صندوق', `ویرایش مشخصات ${cashbox.title}`);
    } else {
      updated = [...cashboxes, cashbox];
      this.addAuditLog('افزودن صندوق', `تعریف صندوق جدید ${cashbox.title}`);
    }
    saveToStorage(STORAGE_KEYS.CASHBOXES, updated);
    return cashbox;
  }

  deleteCashbox(cashboxId: string): boolean {
    const cashboxes = this.getCashboxes();
    const updated = cashboxes.filter((c) => c.id !== cashboxId);
    saveToStorage(STORAGE_KEYS.CASHBOXES, updated);
    return true;
  }

  getBankAccounts(): BankAccount[] {
    return loadFromStorage<BankAccount[]>(STORAGE_KEYS.BANKS, INITIAL_BANK_ACCOUNTS);
  }

  saveBankAccount(bank: BankAccount): BankAccount {
    const banks = this.getBankAccounts();
    const index = banks.findIndex((b) => b.id === bank.id);
    let updated: BankAccount[];
    if (index >= 0) {
      updated = [...banks];
      updated[index] = bank;
      this.addAuditLog('ویرایش حساب بانکی', `ویرایش اطلاعات حساب ${bank.bankName} (${bank.accountNumber})`);
    } else {
      updated = [bank, ...banks];
      this.addAuditLog('افزودن حساب بانکی', `افتتاح و تعریف حساب جدید ${bank.bankName} به شماره ${bank.accountNumber}`);
    }
    saveToStorage(STORAGE_KEYS.BANKS, updated);
    return bank;
  }

  deleteBankAccount(bankId: string): boolean {
    const banks = this.getBankAccounts();
    const target = banks.find((b) => b.id === bankId);
    const updated = banks.filter((b) => b.id !== bankId);
    saveToStorage(STORAGE_KEYS.BANKS, updated);
    if (target) {
      this.addAuditLog('حذف حساب بانکی', `حذف حساب ${target.bankName}`);
    }
    return true;
  }

  getPosTerminals(): PosTerminal[] {
    return loadFromStorage<PosTerminal[]>(STORAGE_KEYS.POS_TERMINALS, INITIAL_POS_TERMINALS);
  }

  savePosTerminal(pos: PosTerminal): PosTerminal {
    const terminals = this.getPosTerminals();
    const index = terminals.findIndex((t) => t.id === pos.id);
    let updated: PosTerminal[];
    if (index >= 0) {
      updated = [...terminals];
      updated[index] = pos;
      this.addAuditLog('ویرایش کارتخوان', `ویرایش پایانه کارتخوان ${pos.name} (${pos.terminalNumber})`);
    } else {
      updated = [pos, ...terminals];
      this.addAuditLog('افزودن کارتخوان', `تعریف کارتخوان جدید ${pos.name} به شماره پایانه ${pos.terminalNumber}`);
    }
    saveToStorage(STORAGE_KEYS.POS_TERMINALS, updated);
    return pos;
  }

  deletePosTerminal(terminalId: string): boolean {
    const terminals = this.getPosTerminals();
    const updated = terminals.filter((t) => t.id !== terminalId);
    saveToStorage(STORAGE_KEYS.POS_TERMINALS, updated);
    return true;
  }

  // Internal Transfer between accounts & cashboxes
  transferFunds(
    fromType: 'bank' | 'cash',
    fromId: string,
    toType: 'bank' | 'cash',
    toId: string,
    amount: number,
    description: string = 'انتقال داخلی وجه'
  ): boolean {
    const banks = this.getBankAccounts();
    const cashboxes = this.getCashboxes();

    let fromTitle = '';
    let toTitle = '';

    // Deduct from source
    if (fromType === 'bank') {
      const srcBank = banks.find((b) => b.id === fromId);
      if (srcBank) {
        srcBank.balance -= amount;
        fromTitle = srcBank.bankName;
      }
    } else {
      const srcCash = cashboxes.find((c) => c.id === fromId);
      if (srcCash) {
        srcCash.balance -= amount;
        fromTitle = srcCash.name;
      }
    }

    // Add to destination
    if (toType === 'bank') {
      const dstBank = banks.find((b) => b.id === toId);
      if (dstBank) {
        dstBank.balance += amount;
        toTitle = dstBank.bankName;
      }
    } else {
      const dstCash = cashboxes.find((c) => c.id === toId);
      if (dstCash) {
        dstCash.balance += amount;
        toTitle = dstCash.name;
      }
    }

    saveToStorage(STORAGE_KEYS.BANKS, banks);
    saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);

    // صدور خودکار سند حسابداری انتقال داخلی
    const docs = this.getAccountingDocs();
    const nextDocNum = docs.length > 0 ? Math.max(...docs.map((d) => Number(d.documentNumber) || 0)) + 1 : 101;
    const transferDoc = generateFundTransferAccountingDocument(nextDocNum, {
      fromTitle: fromTitle || (fromType === 'bank' ? 'بانک' : 'صندوق'),
      fromType,
      toTitle: toTitle || (toType === 'bank' ? 'بانک' : 'صندوق'),
      toType,
      amount,
      description,
      operatorName: 'مدیریت خزانه‌داری',
      date: new Date().toLocaleDateString('fa-IR'),
    });
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, [transferDoc, ...docs]);

    this.addAuditLog(
      'انتقال داخلی وجه',
      `انتقال مبلغ ${amount.toLocaleString()} تومان از ${fromType === 'bank' ? 'بانک' : 'صندوق'} (${fromTitle}) به ${toType === 'bank' ? 'بانک' : 'صندوق'} (${toTitle}) - شرح: ${description}`
    );
    return true;
  }

  // Debts & Credits (نسیه و بدهی‌ها)
  getDebts(): DebtItem[] {
    return loadFromStorage<DebtItem[]>(STORAGE_KEYS.DEBTS, INITIAL_DEBTS);
  }

  saveDebt(debt: DebtItem): DebtItem {
    const debts = this.getDebts();
    const index = debts.findIndex((d) => d.id === debt.id);
    let updated: DebtItem[];
    if (index >= 0) {
      updated = [...debts];
      updated[index] = debt;
      this.addAuditLog('ویرایش نسیه/بدهی', `ویرایش پرونده نسیه #${debt.debtNumber} مربوط به ${debt.contactName}`);
    } else {
      updated = [debt, ...debts];
      this.addAuditLog('ثبت نسیه/بدهی جدید', `ثبت نسیه #${debt.debtNumber} برای ${debt.contactName} به مبلغ ${debt.amountToman.toLocaleString()} تومان با موعد ${debt.dueDate}`);
    }
    saveToStorage(STORAGE_KEYS.DEBTS, updated);
    return debt;
  }

  deleteDebt(debtId: string): boolean {
    const debts = this.getDebts();
    const target = debts.find((d) => d.id === debtId);
    const updated = debts.filter((d) => d.id !== debtId);
    saveToStorage(STORAGE_KEYS.DEBTS, updated);
    if (target) {
      this.addAuditLog('حذف نسیه', `حذف پرونده نسیه #${target.debtNumber}`);
    }
    return true;
  }

  updateDebtStatus(debtId: string, status: DebtStatus): DebtItem | null {
    const debts = this.getDebts();
    const target = debts.find((d) => d.id === debtId);
    if (!target) return null;
    target.status = status;
    saveToStorage(STORAGE_KEYS.DEBTS, debts);
    return target;
  }

  settleDebt(
    debtId: string,
    amountPaidToman: number,
    goldWeightSettled?: number,
    paymentMethod: 'cash' | 'bank' | 'gold' | 'discount' = 'cash',
    targetAccountId?: string,
    notes?: string
  ): DebtItem | null {
    const debts = this.getDebts();
    const target = debts.find((d) => d.id === debtId);
    if (!target) return null;

    target.settledAmountToman = (target.settledAmountToman || 0) + amountPaidToman;
    if (goldWeightSettled) {
      target.settledGoldWeight = (target.settledGoldWeight || 0) + goldWeightSettled;
    }
    if (target.settledAmountToman >= target.amountToman) {
      target.status = 'settled';
    }
    const todayFa = new Date().toLocaleDateString('fa-IR');
    target.settledDate = todayFa;

    let targetAccountTitle = '';

    // If it is a customer debt received into cash or bank, increase the balance
    if (target.type === 'customer_debt' && amountPaidToman > 0) {
      if (paymentMethod === 'cash') {
        const cashboxes = this.getCashboxes();
        if (cashboxes.length > 0) {
          const targetBox = targetAccountId ? cashboxes.find(c => c.id === targetAccountId) || cashboxes[0] : cashboxes[0];
          targetBox.balance = (targetBox.balance || 0) + amountPaidToman;
          targetAccountTitle = targetBox.name;
          saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
        }
      } else if (paymentMethod === 'bank') {
        const bankAccounts = this.getBankAccounts();
        if (bankAccounts.length > 0) {
          const targetBank = targetAccountId ? bankAccounts.find(b => b.id === targetAccountId) || bankAccounts[0] : bankAccounts[0];
          targetBank.balance = (targetBank.balance || 0) + amountPaidToman;
          targetAccountTitle = `${targetBank.bankName} - ${targetBank.accountNumber}`;
          saveToStorage(STORAGE_KEYS.BANKS, bankAccounts);
        }
      }
    } else if (target.type === 'partner_payable' && amountPaidToman > 0) {
      // If we are paying a debt to partner, decrease the cash/bank balance
      if (paymentMethod === 'cash') {
        const cashboxes = this.getCashboxes();
        if (cashboxes.length > 0) {
          const targetBox = targetAccountId ? cashboxes.find(c => c.id === targetAccountId) || cashboxes[0] : cashboxes[0];
          targetBox.balance = Math.max(0, (targetBox.balance || 0) - amountPaidToman);
          targetAccountTitle = targetBox.name;
          saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
        }
      } else if (paymentMethod === 'bank') {
        const bankAccounts = this.getBankAccounts();
        if (bankAccounts.length > 0) {
          const targetBank = targetAccountId ? bankAccounts.find(b => b.id === targetAccountId) || bankAccounts[0] : bankAccounts[0];
          targetBank.balance = Math.max(0, (targetBank.balance || 0) - amountPaidToman);
          targetAccountTitle = `${targetBank.bankName} - ${targetBank.accountNumber}`;
          saveToStorage(STORAGE_KEYS.BANKS, bankAccounts);
        }
      }
    }

    // همگام‌سازی مانده حساب در لیست مخاطبین
    if (target.contactId) {
      const contacts = this.getContacts();
      const contact = contacts.find((c) => c.id === target.contactId);
      if (contact) {
        if (target.type === 'customer_debt') {
          contact.rialBalance = (contact.rialBalance || 0) + amountPaidToman;
          if (goldWeightSettled) {
            contact.goldBalance750 = (contact.goldBalance750 || 0) + goldWeightSettled;
          }
        } else if (target.type === 'partner_payable') {
          contact.rialBalance = (contact.rialBalance || 0) - amountPaidToman;
          if (goldWeightSettled) {
            contact.goldBalance750 = (contact.goldBalance750 || 0) - goldWeightSettled;
          }
        }
        saveToStorage(STORAGE_KEYS.CONTACTS, contacts);
      }
    }

    // Record settlement history item
    const historyItem = {
      id: `set-${Date.now()}`,
      date: todayFa,
      amountToman: amountPaidToman,
      goldWeight750: goldWeightSettled || 0,
      paymentMethod,
      accountTitle: targetAccountTitle || (paymentMethod === 'cash' ? 'صندوق نقدی' : 'حساب بانکی'),
      notes: notes || 'وصول مرحله‌ای نسیه',
      operator: 'مدیریت فروشگاه'
    };
    target.settlementHistory = [historyItem, ...(target.settlementHistory || [])];

    // صدور خودکار سند دوبل حسابداری برای تسویه
    const docs = this.getAccountingDocs();
    const nextDocNum = docs.length > 0 ? Math.max(...docs.map((d) => Number(d.documentNumber) || 0)) + 1 : 101;
    const debtDoc = generateDebtSettlementAccountingDocument(nextDocNum, {
      debtNumber: target.debtNumber,
      contactName: target.contactName,
      type: target.type,
      amountToman: amountPaidToman,
      goldWeight750: goldWeightSettled,
      paymentMethod,
      accountTitle: targetAccountTitle,
      operatorName: 'مدیریت فروشگاه',
      date: todayFa,
      notes,
    });
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, [debtDoc, ...docs]);

    saveToStorage(STORAGE_KEYS.DEBTS, debts);
    this.addAuditLog(
      'تسویه نسیه',
      `وصول و تسویه مبلغ ${amountPaidToman.toLocaleString()} تومان (${paymentMethod === 'cash' ? 'نقدی' : paymentMethod === 'bank' ? 'بانکی' : 'طلایی'}) از پرونده نسیه #${target.debtNumber} (${target.contactName})`
    );
    return target;
  }

  // Checks
  getChecks(): CheckItem[] {
    return loadFromStorage<CheckItem[]>(STORAGE_KEYS.CHECKS, INITIAL_CHECKS);
  }

  saveCheck(check: CheckItem): CheckItem {
    const checks = this.getChecks();
    const existingIndex = checks.findIndex((c) => c.id === check.id);
    let updated: CheckItem[];
    if (existingIndex >= 0) {
      updated = [...checks];
      updated[existingIndex] = check;
      this.addAuditLog('ویرایش چک', `تغییر وضعیت یا مشخصات چک #${check.checkNumber}`);
    } else {
      updated = [check, ...checks];
      this.addAuditLog('ثبت چک جدید', `ثبت چک صیادی #${check.checkNumber} مبلغ ${check.amount.toLocaleString()} تومان`);
    }
    saveToStorage(STORAGE_KEYS.CHECKS, updated);
    return check;
  }

  updateCheckStatus(
    checkId: string, 
    newStatus: CheckStatus, 
    targetBankAccountId?: string,
    targetType: 'bank' | 'cash' = 'bank'
  ): CheckItem | null {
    const checks = this.getChecks();
    const target = checks.find((c) => c.id === checkId);
    if (!target) return null;

    const prevStatus = target.status;
    target.status = newStatus;

    let bankTitle = '';

    // اگر چک قبلاً وصول نبوده و الان وصول می‌شود (Cleared)
    if (prevStatus !== 'cleared' && newStatus === 'cleared') {
      if (target.type === 'receivable') {
        if (targetType === 'cash') {
          const cashboxes = this.getCashboxes();
          if (cashboxes.length > 0) {
            const targetBox = targetBankAccountId ? cashboxes.find(c => c.id === targetBankAccountId) || cashboxes[0] : cashboxes[0];
            targetBox.balance = (targetBox.balance || 0) + target.amount;
            bankTitle = targetBox.name;
            saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
          }
        } else {
          const banks = this.getBankAccounts();
          if (banks.length > 0) {
            const targetBank = targetBankAccountId ? banks.find(b => b.id === targetBankAccountId) || banks[0] : banks[0];
            targetBank.balance = (targetBank.balance || 0) + target.amount;
            bankTitle = `${targetBank.bankName} - ${targetBank.accountNumber}`;
            saveToStorage(STORAGE_KEYS.BANKS, banks);
          }
        }

        // صدور سند حسابداری وصول چک
        const docs = this.getAccountingDocs();
        const nextDocNum = docs.length > 0 ? Math.max(...docs.map((d) => Number(d.documentNumber) || 0)) + 1 : 101;
        const checkDoc = generateCheckClearAccountingDocument(nextDocNum, {
          checkNumber: target.checkNumber,
          sayadId: target.sayadId,
          type: 'receivable',
          amount: target.amount,
          bankTitle: bankTitle || 'حساب پیش‌فرض',
          operatorName: 'مدیریت خزانه‌داری',
          date: new Date().toLocaleDateString('fa-IR'),
        });
        saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, [checkDoc, ...docs]);
      } else if (target.type === 'payable') {
        const banks = this.getBankAccounts();
        if (banks.length > 0) {
          const targetBank = targetBankAccountId ? banks.find(b => b.id === targetBankAccountId) || banks[0] : banks[0];
          targetBank.balance = Math.max(0, (targetBank.balance || 0) - target.amount);
          bankTitle = `${targetBank.bankName} - ${targetBank.accountNumber}`;
          saveToStorage(STORAGE_KEYS.BANKS, banks);
        }

        const docs = this.getAccountingDocs();
        const nextDocNum = docs.length > 0 ? Math.max(...docs.map((d) => Number(d.documentNumber) || 0)) + 1 : 101;
        const checkDoc = generateCheckClearAccountingDocument(nextDocNum, {
          checkNumber: target.checkNumber,
          sayadId: target.sayadId,
          type: 'payable',
          amount: target.amount,
          bankTitle: bankTitle || 'حساب بانک اصلی',
          operatorName: 'مدیریت خزانه‌داری',
          date: new Date().toLocaleDateString('fa-IR'),
        });
        saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, [checkDoc, ...docs]);
      }
    }

    saveToStorage(STORAGE_KEYS.CHECKS, checks);
    this.addAuditLog('تغییر وضعیت چک', `وضعیت چک صیادی #${target.checkNumber} به ${newStatus === 'cleared' ? 'وصول‌شده' : newStatus === 'bounced' ? 'برگشتی' : newStatus} تغییر یافت`);
    return target;
  }

  deleteCheck(checkId: string): boolean {
    const checks = this.getChecks();
    const target = checks.find((c) => c.id === checkId);
    if (!target) return false;
    const updated = checks.filter((c) => c.id !== checkId);
    saveToStorage(STORAGE_KEYS.CHECKS, updated);
    this.addAuditLog('حذف چک', `حذف چک صیادی #${target.checkNumber} به مبلغ ${target.amount.toLocaleString()} تومان`);
    return true;
  }

  // Calendar Tasks (Shamsi Schedule & Special Jobs)
  getCalendarTasks(): PersianCalendarTask[] {
    return loadFromStorage<PersianCalendarTask[]>(STORAGE_KEYS.CALENDAR_TASKS, INITIAL_CALENDAR_TASKS);
  }

  saveCalendarTask(task: Omit<PersianCalendarTask, 'id' | 'createdAt'>): PersianCalendarTask {
    const tasks = this.getCalendarTasks();
    const newTask: PersianCalendarTask = {
      ...task,
      id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newTask, ...tasks];
    saveToStorage(STORAGE_KEYS.CALENDAR_TASKS, updated);
    this.addAuditLog('ثبت کار در تقویم', `ثبت رویداد "${newTask.title}" برای تاریخ ${newTask.date}`);
    return newTask;
  }

  toggleCalendarTask(taskId: string): PersianCalendarTask | null {
    const tasks = this.getCalendarTasks();
    const target = tasks.find(t => t.id === taskId);
    if (!target) return null;
    target.isCompleted = !target.isCompleted;
    saveToStorage(STORAGE_KEYS.CALENDAR_TASKS, tasks);
    this.addAuditLog('بروزرسانی کار تقویم', `تغییر وضعیت کار "${target.title}" به ${target.isCompleted ? 'تکمیل‌شده' : 'در دست اقدام'}`);
    return target;
  }

  deleteCalendarTask(taskId: string): boolean {
    const tasks = this.getCalendarTasks();
    const target = tasks.find(t => t.id === taskId);
    if (!target) return false;
    const updated = tasks.filter(t => t.id !== taskId);
    saveToStorage(STORAGE_KEYS.CALENDAR_TASKS, updated);
    this.addAuditLog('حذف کار از تقویم', `حذف کار "${target.title}" از تاریخ ${target.date}`);
    return true;
  }

  // Sale Invoices (Atomic Flow)
  getInvoices(): SaleInvoice[] {
    return loadFromStorage<SaleInvoice[]>(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
  }

  issueSaleInvoice(invoice: SaleInvoice, operator: string = 'کاربر سیستم'): SaleInvoice {
    const invoices = this.getInvoices();
    const products = this.getProducts();
    const cashboxes = this.getCashboxes();
    const bankAccounts = this.getBankAccounts();
    const contacts = this.getContacts();

    // ۱. ثبت فاکتور
    const updatedInvoices = [invoice, ...invoices];
    saveToStorage(STORAGE_KEYS.INVOICES, updatedInvoices);

    // ۲. کاهش موجودی کالاها
    const itemProductIds = invoice.items.map((it) => it.productId);
    const updatedProducts = products.map((p) => {
      if (itemProductIds.includes(p.id)) {
        return { ...p, status: 'sold' as const };
      }
      return p;
    });

    // ورود طلای کهنه تعویضی به انبار (در صورت وجود)
    if (invoice.tradeIns && invoice.tradeIns.length > 0) {
      invoice.tradeIns.forEach((trd, index) => {
        const scrapProduct: Product = {
          id: `scrap-${invoice.id}-${index}`,
          sku: `SCRAP-${Date.now().toString().slice(-5)}-${index + 1}`,
          barcode: `62699${Date.now().toString().slice(-5)}`,
          name: `طلای کهنه تعویضی (${trd.description})`,
          category: 'melted_gold',
          goldType: 'scrap',
          weight: trd.weight,
          stoneWeight: 0,
          netGoldWeight: trd.weight,
          purity: trd.purity,
          makingFee: 0,
          makingFeeType: 'percent',
          profitPercent: 0,
          taxPercent: 0,
          purchasePrice: trd.totalValue,
          salePrice: trd.totalValue,
          status: 'available',
          location: 'گاوصندوق طلای متفرقه و کهنه',
          createdAt: invoice.issueDate,
          updatedAt: invoice.issueDate,
        };
        updatedProducts.unshift(scrapProduct);
      });
    }
    saveToStorage(STORAGE_KEYS.PRODUCTS, updatedProducts);

    // ۳. بروزرسانی مبالغ نقد و بانک
    const posTerminals = this.getPosTerminals();
    invoice.payments.forEach((pay) => {
      if (pay.type === 'cash' && cashboxes.length > 0) {
        const targetBox = pay.cashBoxId 
          ? (cashboxes.find((c) => c.id === pay.cashBoxId) || cashboxes[0])
          : cashboxes[0];
        targetBox.balance = (targetBox.balance || 0) + pay.amount;
      } else if (pay.type === 'pos') {
        let bankId = pay.bankAccountId;
        if (!bankId && pay.posTerminalId) {
          const terminal = posTerminals.find((t) => t.id === pay.posTerminalId);
          if (terminal) {
            bankId = terminal.bankAccountId;
          }
        }
        if (bankId) {
          const bank = bankAccounts.find((b) => b.id === bankId);
          if (bank) {
            bank.balance = (bank.balance || 0) + pay.amount;
          }
        } else if (bankAccounts.length > 0) {
          bankAccounts[0].balance = (bankAccounts[0].balance || 0) + pay.amount;
        }
      } else if (pay.type === 'check' && pay.checkNumber) {
        const newCheck: CheckItem = {
          id: `chk-sale-${invoice.id}-${pay.id}`,
          type: 'receivable',
          checkNumber: pay.checkNumber,
          sayadId: pay.referenceId || '---',
          bankName: pay.bankAccountTitle || 'بانک مشتری',
          amount: pay.amount,
          dueDate: pay.checkDueDate || invoice.issueDate,
          issuerName: invoice.contactName,
          recipientName: 'طلافروشی حاجی‌زاده',
          contactId: invoice.contactId,
          status: 'received',
          invoiceId: invoice.id,
          createdAt: invoice.issueDate,
        };
        this.saveCheck(newCheck);
      }
    });
    saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
    saveToStorage(STORAGE_KEYS.BANKS, bankAccounts);

    // ۴. بروزرسانی مانده حساب مشتری
    if (invoice.contactId) {
      const contact = contacts.find((c) => c.id === invoice.contactId);
      if (contact) {
        contact.totalPurchases += invoice.finalPayable;
        if (invoice.remainingBalance > 0) {
          contact.rialBalance -= invoice.remainingBalance; // بدهکارتر می‌شود
        }
        saveToStorage(STORAGE_KEYS.CONTACTS, contacts);
      }
    }

    // ۵. صدور خودکار سند حسابداری دوبل
    const docs = this.getAccountingDocs();
    const nextDocNum = docs.length > 0 ? Math.max(...docs.map((d) => Number(d.documentNumber) || 0)) + 1 : 101;
    const newDoc = generateSaleAccountingDocument(nextDocNum, invoice, operator);
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, [newDoc, ...docs]);

    this.addAuditLog('صدور فاکتور فروش', `صدور فاکتور #${invoice.invoiceNumber} به مبلغ ${invoice.finalPayable.toLocaleString()} تومان برای ${invoice.contactName}`);
    return invoice;
  }

  updateInvoice(invoice: SaleInvoice): SaleInvoice {
    const invoices = this.getInvoices();
    const index = invoices.findIndex((inv) => inv.id === invoice.id);
    if (index >= 0) {
      invoices[index] = invoice;
      saveToStorage(STORAGE_KEYS.INVOICES, invoices);
      this.addAuditLog('ویرایش فاکتور', `ویرایش مشخصات فاکتور #${invoice.invoiceNumber}`);
    }
    return invoice;
  }

  addSettlementPaymentToInvoice(
    invoiceId: string,
    newPayment: PaymentEntry,
    operator: string = 'کاربر سیستم'
  ): SaleInvoice | null {
    const invoices = this.getInvoices();
    const targetInvoice = invoices.find((inv) => inv.id === invoiceId);
    if (!targetInvoice) return null;

    const cashboxes = this.getCashboxes();
    const bankAccounts = this.getBankAccounts();
    const posTerminals = this.getPosTerminals();
    const contacts = this.getContacts();

    // 1. Update Payment List & Amounts
    targetInvoice.payments = [...targetInvoice.payments, newPayment];
    targetInvoice.paidAmount = targetInvoice.payments.reduce((sum, p) => sum + p.amount, 0);
    targetInvoice.remainingBalance = Math.max(0, targetInvoice.finalPayable - targetInvoice.paidAmount);
    
    if (targetInvoice.remainingBalance === 0) {
      targetInvoice.status = 'completed';
    }

    // Update gold weight equivalent if remaining
    if (targetInvoice.goldRate18k > 0) {
      targetInvoice.remainingBalanceGoldWeight = Number((targetInvoice.remainingBalance / targetInvoice.goldRate18k).toFixed(3));
    }

    // 2. Process Cash / Bank / Check deposit
    if (newPayment.type === 'cash' && cashboxes.length > 0) {
      const targetBox = newPayment.cashBoxId
        ? (cashboxes.find((c) => c.id === newPayment.cashBoxId) || cashboxes[0])
        : cashboxes[0];
      targetBox.balance = (targetBox.balance || 0) + newPayment.amount;
      saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
    } else if (newPayment.type === 'pos') {
      let bankId = newPayment.bankAccountId;
      if (!bankId && newPayment.posTerminalId) {
        const terminal = posTerminals.find((t) => t.id === newPayment.posTerminalId);
        if (terminal) bankId = terminal.bankAccountId;
      }
      if (bankId) {
        const bank = bankAccounts.find((b) => b.id === bankId);
        if (bank) bank.balance = (bank.balance || 0) + newPayment.amount;
      } else if (bankAccounts.length > 0) {
        bankAccounts[0].balance = (bankAccounts[0].balance || 0) + newPayment.amount;
      }
      saveToStorage(STORAGE_KEYS.BANKS, bankAccounts);
    } else if (newPayment.type === 'check' && newPayment.checkNumber) {
      const newCheck: CheckItem = {
        id: `chk-settle-${targetInvoice.id}-${Date.now()}`,
        type: 'receivable',
        checkNumber: newPayment.checkNumber,
        sayadId: newPayment.referenceId || '---',
        bankName: newPayment.bankAccountTitle || 'بانک مشتری',
        amount: newPayment.amount,
        dueDate: newPayment.checkDueDate || targetInvoice.issueDate,
        issuerName: targetInvoice.contactName,
        recipientName: 'طلافروشی حاجی‌زاده',
        contactId: targetInvoice.contactId,
        status: 'received',
        invoiceId: targetInvoice.id,
        createdAt: new Date().toLocaleDateString('fa-IR'),
      };
      this.saveCheck(newCheck);
    }

    // 3. Update Customer balance
    if (targetInvoice.contactId) {
      const contact = contacts.find((c) => c.id === targetInvoice.contactId);
      if (contact) {
        contact.rialBalance += newPayment.amount; // بدهی‌اش کم می‌شود (به سمت صفر یا مثبت)
        saveToStorage(STORAGE_KEYS.CONTACTS, contacts);
      }
    }

    // 4. Issue Accounting Document
    const docs = this.getAccountingDocs();
    const nextDocNum = docs.length > 0 ? Math.max(...docs.map((d) => Number(d.documentNumber) || 0)) + 1 : 101;
    
    let destTitle = 'صندوق یا بانک';
    let destAccountCode = '10101';
    if (newPayment.type === 'cash') {
      destTitle = `صندوق ${newPayment.cashBoxTitle || 'اصلی'}`;
      destAccountCode = '10101';
    } else if (newPayment.type === 'pos') {
      destTitle = newPayment.posTerminalTitle ? `کارت‌خوان ${newPayment.posTerminalTitle}` : (newPayment.bankAccountTitle || 'بانک');
      destAccountCode = '10201';
    } else if (newPayment.type === 'check') {
      destTitle = `چک صیادی #${newPayment.checkNumber}`;
      destAccountCode = '10301';
    }

    const settleDoc = {
      id: `doc-settle-${targetInvoice.id}-${Date.now()}`,
      documentNumber: nextDocNum,
      date: new Date().toLocaleDateString('fa-IR'),
      referenceType: 'sale' as const,
      referenceId: targetInvoice.id,
      description: `دریافت وجه تسویه فاکتور #${targetInvoice.invoiceNumber} - مشتری: ${targetInvoice.contactName} (${destTitle})`,
      entries: [
        {
          accountId: destAccountCode,
          accountCode: destAccountCode,
          accountTitle: destTitle,
          debtorRial: newPayment.amount,
          creditorRial: 0,
          description: `دریافت وجه تسویه فاکتور #${targetInvoice.invoiceNumber}`,
        },
        {
          accountId: '10401',
          accountCode: '10401',
          accountTitle: `حساب‌های دریافتنی - ${targetInvoice.contactName}`,
          debtorRial: 0,
          creditorRial: newPayment.amount,
          description: `تسویه بدهی فاکتور #${targetInvoice.invoiceNumber}`,
        }
      ],
      totalDebtor: newPayment.amount,
      totalCreditor: newPayment.amount,
      isBalanced: true,
      operatorName: operator,
      createdAt: new Date().toISOString(),
    };
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, [settleDoc, ...docs]);

    // Save Invoices
    saveToStorage(STORAGE_KEYS.INVOICES, invoices);

    this.addAuditLog(
      'تسویه و دریافت وجه فاکتور',
      `ثبت دریافت مبلغ ${newPayment.amount.toLocaleString()} تومان برای تسویه مانده فاکتور #${targetInvoice.invoiceNumber} (${targetInvoice.contactName})`
    );

    return targetInvoice;
  }

  deleteInvoice(invoiceId: string): boolean {
    const invoices = this.getInvoices();
    const target = invoices.find((inv) => inv.id === invoiceId);
    if (!target) return false;

    // ۱. بازگرداندن اقلام فروخته‌شده به ویترین و حذف طلای کهنه تعویضی
    const itemProductIds = target.items.map((it) => it.productId);
    const products = this.getProducts();
    const updatedProducts = products
      .filter((p) => !p.id.startsWith(`scrap-tradein-${target.id}`))
      .map((p) => {
        if (itemProductIds.includes(p.id)) {
          return { ...p, status: 'available' as const };
        }
        return p;
      });
    saveToStorage(STORAGE_KEYS.PRODUCTS, updatedProducts);

    // ۲. کسر مبالغ پرداخت‌شده از صندوق و بانک‌ها
    const cashboxes = this.getCashboxes();
    const bankAccounts = this.getBankAccounts();
    const posTerminals = this.getPosTerminals();

    target.payments.forEach((pay) => {
      if (pay.type === 'cash' && cashboxes.length > 0) {
        const box = pay.cashBoxId ? (cashboxes.find(c => c.id === pay.cashBoxId) || cashboxes[0]) : cashboxes[0];
        box.balance = Math.max(0, (box.balance || 0) - pay.amount);
      } else if (pay.type === 'pos') {
        let bankId = pay.bankAccountId;
        if (!bankId && pay.posTerminalId) {
          const term = posTerminals.find(t => t.id === pay.posTerminalId);
          if (term) bankId = term.bankAccountId;
        }
        const bank = bankId ? (bankAccounts.find(b => b.id === bankId) || bankAccounts[0]) : bankAccounts[0];
        if (bank) {
          bank.balance = Math.max(0, (bank.balance || 0) - pay.amount);
        }
      } else if (pay.type === 'check') {
        // حذف چک ثبت‌شده دریافتی مربوط به این فاکتور
        const checks = this.getChecks();
        const updatedChecks = checks.filter(c => c.invoiceId !== invoiceId && !c.id.startsWith(`chk-sale-${invoiceId}`));
        saveToStorage(STORAGE_KEYS.CHECKS, updatedChecks);
      }
    });
    saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
    saveToStorage(STORAGE_KEYS.BANKS, bankAccounts);

    // ۳. برگشت مانده حساب مشتری و حذف پرونده نسیه مرتبط
    if (target.contactId) {
      const contacts = this.getContacts();
      const contact = contacts.find((c) => c.id === target.contactId);
      if (contact) {
        contact.totalPurchases = Math.max(0, (contact.totalPurchases || 0) - target.finalPayable);
        if (target.remainingBalance > 0) {
          contact.rialBalance = (contact.rialBalance || 0) + target.remainingBalance;
        }
        saveToStorage(STORAGE_KEYS.CONTACTS, contacts);
      }

      // حذف پرونده نسیه فاکتور
      const debts = this.getDebts();
      const updatedDebts = debts.filter(d => d.id !== `debt-inv-${invoiceId}` && !d.description?.includes(`#${target.invoiceNumber}`));
      saveToStorage(STORAGE_KEYS.DEBTS, updatedDebts);
    }

    // ۴. حذف سند حسابداری فاکتور
    const docs = this.getAccountingDocs();
    const updatedDocs = docs.filter((d) => d.referenceId !== invoiceId);
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, updatedDocs);

    // ۵. حذف خود فاکتور
    const updatedInvoices = invoices.filter((inv) => inv.id !== invoiceId);
    saveToStorage(STORAGE_KEYS.INVOICES, updatedInvoices);

    this.addAuditLog('حذف فاکتور فروش', `ابطال و حذف کامل فاکتور #${target.invoiceNumber} و برگشت تراز مالی و موجودی‌ها`);
    return true;
  }

  // Purchases
  getPurchases(): PurchaseInvoice[] {
    return loadFromStorage<PurchaseInvoice[]>(STORAGE_KEYS.PURCHASES, []);
  }

  savePurchase(purchase: PurchaseInvoice, customNewProducts?: Product[]): PurchaseInvoice {
    const purchases = this.getPurchases();
    const updatedPurchases = [purchase, ...purchases];
    saveToStorage(STORAGE_KEYS.PURCHASES, updatedPurchases);

    // ۱. افزودن اقلام با مشخصات کامل به انبار دارایی
    const products = this.getProducts();
    const addedProducts: Product[] = [];

    if (customNewProducts && customNewProducts.length > 0) {
      customNewProducts.forEach(prod => {
        addedProducts.push({
          ...prod,
          purchaseInvoiceId: purchase.id,
          supplierId: purchase.supplierId,
          supplierName: purchase.supplierName,
        });
      });
    } else {
      purchase.items.forEach((it, idx) => {
        let cat: any = 'melted_gold';
        let gType: any = 'melted';

        if (it.category === 'manufactured') {
          cat = 'necklace';
          gType = 'manufactured';
        } else if (it.category === 'scrap') {
          cat = 'melted_gold';
          gType = 'scrap';
        } else if (it.category === 'bullion') {
          cat = 'bullion';
          gType = 'bullion';
        } else if (it.category === 'coin') {
          cat = 'coin';
          gType = 'coin';
        } else if (it.category === 'currency') {
          cat = 'currency';
          gType = 'currency';
        } else if (it.category === 'gemstone') {
          cat = 'gemstone';
          gType = 'gemstone';
        } else if (it.category === 'silver') {
          cat = 'silver';
          gType = 'silver';
        }

        const isCurrency = it.category === 'currency';
        const isGemstone = it.category === 'gemstone';
        const isCoin = it.category === 'coin';
        const isBullion = it.category === 'bullion';
        const isSilver = it.category === 'silver';

        const newProduct: Product = {
          id: `purch-prod-${purchase.id}-${idx}`,
          sku: `PURCH-${Date.now().toString().slice(-4)}-${idx + 1}`,
          barcode: `62688${Date.now().toString().slice(-5)}${idx}`,
          name: it.title,
          category: cat,
          goldType: gType,
          weight: isCurrency ? 0 : (isGemstone ? (it.caratWeight ? it.caratWeight * 0.2 : 0) : (it.weight || 0)),
          stoneWeight: isGemstone ? (it.caratWeight ? it.caratWeight * 0.2 : 0) : 0,
          netGoldWeight: (isCurrency || isGemstone) ? 0 : (it.equivalent750Weight || it.weight || 0),
          purity: (isCurrency || isGemstone) ? undefined : (it.purity || (isSilver ? 925 : isBullion ? 999.9 : isCoin ? 900 : 750)),
          equivalent750Weight: (isCurrency || isGemstone || isSilver) ? 0 : (it.equivalent750Weight || 0),
          quantity: isCurrency ? (it.quantity || 100) : isCoin ? (it.quantity || 1) : 1,
          unit: isCurrency ? (it.currencyType || 'واحد') : isGemstone ? 'قیراط' : isCoin ? 'قطعه' : 'گرم',
          currencyType: it.currencyType,
          exchangeRate: it.exchangeRate,
          stoneDetails: isGemstone ? {
            stoneType: it.stoneType || 'برلیان',
            caratWeight: it.caratWeight || 0,
            certificateNumber: it.certificateNumber,
          } : undefined,
          assayCode: it.assayCode,
          laboratoryName: it.laboratoryName,
          brand: it.brand,
          serialNumber: it.serialNumber,
          coinType: isCoin ? it.title : undefined,
          makingFee: 0,
          makingFeeType: 'percent',
          profitPercent: isCurrency ? 1 : 1.5,
          taxPercent: 0,
          purchasePrice: it.totalAmount,
          salePrice: Math.round(it.totalAmount * (isCurrency ? 1.01 : 1.02)),
          status: 'available',
          location: it.location || (isCurrency ? 'گاوصندوق ارزی' : it.category === 'melted' ? 'گاوصندوق آب‌شده' : 'گاوصندوق مرکزی'),
          supplierId: purchase.supplierId,
          supplierName: purchase.supplierName,
          purchaseInvoiceId: purchase.id,
          createdAt: purchase.issueDate,
          updatedAt: purchase.issueDate,
        };
        addedProducts.push(newProduct);
      });
    }

    saveToStorage(STORAGE_KEYS.PRODUCTS, [...addedProducts, ...products]);

    // ۲. کسر پرداخت‌های نقدی و بانکی از صندوق‌ها و حساب‌های بانکی
    const cashboxes = this.getCashboxes();
    const banks = this.getBankAccounts();

    purchase.payments.forEach((pay) => {
      if (pay.type === 'cash' && cashboxes.length > 0) {
        const box = pay.cashBoxId ? (cashboxes.find(c => c.id === pay.cashBoxId) || cashboxes[0]) : cashboxes[0];
        box.balance = Math.max(0, box.balance - pay.amount);
      } else if (pay.type === 'pos' && pay.bankAccountId) {
        const bank = banks.find((b) => b.id === pay.bankAccountId);
        if (bank) {
          bank.balance = Math.max(0, bank.balance - pay.amount);
        }
      }
    });
    saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
    saveToStorage(STORAGE_KEYS.BANKS, banks);

    // ۳. بروزرسانی مانده حساب تأمین‌کننده / فروشنده و ایجاد رکورد بستانکاری
    if (purchase.supplierId && purchase.supplierId !== 'temp') {
      const contacts = this.getContacts();
      const contact = contacts.find((c) => c.id === purchase.supplierId);
      if (contact) {
        contact.totalSales = (contact.totalSales || 0) + purchase.totalAmount;
        if (purchase.remainingAmount > 0) {
          contact.rialBalance = (contact.rialBalance || 0) + purchase.remainingAmount; // بستانکار می‌شود
        }
        saveToStorage(STORAGE_KEYS.CONTACTS, contacts);
      }

      // در صورت وجود باقیمانده طلب، ثبت خودکار در پرونده‌های بدهی و نسیه (بدهی به همکار)
      if (purchase.remainingAmount > 0) {
        const debts = this.getDebts();
        const newDebt: DebtItem = {
          id: `debt-pur-${purchase.id}`,
          debtNumber: `PAY-${Date.now().toString().slice(-5)}`,
          contactId: purchase.supplierId,
          contactName: purchase.supplierName,
          contactPhone: purchase.supplierPhone,
          type: 'partner_payable',
          amountToman: purchase.remainingAmount,
          goldWeight750: purchase.totalEquivalent750,
          goldRateAtRegistration: purchase.goldRate18k || 19040000,
          registrationDate: purchase.issueDate,
          dueDate: purchase.issueDate,
          status: 'active',
          description: `مانده پرداخت‌نشده فاکتور خرید #${purchase.invoiceNumber}`,
          createdAt: purchase.createdAt || new Date().toISOString(),
        };
        saveToStorage(STORAGE_KEYS.DEBTS, [newDebt, ...debts]);
      }
    }

    // ۴. صدور خودکار سند حسابداری دوبل تراز
    const docs = this.getAccountingDocs();
    const nextDocNum = docs.length > 0 ? Math.max(...docs.map((d) => Number(d.documentNumber) || 0)) + 1 : 101;
    const newDoc = generatePurchaseAccountingDocument(nextDocNum, purchase, purchase.operatorName || 'محمدمهدی حاجی‌زاده');
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, [newDoc, ...docs]);

    this.addAuditLog('ثبت فاکتور خرید طلا', `خرید طلا فاکتور #${purchase.invoiceNumber} به وزن ${purchase.totalWeight} گرم از ${purchase.supplierName}`);
    return purchase;
  }

  deletePurchase(purchaseId: string): boolean {
    const purchases = this.getPurchases();
    const target = purchases.find((p) => p.id === purchaseId);
    if (!target) return false;

    // ۱. حذف اقلام خریداری‌شده از انبار
    const products = this.getProducts();
    const updatedProducts = products.filter((p) => {
      if (p.purchaseInvoiceId === purchaseId) return false;
      if (p.id.startsWith(`purch-prod-${purchaseId}`)) return false;
      if (p.id.startsWith(`prod-purch-${purchaseId}`)) return false;
      return true;
    });
    saveToStorage(STORAGE_KEYS.PRODUCTS, updatedProducts);

    // ۲. بازگرداندن مبالغ پرداخت‌شده به صندوق و بانک‌ها
    const cashboxes = this.getCashboxes();
    const banks = this.getBankAccounts();
    target.payments.forEach((pay) => {
      if (pay.type === 'cash' && cashboxes.length > 0) {
        cashboxes[0].balance += pay.amount;
      } else if (pay.type === 'pos' && pay.bankAccountId) {
        const bank = banks.find((b) => b.id === pay.bankAccountId);
        if (bank) {
          bank.balance += pay.amount;
        }
      }
    });
    saveToStorage(STORAGE_KEYS.CASHBOXES, cashboxes);
    saveToStorage(STORAGE_KEYS.BANKS, banks);

    // ۳. برگشت مانده حساب فروشنده و حذف رکورد بدهی مرتبط
    if (target.supplierId && target.supplierId !== 'temp') {
      const contacts = this.getContacts();
      const contact = contacts.find((c) => c.id === target.supplierId);
      if (contact) {
        contact.totalSales = Math.max(0, (contact.totalSales || 0) - target.totalAmount);
        if (target.remainingAmount > 0) {
          contact.rialBalance = Math.max(0, (contact.rialBalance || 0) - target.remainingAmount);
        }
        saveToStorage(STORAGE_KEYS.CONTACTS, contacts);
      }

      const debts = this.getDebts();
      const updatedDebts = debts.filter((d) => d.id !== `debt-pur-${target.id}`);
      saveToStorage(STORAGE_KEYS.DEBTS, updatedDebts);
    }

    // ۴. حذف سند حسابداری مرتبط
    const docs = this.getAccountingDocs();
    const updatedDocs = docs.filter((d) => d.referenceId !== purchaseId);
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, updatedDocs);

    // ۵. حذف فاکتور خرید
    const updatedPurchases = purchases.filter((p) => p.id !== purchaseId);
    saveToStorage(STORAGE_KEYS.PURCHASES, updatedPurchases);

    this.addAuditLog('ابطال و حذف فاکتور خرید', `حذف فاکتور خرید #${target.invoiceNumber} و کسر اقلام از انبار`);
    return true;
  }

  // Workshop orders
  getWorkshopOrders(): WorkshopOrder[] {
    return loadFromStorage<WorkshopOrder[]>(STORAGE_KEYS.WORKSHOPS, INITIAL_WORKSHOP_ORDERS);
  }

  saveWorkshopOrder(order: WorkshopOrder): WorkshopOrder {
    const orders = this.getWorkshopOrders();
    const existingIndex = orders.findIndex((o) => o.id === order.id);
    let updated: WorkshopOrder[];
    if (existingIndex >= 0) {
      updated = [...orders];
      updated[existingIndex] = order;
      this.addAuditLog('ویرایش سفارش کارگاه', `ویرایش سفارش #${order.orderNumber}`);
    } else {
      updated = [order, ...orders];
      this.addAuditLog('ثبت سفارش کارگاه', `ارسال ${order.initialRawGoldWeight} گرم طلا به ${order.workshopName}`);
    }
    saveToStorage(STORAGE_KEYS.WORKSHOPS, updated);
    return order;
  }

  deleteWorkshopOrder(orderId: string): boolean {
    const orders = this.getWorkshopOrders();
    const target = orders.find((o) => o.id === orderId);
    const updated = orders.filter((o) => o.id !== orderId);
    saveToStorage(STORAGE_KEYS.WORKSHOPS, updated);
    if (target) {
      this.addAuditLog('حذف سفارش کارگاه', `حذف سفارش ساخت #${target.orderNumber} مربوط به کارگاه ${target.workshopName}`);
    }
    return true;
  }

  // Accounting Documents
  getAccountingDocs(): AccountingDocument[] {
    return loadFromStorage<AccountingDocument[]>(STORAGE_KEYS.ACCOUNTING_DOCS, []);
  }

  saveAccountingDoc(doc: AccountingDocument): AccountingDocument {
    const docs = this.getAccountingDocs();
    const existingIndex = docs.findIndex((d) => d.id === doc.id);
    let updated: AccountingDocument[];
    if (existingIndex >= 0) {
      updated = [...docs];
      updated[existingIndex] = doc;
      this.addAuditLog('ویرایش سند حسابداری', `ویرایش سند شماره #${doc.documentNumber}`);
    } else {
      updated = [doc, ...docs];
      this.addAuditLog('ثبت سند حسابداری', `ثبت سند #${doc.documentNumber} - ${doc.description}`);
    }
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, updated);
    return doc;
  }

  deleteAccountingDoc(docId: string): boolean {
    const docs = this.getAccountingDocs();
    const target = docs.find((d) => d.id === docId);
    if (!target) return false;
    const updated = docs.filter((d) => d.id !== docId);
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, updated);
    this.addAuditLog('حذف سند حسابداری', `حذف سند حسابداری #${target.documentNumber} (${target.description})`);
    return true;
  }

  // Audit Logs
  getAuditLogs(): AuditLog[] {
    return loadFromStorage<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, [
      {
        id: 'log-1',
        timestamp: 'امروز ۱۴:۳۰:۰۰',
        user: 'مدیریت طلافروشی',
        action: 'راه‌اندازی سیستم',
        entity: 'سیستم',
        entityId: 'SYS-INIT',
        details: 'بارگذاری اولیه بانک داده‌های نرم‌افزار حسابداری طلافروشی حاجی‌زاده',
      },
    ]);
  }

  addAuditLog(action: string, details: string, user: string = 'مدیریت طلافروشی'): void {
    const logs = this.getAuditLogs();
    const now = new Date();
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: `${now.toLocaleDateString('fa-IR')} ${now.toLocaleTimeString('fa-IR')}`,
      user,
      action,
      entity: 'عملیات مالی',
      entityId: `ACT-${Date.now().toString().slice(-4)}`,
      details,
    };
    saveToStorage(STORAGE_KEYS.AUDIT_LOGS, [newLog, ...logs.slice(0, 200)]);
  }

  // Settings
  getSettings(): AppSettings {
    const loaded = loadFromStorage<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...loaded };
  }

  saveSettings(settings: AppSettings): AppSettings {
    saveToStorage(STORAGE_KEYS.SETTINGS, settings);
    this.addAuditLog('تنظیمات', 'بروزرسانی مشخصات فروشگاه و تنظیمات محاسباتی');
    return settings;
  }

  // Trays & Showcase Audits
  getTrays(): TrayDefinition[] {
    return loadFromStorage<TrayDefinition[]>(STORAGE_KEYS.TRAYS, INITIAL_TRAYS);
  }

  saveTray(tray: TrayDefinition): TrayDefinition[] {
    const list = this.getTrays();
    const idx = list.findIndex(t => t.id === tray.id);
    if (idx >= 0) {
      list[idx] = tray;
    } else {
      list.push(tray);
    }
    saveToStorage(STORAGE_KEYS.TRAYS, list);
    this.addAuditLog('مدیریت سینی‌ها', `سینی "${tray.name}" ذخیره شد.`);
    return list;
  }

  deleteTray(id: string): TrayDefinition[] {
    const list = this.getTrays().filter(t => t.id !== id);
    saveToStorage(STORAGE_KEYS.TRAYS, list);
    this.addAuditLog('مدیریت سینی‌ها', `سینی با شناسه ${id} حذف شد.`);
    return list;
  }

  getTrayAudits(): TrayAuditSession[] {
    return loadFromStorage<TrayAuditSession[]>(STORAGE_KEYS.TRAY_AUDITS, INITIAL_TRAY_AUDITS);
  }

  saveTrayAudit(audit: TrayAuditSession): TrayAuditSession[] {
    const list = this.getTrayAudits();
    const idx = list.findIndex(a => a.id === audit.id);
    if (idx >= 0) {
      list[idx] = audit;
    } else {
      list.unshift(audit);
    }
    saveToStorage(STORAGE_KEYS.TRAY_AUDITS, list);
    this.addAuditLog('انبارگردانی سینی ویترین', `انبارگردانی سینی "${audit.trayName}" با نتیجه ${audit.status === 'balanced' ? 'تراز' : audit.status === 'shortage' ? 'کسری' : 'اضافه'} ثبت شد.`);
    return list;
  }

  deleteTrayAudit(id: string): TrayAuditSession[] {
    const list = this.getTrayAudits().filter(a => a.id !== id);
    saveToStorage(STORAGE_KEYS.TRAY_AUDITS, list);
    return list;
  }

  // Colleague Dual Ledger Transactions (حساب دفتری دوگانه همکاران و کیفی‌ها)
  getColleagueTransactions(): ColleagueLedgerTransaction[] {
    return loadFromStorage<ColleagueLedgerTransaction[]>(
      STORAGE_KEYS.COLLEAGUE_TRANSACTIONS, 
      INITIAL_COLLEAGUE_TRANSACTIONS
    );
  }

  saveColleagueTransaction(tx: ColleagueLedgerTransaction): ColleagueLedgerTransaction[] {
    const list = this.getColleagueTransactions();
    const idx = list.findIndex(item => item.id === tx.id);
    if (idx >= 0) {
      list[idx] = tx;
    } else {
      list.unshift(tx);
    }
    saveToStorage(STORAGE_KEYS.COLLEAGUE_TRANSACTIONS, list);
    this.addAuditLog(
      'ثبت تراکنش دفتر دوگانه همکار/کیفی', 
      `سند شماره ${tx.docNumber} برای ${tx.contactName} با موفقیت در سیستم دوگانه ثبت شد.`
    );
    return list;
  }

  deleteColleagueTransaction(id: string): ColleagueLedgerTransaction[] {
    const list = this.getColleagueTransactions().filter(item => item.id !== id);
    saveToStorage(STORAGE_KEYS.COLLEAGUE_TRANSACTIONS, list);
    return list;
  }

  // Full Backup & Restore
  exportDatabaseBackup(): string {
    const backupData = {
      version: '2.5.0',
      exportedAt: new Date().toISOString(),
      store: 'طلافروشی حاجی‌زاده',
      data: {
        rates: this.getRates(),
        products: this.getProducts(),
        contacts: this.getContacts(),
        cashboxes: this.getCashboxes(),
        banks: this.getBankAccounts(),
        posTerminals: this.getPosTerminals(),
        debts: this.getDebts(),
        checks: this.getChecks(),
        invoices: this.getInvoices(),
        purchases: this.getPurchases(),
        workshops: this.getWorkshopOrders(),
        accountingDocs: this.getAccountingDocs(),
        auditLogs: this.getAuditLogs(),
        settings: this.getSettings(),
        calendarTasks: this.getCalendarTasks(),
        trays: this.getTrays(),
        trayAudits: this.getTrayAudits(),
        colleagueTransactions: this.getColleagueTransactions(),
      },
    };
    return JSON.stringify(backupData, null, 2);
  }

  importDatabaseBackup(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.data) throw new Error('فایل نامعتبر است.');
      const d = parsed.data;
      if (d.rates) saveToStorage(STORAGE_KEYS.RATES, d.rates);
      if (d.products) saveToStorage(STORAGE_KEYS.PRODUCTS, d.products);
      if (d.contacts) saveToStorage(STORAGE_KEYS.CONTACTS, d.contacts);
      if (d.cashboxes) saveToStorage(STORAGE_KEYS.CASHBOXES, d.cashboxes);
      if (d.banks) saveToStorage(STORAGE_KEYS.BANKS, d.banks);
      if (d.posTerminals) saveToStorage(STORAGE_KEYS.POS_TERMINALS, d.posTerminals);
      if (d.debts) saveToStorage(STORAGE_KEYS.DEBTS, d.debts);
      if (d.checks) saveToStorage(STORAGE_KEYS.CHECKS, d.checks);
      if (d.invoices) saveToStorage(STORAGE_KEYS.INVOICES, d.invoices);
      if (d.purchases) saveToStorage(STORAGE_KEYS.PURCHASES, d.purchases);
      if (d.workshops) saveToStorage(STORAGE_KEYS.WORKSHOPS, d.workshops);
      if (d.accountingDocs) saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, d.accountingDocs);
      if (d.auditLogs) saveToStorage(STORAGE_KEYS.AUDIT_LOGS, d.auditLogs);
      if (d.settings) saveToStorage(STORAGE_KEYS.SETTINGS, d.settings);
      if (d.calendarTasks) saveToStorage(STORAGE_KEYS.CALENDAR_TASKS, d.calendarTasks);
      if (d.trays) saveToStorage(STORAGE_KEYS.TRAYS, d.trays);
      if (d.trayAudits) saveToStorage(STORAGE_KEYS.TRAY_AUDITS, d.trayAudits);
      if (d.colleagueTransactions) saveToStorage(STORAGE_KEYS.COLLEAGUE_TRANSACTIONS, d.colleagueTransactions);
      this.addAuditLog('بازیابی پشتیبان', 'پایگاه داده با موفقیت از فایل پشتیبان بازیابی شد.');
      return true;
    } catch (err) {
      console.error('Failed to import backup:', err);
      return false;
    }
  }

  resetToDefault(): void {
    const session = localStorage.getItem('hz_gold_active_session');
    const sidebarCollapsed = localStorage.getItem('zargari_sidebar_collapsed');
    localStorage.clear();
    if (session) {
      localStorage.setItem('hz_gold_active_session', session);
    }
    if (sidebarCollapsed) {
      localStorage.setItem('zargari_sidebar_collapsed', sidebarCollapsed);
    }

    saveToStorage(STORAGE_KEYS.RATES, INITIAL_RATES);
    saveToStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    saveToStorage(STORAGE_KEYS.CONTACTS, INITIAL_CONTACTS);
    saveToStorage(STORAGE_KEYS.CASHBOXES, INITIAL_CASHBOXES);
    saveToStorage(STORAGE_KEYS.BANKS, INITIAL_BANK_ACCOUNTS);
    saveToStorage(STORAGE_KEYS.POS_TERMINALS, INITIAL_POS_TERMINALS);
    saveToStorage(STORAGE_KEYS.DEBTS, INITIAL_DEBTS);
    saveToStorage(STORAGE_KEYS.CHECKS, INITIAL_CHECKS);
    saveToStorage(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    saveToStorage(STORAGE_KEYS.PURCHASES, []);
    saveToStorage(STORAGE_KEYS.WORKSHOPS, INITIAL_WORKSHOP_ORDERS);
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, []);
    saveToStorage(STORAGE_KEYS.CALENDAR_TASKS, INITIAL_CALENDAR_TASKS);
    saveToStorage(STORAGE_KEYS.TRAYS, INITIAL_TRAYS);
    saveToStorage(STORAGE_KEYS.TRAY_AUDITS, INITIAL_TRAY_AUDITS);
    saveToStorage(STORAGE_KEYS.COLLEAGUE_TRANSACTIONS, INITIAL_COLLEAGUE_TRANSACTIONS);
    saveToStorage(STORAGE_KEYS.AUDIT_LOGS, [
      {
        id: 'log-reset-mock',
        timestamp: new Date().toLocaleString('fa-IR'),
        user: 'مدیریت طلافروشی',
        action: 'بازنشانی کامل نرم‌افزار به حالت عادی',
        entity: 'سیستم',
        entityId: 'SYS-DEFAULT-RESET',
        details: 'کلیه اطلاعات تقویم، سینی‌های ویترین، حساب‌های بانکی، دستگاه‌های پوز، گزارشات و ویترین به حالت اولیه و عادی بازنشانی شدند.',
      },
    ]);
    saveToStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }

  resetToClean(): void {
    const session = localStorage.getItem('hz_gold_active_session');
    const sidebarCollapsed = localStorage.getItem('zargari_sidebar_collapsed');
    const rates = this.getRates();
    
    // Clear all localStorage data
    localStorage.clear();
    
    // Preserve authentication session and sidebar preference
    if (session) {
      localStorage.setItem('hz_gold_active_session', session);
    }
    if (sidebarCollapsed) {
      localStorage.setItem('zargari_sidebar_collapsed', sidebarCollapsed);
    }

    // Preserve live rates so market ticker and calculations work normally
    saveToStorage(STORAGE_KEYS.RATES, rates && rates.length > 0 ? rates : INITIAL_RATES);

    // 100% EMPTY DATA - Zero products, zero invoices, zero contacts, zero debts/checks
    saveToStorage(STORAGE_KEYS.PRODUCTS, []);
    saveToStorage(STORAGE_KEYS.CONTACTS, []);
    saveToStorage(STORAGE_KEYS.INVOICES, []);
    saveToStorage(STORAGE_KEYS.PURCHASES, []);
    saveToStorage(STORAGE_KEYS.DEBTS, []);
    saveToStorage(STORAGE_KEYS.CHECKS, []);
    saveToStorage(STORAGE_KEYS.WORKSHOPS, []);
    saveToStorage(STORAGE_KEYS.ACCOUNTING_DOCS, []);
    saveToStorage(STORAGE_KEYS.CALENDAR_TASKS, []);
    saveToStorage(STORAGE_KEYS.TRAYS, []);
    saveToStorage(STORAGE_KEYS.TRAY_AUDITS, []);
    saveToStorage(STORAGE_KEYS.COLLEAGUE_TRANSACTIONS, []);
    saveToStorage(STORAGE_KEYS.BANKS, []);
    saveToStorage(STORAGE_KEYS.POS_TERMINALS, []);
    saveToStorage(STORAGE_KEYS.CASHBOXES, [
      {
        id: 'cash-main',
        title: 'صندوق نقدی اصلی فروشگاه',
        balance: 0,
        responsiblePerson: 'مدیریت طلافروشی',
      },
    ]);
    saveToStorage(STORAGE_KEYS.AUDIT_LOGS, [
      {
        id: `log-clean-${Date.now()}`,
        timestamp: new Date().toLocaleString('fa-IR'),
        user: 'مدیریت طلافروشی',
        action: 'صفر کردن و پاکسازی کامل نرم‌افزار',
        entity: 'سیستم',
        entityId: 'SYS-FACTORY-RESET',
        details: 'کلیه اطلاعات نرم‌افزار (کالاها، فاکتورها، مخاطبان، چک‌ها، بدهی‌ها و حساب‌ها) به طور کامل پاکسازی شدند و سیستم مانند روز اول بدون داده آماده به کار شد.',
      },
    ]);
    saveToStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
}

export const storageService = new StorageService();

// Helper Named Exports
export const getStoredProducts = () => storageService.getProducts();
export const saveProducts = (prods: Product[]) => saveToStorage(STORAGE_KEYS.PRODUCTS, prods);
export const saveProduct = (prod: Product) => storageService.saveProduct(prod);
export const deleteProduct = (id: string) => storageService.deleteProduct(id);

export const getStoredContacts = () => storageService.getContacts();
export const saveContacts = (contacts: Contact[]) => saveToStorage(STORAGE_KEYS.CONTACTS, contacts);
export const saveContact = (contact: Contact) => storageService.saveContact(contact);
export const deleteContact = (id: string) => storageService.deleteContact(id);

export const getStoredInvoices = () => storageService.getInvoices();
export const issueSaleInvoice = (inv: SaleInvoice) => storageService.issueSaleInvoice(inv);
export const updateInvoice = (inv: SaleInvoice) => storageService.updateInvoice(inv);
export const addSettlementPaymentToInvoice = (invoiceId: string, payment: PaymentEntry, operator?: string) => storageService.addSettlementPaymentToInvoice(invoiceId, payment, operator);
export const deleteInvoice = (invoiceId: string) => storageService.deleteInvoice(invoiceId);

export const saveProductsBulk = (prods: Product[]) => storageService.saveProductsBulk(prods);

export const getStoredPurchases = () => storageService.getPurchases();
export const savePurchaseInvoice = (pur: PurchaseInvoice, customNewProducts?: Product[]) => storageService.savePurchase(pur, customNewProducts);
export const deletePurchaseInvoice = (id: string) => storageService.deletePurchase(id);

export const getStoredAccountingDocs = () => storageService.getAccountingDocs();
export const saveAccountingDocument = (doc: AccountingDocument) => storageService.saveAccountingDoc(doc);
export const deleteAccountingDocument = (id: string) => storageService.deleteAccountingDoc(id);

export const getStoredChecks = () => storageService.getChecks();
export const saveCheck = (check: CheckItem) => storageService.saveCheck(check);
export const updateCheckStatus = (
  id: string,
  status: CheckStatus,
  targetAccountId?: string,
  targetType?: 'bank' | 'cash'
) => storageService.updateCheckStatus(id, status, targetAccountId, targetType);
export const deleteStoredCheck = (id: string) => storageService.deleteCheck(id);

export const getStoredWorkshopOrders = () => storageService.getWorkshopOrders();
export const saveWorkshopOrder = (order: WorkshopOrder) => storageService.saveWorkshopOrder(order);
export const deleteWorkshopOrder = (orderId: string) => storageService.deleteWorkshopOrder(orderId);
export const updateWorkshopOrderStatus = (id: string, status: WorkshopOrder['status']) => {
  const orders = storageService.getWorkshopOrders();
  const target = orders.find(o => o.id === id);
  if (target) {
    target.status = status;
    saveToStorage(STORAGE_KEYS.WORKSHOPS, orders);
  }
};

export const getStoredSettings = () => storageService.getSettings();
export const saveSettings = (s: AppSettings) => storageService.saveSettings(s);

export const getStoredAuditLogs = () => storageService.getAuditLogs();
export const getStoredRates = () => storageService.getRates();
export const saveRates = (rates: GoldRate[]) => storageService.saveRates(rates);
export const updateStoredRate = (assetType: string, newPrice: number) => storageService.updateRate(assetType, newPrice);

export const getStoredCashboxes = () => storageService.getCashboxes();
export const saveCashbox = (c: CashBox) => storageService.saveCashbox(c);
export const deleteCashbox = (id: string) => storageService.deleteCashbox(id);

export const getStoredBankAccounts = () => storageService.getBankAccounts();
export const saveBankAccount = (b: BankAccount) => storageService.saveBankAccount(b);
export const deleteBankAccount = (id: string) => storageService.deleteBankAccount(id);
export const transferFunds = (
  fromType: 'bank' | 'cash',
  fromId: string,
  toType: 'bank' | 'cash',
  toId: string,
  amount: number,
  desc?: string
) => storageService.transferFunds(fromType, fromId, toType, toId, amount, desc);

export const getStoredPosTerminals = () => storageService.getPosTerminals();
export const savePosTerminal = (p: PosTerminal) => storageService.savePosTerminal(p);
export const deletePosTerminal = (id: string) => storageService.deletePosTerminal(id);

export const getStoredDebts = () => storageService.getDebts();
export const saveDebt = (d: DebtItem) => storageService.saveDebt(d);
export const deleteDebt = (id: string) => storageService.deleteDebt(id);
export const updateDebtStatus = (id: string, status: DebtStatus) => storageService.updateDebtStatus(id, status);
export const settleDebt = (
  id: string,
  amount: number,
  gold?: number,
  paymentMethod?: 'cash' | 'bank' | 'gold' | 'discount',
  targetAccountId?: string,
  notes?: string
) => storageService.settleDebt(id, amount, gold, paymentMethod, targetAccountId, notes);

export const exportAllDataAsJSON = () => storageService.exportDatabaseBackup();
export const restoreAllDataFromJSON = (jsonStr: string) => storageService.importDatabaseBackup(jsonStr);
export const resetAllDataToMock = () => storageService.resetToDefault();
export const resetAllDataToClean = () => storageService.resetToClean();

export const getStoredCalendarTasks = () => storageService.getCalendarTasks();
export const saveCalendarTask = (task: Omit<PersianCalendarTask, 'id' | 'createdAt'>) => storageService.saveCalendarTask(task);
export const toggleCalendarTask = (taskId: string) => storageService.toggleCalendarTask(taskId);
export const deleteCalendarTask = (taskId: string) => storageService.deleteCalendarTask(taskId);

export const getStoredTrays = () => storageService.getTrays();
export const saveTray = (tray: TrayDefinition) => storageService.saveTray(tray);
export const deleteTray = (id: string) => storageService.deleteTray(id);

export const getStoredTrayAudits = () => storageService.getTrayAudits();
export const saveTrayAudit = (audit: TrayAuditSession) => storageService.saveTrayAudit(audit);
export const deleteTrayAudit = (id: string) => storageService.deleteTrayAudit(id);

export const getStoredColleagueTransactions = () => storageService.getColleagueTransactions();
export const saveColleagueTransaction = (tx: ColleagueLedgerTransaction) => storageService.saveColleagueTransaction(tx);
export const deleteColleagueTransaction = (id: string) => storageService.deleteColleagueTransaction(id);

