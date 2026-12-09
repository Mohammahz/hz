import React, { useState, useMemo } from 'react';
import { 
  X, User, Phone, MapPin, CreditCard, ShieldCheck, AlertTriangle, 
  Wallet, Scale, ArrowUpRight, ArrowDownLeft, FileText, Send, 
  Copy, Check, Printer, Download, Sparkles, RefreshCw, Calendar, 
  ExternalLink, Building2, Tag, Info, CheckCircle2, Clock, 
  Coins, ArrowRightLeft, DollarSign, Layers
} from 'lucide-react';
import { 
  Contact, SaleInvoice, PurchaseInvoice, DebtItem, CheckItem, 
  WorkshopOrder, AccountingDocument, StoreSettings, BankAccount, CashBox 
} from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { numberToPersianWords } from '../utils/numberToPersianWords';
import { printElementById } from '../utils/printHelper';

interface ContactProfileModalProps {
  isOpen: boolean;
  contact: Contact | null;
  goldRate18k: number;
  invoices: SaleInvoice[];
  purchases: PurchaseInvoice[];
  debts: DebtItem[];
  checks: CheckItem[];
  workshopOrders?: WorkshopOrder[];
  accountingDocs?: AccountingDocument[];
  bankAccounts?: BankAccount[];
  cashboxes?: CashBox[];
  settings: StoreSettings;
  onClose: () => void;
  onEditContact?: (contact: Contact) => void;
  onSaveContact?: (contact: Contact) => void;
  onReloadData?: () => void;
  onOpenColleagueLedger?: (contact: Contact) => void;
}

export const ContactProfileModal: React.FC<ContactProfileModalProps> = ({
  isOpen,
  contact,
  goldRate18k,
  invoices,
  purchases,
  debts,
  checks,
  workshopOrders = [],
  accountingDocs = [],
  bankAccounts = [],
  cashboxes = [],
  settings,
  onClose,
  onEditContact,
  onSaveContact,
  onReloadData,
  onOpenColleagueLedger,
}) => {
  const { formatCurrency, currencyLabel } = useCurrency();
  const [activeTab, setActiveTab] = useState<'profile' | 'ledger' | 'quick_trans' | 'invoices'>('profile');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [statementTimeFilter, setStatementTimeFilter] = useState<'all' | '30days' | '90days' | 'year'>('all');
  const [statementTypeFilter, setStatementTypeFilter] = useState<'all' | 'sale' | 'purchase' | 'debt' | 'check' | 'gold'>('all');
  const [printLayout, setPrintLayout] = useState<'A4' | 'A5'>('A4');

  // Quick transaction form state
  const [quickType, setQuickType] = useState<'receive_money' | 'pay_money' | 'receive_gold' | 'pay_gold' | 'convert_gold_rial'>('receive_money');
  const [quickAmount, setQuickAmount] = useState<number>(0);
  const [quickGoldWeight, setQuickGoldWeight] = useState<number>(0);
  const [quickPurity, setQuickPurity] = useState<number>(750);
  const [quickAccountId, setQuickAccountId] = useState<string>('');
  const [quickDescription, setQuickDescription] = useState<string>('');
  const [quickSuccessMsg, setQuickSuccessMsg] = useState<string | null>(null);

  if (!isOpen || !contact) return null;

  // Copy helper
  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Filter transactions
  const contactInvoices = invoices.filter(inv => inv.contactId === contact.id || inv.contactName === contact.name);
  const contactPurchases = purchases.filter(pur => pur.supplierId === contact.id || pur.supplierName === contact.name);
  const contactDebts = debts.filter(d => d.contactId === contact.id || d.contactName === contact.name);
  const contactChecks = checks.filter(c => c.contactId === contact.id || c.issuerName === contact.name || c.recipientName === contact.name);
  const contactWorkshops = workshopOrders.filter(w => w.workshopId === contact.id || w.workshopName === contact.name);

  // Generate unified ledger entries
  const ledgerEntries = useMemo(() => {
    const entries: {
      id: string;
      date: string;
      type: string;
      docNum: string;
      description: string;
      debitRial: number;   // بدهکار ریالی (بدهی شخص به ما افزایش می‌یابد)
      creditRial: number;  // بستانکار ریالی (بدهی شخص به ما کاهش می‌یابد یا طلبکار می‌شود)
      goldOutGrams: number;// خروج طلا از فروشگاه به شخص (بدهکاری طلایی شخص)
      goldInGrams: number; // ورود طلا از شخص به فروشگاه (بستانکاری طلایی شخص)
      rawType: 'sale' | 'purchase' | 'debt' | 'check' | 'workshop' | 'doc';
    }[] = [];

    // 1. Invoices
    contactInvoices.forEach(inv => {
      const goldWeight = inv.items.reduce((s, i) => s + (i.weight || 0), 0);
      const tradeInWeight = inv.tradeIns?.reduce((s, t) => s + (t.weight || 0), 0) || 0;
      const totalPaid = inv.payments?.reduce((s, p) => s + (p.amount || 0), 0) || 0;

      entries.push({
        id: `inv-${inv.id}`,
        date: inv.issueDate,
        type: 'فاکتور فروش طلا',
        docNum: inv.invoiceNumber,
        description: `فروش ${inv.items.length} قلم طلا (${inv.items.map(i => i.productName).slice(0, 2).join('، ')}${inv.items.length > 2 ? '...' : ''})`,
        debitRial: inv.finalPayable || 0,
        creditRial: totalPaid,
        goldOutGrams: goldWeight,
        goldInGrams: tradeInWeight,
        rawType: 'sale',
      });
    });

    // 2. Purchases
    contactPurchases.forEach(pur => {
      const goldWeight = pur.items.reduce((s, i) => s + (i.weight || 0), 0);
      const totalPaid = pur.payments?.reduce((s, p) => s + (p.amount || 0), 0) || 0;

      entries.push({
        id: `pur-${pur.id}`,
        date: pur.issueDate,
        type: 'فاکتور خرید طلا',
        docNum: pur.invoiceNumber,
        description: `خرید ${pur.items.length} قلم طلا از طرف‌حساب`,
        debitRial: totalPaid,
        creditRial: pur.totalAmount || 0,
        goldOutGrams: 0,
        goldInGrams: goldWeight,
        rawType: 'purchase',
      });
    });

    // 3. Debts & manual settlements
    contactDebts.forEach(d => {
      if (d.settledAmountToman && d.settledAmountToman > 0) {
        entries.push({
          id: `debt-settle-${d.id}`,
          date: d.settledDate || d.createdAt || '1403/11/01',
          type: 'تسویه نسیه / بدهی',
          docNum: d.debtNumber,
          description: `تسویه نسیه #${d.debtNumber} - شرح: ${d.description || 'تسویه حساب'}`,
          debitRial: 0,
          creditRial: d.settledAmountToman,
          goldOutGrams: 0,
          goldInGrams: d.settledGoldWeight || 0,
          rawType: 'debt',
        });
      }
    });

    // 4. Checks
    contactChecks.forEach(chk => {
      if (chk.status === 'cleared') {
        entries.push({
          id: `chk-${chk.id}`,
          date: chk.dueDate,
          type: chk.type === 'receivable' ? 'وصول چک دریافتی' : 'پاس شدن چک پرداختی',
          docNum: chk.checkNumber,
          description: `چک صیادی #${chk.checkNumber} بانک ${chk.bankName} (وصول شد)`,
          debitRial: chk.type === 'payable' ? chk.amount : 0,
          creditRial: chk.type === 'receivable' ? chk.amount : 0,
          goldOutGrams: 0,
          goldInGrams: 0,
          rawType: 'check',
        });
      }
    });

    // 5. Workshop Orders
    contactWorkshops.forEach(w => {
      entries.push({
        id: `wsh-${w.id}`,
        date: w.orderDate,
        type: 'سفارش ساخت کارگاه',
        docNum: w.orderNumber,
        description: `سفارش #${w.orderNumber} (${w.title}) - طلای خام ارسالی: ${w.initialRawGoldWeight}g`,
        debitRial: w.totalWage || 0,
        creditRial: 0,
        goldOutGrams: w.initialRawGoldWeight || 0,
        goldInGrams: w.finishedGoldWeight || 0,
        rawType: 'workshop',
      });
    });

    // Sort by date descending
    return entries.sort((a, b) => b.date.localeCompare(a.date));
  }, [contactInvoices, contactPurchases, contactDebts, contactChecks, contactWorkshops]);

  // Calculate Running Balances
  let runningRial = contact.rialBalance;
  let runningGold = contact.goldBalance750;

  const totalDebitsRial = ledgerEntries.reduce((s, e) => s + e.debitRial, 0);
  const totalCreditsRial = ledgerEntries.reduce((s, e) => s + e.creditRial, 0);
  const totalGoldOut = ledgerEntries.reduce((s, e) => s + e.goldOutGrams, 0);
  const totalGoldIn = ledgerEntries.reduce((s, e) => s + e.goldInGrams, 0);

  // Financial metrics
  const isDebtor = (contact.rialBalance || 0) < 0;
  const isCreditor = (contact.rialBalance || 0) > 0;
  const rialAbs = Math.abs(contact.rialBalance || 0);
  const goldBalanceAbs = Math.abs(contact.goldBalance750 || 0);
  const goldLiveValueToman = Math.round((contact.goldBalance750 || 0) * goldRate18k);
  const totalNetWorthToman = (contact.rialBalance || 0) + goldLiveValueToman;

  // Credit limits
  const creditLimitRial = contact.creditLimitRial || 50000000;
  const creditLimitGold = contact.creditLimitGold750 || 20.000;
  const rialUsedPercent = Math.min(100, Math.round((isDebtor ? rialAbs : 0) / (creditLimitRial || 1) * 100));
  const goldUsedPercent = Math.min(100, Math.round(((contact.goldBalance750 < 0 ? Math.abs(contact.goldBalance750) : 0) / (creditLimitGold || 1)) * 100));

  // WhatsApp / SMS message template generator
  const generateReminderText = () => {
    const storeName = settings.storeName || 'طلا و جواهر حاجی‌زاده';
    const storePhone = settings.phone || '۰۲۱-۵۵۶۲۳۴۹۰';
    const cardInfo = settings.invoiceFooterNote || settings.receiptFooterMessage || 'شماره کارت جهت واریز: ۶۰۳۷-۹۹۷۱-۸۸۹۹-۲۲۱۱ به نام حاجی‌زاده';
    
    let text = `سلام و احترام جناب/سرکار ${contact.name} گرامی 🌹\n`;
    text += `گزارش وضعیت حساب شما در ${storeName} مورخ ${new Date().toLocaleDateString('fa-IR')}:\n\n`;
    
    if (isDebtor) {
      text += `🔸 مانده بدهی ریالی: ${formatCurrency(rialAbs)} ${currencyLabel}\n`;
    } else if (isCreditor) {
      text += `🔹 مانده طلب ریالی شما: ${formatCurrency(rialAbs)} ${currencyLabel}\n`;
    } else {
      text += `🔹 تراز ریالی: تسویه کامل و بی‌حساب\n`;
    }

    if (Math.abs(contact.goldBalance750) > 0.001) {
      text += `🔸 تراز وزنی طلا (عیار ۷۵۰): ${contact.goldBalance750.toFixed(3)} گرم (${contact.goldBalance750 < 0 ? 'بدهکار طلا' : 'طلبکار طلا'})\n`;
    }

    text += `\n${cardInfo}\n`;
    text += `شماره تماس فروشگاه: ${storePhone}\nبا تشکر از همکاری و حسن اعتماد شما. ✨`;
    return text;
  };

  const handleSendWhatsApp = () => {
    const phoneClean = (contact.phone || '').replace(/[^0-9]/g, '');
    const internationalPhone = phoneClean.startsWith('0') ? `98${phoneClean.slice(1)}` : phoneClean;
    const msg = encodeURIComponent(generateReminderText());
    window.open(`https://api.whatsapp.com/send?phone=${internationalPhone}&text=${msg}`, '_blank');
  };

  // Handle Quick Transaction Save
  const handleExecuteQuickTrans = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveContact) return;

    let updatedContact = { ...contact };

    if (quickType === 'receive_money') {
      if (quickAmount <= 0) return;
      // دریافت پول از شخص: بدهکاری او کم می‌شود (مانده ریالی به سمت مثبت می‌رود)
      updatedContact.rialBalance += quickAmount;
      setQuickSuccessMsg(`دریافت مبلغ ${formatCurrency(quickAmount)} ${currencyLabel} با موفقیت در حساب ${contact.name} ثبت شد.`);
    } else if (quickType === 'pay_money') {
      if (quickAmount <= 0) return;
      // پرداخت پول به شخص: مانده ریالی به سمت منفی می‌رود
      updatedContact.rialBalance -= quickAmount;
      setQuickSuccessMsg(`پرداخت مبلغ ${formatCurrency(quickAmount)} ${currencyLabel} با موفقیت در حساب ${contact.name} ثبت شد.`);
    } else if (quickType === 'receive_gold') {
      if (quickGoldWeight <= 0) return;
      // دریافت طلا از شخص: بستانکاری طلایی او افزایش می‌یابد
      const weight750 = (quickGoldWeight * quickPurity) / 750;
      updatedContact.goldBalance750 += weight750;
      setQuickSuccessMsg(`دریافت ${quickGoldWeight} گرم طلا (معادل ${weight750.toFixed(3)} گرم ۷۵۰) در حساب ${contact.name} ثبت گردید.`);
    } else if (quickType === 'pay_gold') {
      if (quickGoldWeight <= 0) return;
      // پرداخت طلا به شخص: بستانکاری طلایی او کاهش می‌یابد
      const weight750 = (quickGoldWeight * quickPurity) / 750;
      updatedContact.goldBalance750 -= weight750;
      setQuickSuccessMsg(`تحویل ${quickGoldWeight} گرم طلا به ${contact.name} ثبت گردید.`);
    } else if (quickType === 'convert_gold_rial') {
      if (quickGoldWeight <= 0) return;
      // تبدیل و تهاتر طلا با ریال
      const weight750 = (quickGoldWeight * quickPurity) / 750;
      const convertedToman = Math.round(weight750 * goldRate18k);
      // کسر از طلا و اضافه به ریال (یا بالعکس)
      updatedContact.goldBalance750 -= weight750;
      updatedContact.rialBalance += convertedToman;
      setQuickSuccessMsg(`تهاتر ${weight750.toFixed(3)} گرم طلا به ارزش ${formatCurrency(convertedToman)} ${currencyLabel} با نرخ ${formatCurrency(goldRate18k)} تومان انجام شد.`);
    }

    onSaveContact(updatedContact);
    if (onReloadData) onReloadData();

    setQuickAmount(0);
    setQuickGoldWeight(0);
    setQuickDescription('');
    setTimeout(() => setQuickSuccessMsg(null), 4000);
  };

  const handlePrintStatement = () => {
    printElementById('printable-contact-profile-statement', {
      pageTitle: `صورت‌حساب معین طلا و ریال - ${contact.name}`,
      pageSize: printLayout,
    });
  };

  const roleBadge = (
    <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
      contact.type === 'customer' ? 'bg-blue-950/80 text-blue-300 border-blue-800' :
      contact.type === 'partner' ? 'bg-amber-950/80 text-amber-300 border-amber-800' :
      contact.type === 'workshop' ? 'bg-purple-950/80 text-purple-300 border-purple-800' :
      contact.type === 'supplier' ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800' :
      'bg-slate-800 text-slate-300 border-slate-700'
    }`}>
      {contact.type === 'customer' && 'مشتری طلا و جواهر'}
      {contact.type === 'partner' && 'همکار / بنکدار بازار'}
      {contact.type === 'workshop' && 'کارگاه ساخت و مخراجی'}
      {contact.type === 'supplier' && 'تأمین‌کننده شمش و آبشده'}
      {contact.type === 'wholesaler' && 'بنکدار / کیفی'}
      {contact.type === 'staff' && 'پرسنل فروشگاه'}
    </span>
  );

  const creditPill = (
    <span className={`text-[11px] px-2.5 py-0.5 rounded-lg font-bold flex items-center gap-1 ${
      contact.creditStatus === 'gold_verified' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
      contact.creditStatus === 'trusted' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
      contact.creditStatus === 'caution' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' :
      contact.creditStatus === 'blocked' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
      'bg-slate-800 text-slate-300 border border-slate-700'
    }`}>
      {contact.creditStatus === 'gold_verified' && <Sparkles size={12} className="text-amber-400" />}
      {contact.creditStatus === 'trusted' && <ShieldCheck size={12} className="text-emerald-400" />}
      {contact.creditStatus === 'caution' && <AlertTriangle size={12} className="text-orange-400" />}
      {contact.creditStatus === 'blocked' && <AlertTriangle size={12} className="text-rose-400" />}
      <span>
        {contact.creditStatus === 'gold_verified' ? 'اعتبار طلایی ویژه (VIP)' :
         contact.creditStatus === 'trusted' ? 'خوش‌حساب و معتبر' :
         contact.creditStatus === 'caution' ? 'نیازمند بررسی و احتیاط' :
         contact.creditStatus === 'blocked' ? 'مسدود و پرریسک' : 'وضعیت عادی'}
      </span>
    </span>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-5 print-modal-overlay select-none">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 print-modal-card">
        
        {/* Modal Top Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between no-print shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-black text-xl shadow-inner shrink-0">
              {contact.name.slice(0, 1)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100">{contact.name}</h2>
                {roleBadge}
                {creditPill}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 font-mono">
                <span>کد: <strong className="text-amber-400">{contact.code}</strong></span>
                {contact.phone && (
                  <span className="flex items-center gap-1">
                    <Phone size={12} className="text-slate-500" />
                    {contact.phone}
                  </span>
                )}
                {contact.companyName && (
                  <span className="text-slate-400 font-sans">({contact.companyName})</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenColleagueLedger && (contact.type === 'wholesaler' || contact.type === 'partner' || contact.type === 'workshop' || Math.abs(contact.goldBalance750 || 0) > 0.001) && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenColleagueLedger(contact);
                }}
                className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Scale size={14} />
                <span>دفتر دوگانه و کیفی‌گردانی (۷۵۰)</span>
              </button>
            )}

            {onEditContact && (
              <button
                onClick={() => {
                  onClose();
                  onEditContact(contact);
                }}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1"
              >
                <span>ویرایش مشخصات</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center px-6 bg-slate-950/70 border-b border-slate-800/80 gap-2 no-print overflow-x-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <User size={15} />
            <span>شناسنامه و وضعیت اعتباری</span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'ledger'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText size={15} />
            <span>گردش حساب معین طلا و ریال ({ledgerEntries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('quick_trans')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'quick_trans'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowRightLeft size={15} />
            <span>ثبت عملیات مالی و طلایی سریع</span>
          </button>

          <button
            onClick={() => setActiveTab('invoices')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'invoices'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers size={15} />
            <span>سوابق فاکتورها ({contactInvoices.length + contactPurchases.length})</span>
          </button>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-slate-950/40">
          
          {/* TAB 1: PROFILE & CREDIT HUB */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              
              {/* Financial Balance & Gold Assets Dashboard */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Rial Balance Card */}
                <div className={`p-4 rounded-2xl border ${
                  isDebtor ? 'bg-rose-950/30 border-rose-900/60' :
                  isCreditor ? 'bg-emerald-950/30 border-emerald-900/60' :
                  'bg-slate-900 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="flex items-center gap-1.5">
                      <Wallet size={15} className={isDebtor ? 'text-rose-400' : isCreditor ? 'text-emerald-400' : 'text-slate-400'} />
                      تراز ریالی طرف‌حساب
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isDebtor ? 'bg-rose-900/60 text-rose-200' :
                      isCreditor ? 'bg-emerald-900/60 text-emerald-200' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {isDebtor ? 'بدهکار به فروشگاه' : isCreditor ? 'طلبکار از فروشگاه' : 'تسویه کامل'}
                    </span>
                  </div>

                  <div className={`text-xl font-black font-mono tracking-tight ${
                    isDebtor ? 'text-rose-400' : isCreditor ? 'text-emerald-400' : 'text-slate-200'
                  }`}>
                    {formatCurrency(rialAbs)} {currencyLabel}
                  </div>

                  <div className="text-[11px] text-slate-400 mt-2 line-clamp-1">
                    {numberToPersianWords(rialAbs)} {currencyLabel}
                  </div>
                </div>

                {/* Gold Balance Card */}
                <div className={`p-4 rounded-2xl border ${
                  contact.goldBalance750 !== 0 ? 'bg-amber-950/30 border-amber-900/60' : 'bg-slate-900 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="flex items-center gap-1.5">
                      <Scale size={15} className="text-amber-400" />
                      تراز وزنی طلا (عیار ۷۵۰)
                    </span>
                    <span className="text-[10px] text-amber-400 font-bold bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                      {contact.goldBalance750 > 0 ? 'طلبکار طلا' : contact.goldBalance750 < 0 ? 'بدهکار طلا' : 'بی‌حساب'}
                    </span>
                  </div>

                  <div className="text-xl font-black font-mono text-amber-400 tracking-tight">
                    {contact.goldBalance750.toFixed(3)} گرم
                  </div>

                  <div className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
                    <span>ارزش روز با نرخ زنده:</span>
                    <span className="font-mono font-bold text-amber-300">
                      {formatCurrency(Math.abs(goldLiveValueToman))} {currencyLabel}
                    </span>
                  </div>
                </div>

                {/* Total Net Position */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
                      <Coins size={15} className="text-amber-400" />
                      خالص تعهد ریالی + طلایی به ارزش روز
                    </div>
                    <div className={`text-xl font-black font-mono ${
                      totalNetWorthToman < 0 ? 'text-rose-400' : totalNetWorthToman > 0 ? 'text-emerald-400' : 'text-slate-200'
                    }`}>
                      {formatCurrency(Math.abs(totalNetWorthToman))} {currencyLabel}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span>نرخ مبنای ۱۸ عیار:</span>
                    <span className="font-mono text-amber-400">{formatCurrency(goldRate18k)} تومان</span>
                  </div>
                </div>

              </div>

              {/* Credit Limit & Risk Barometer */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <ShieldCheck className="text-amber-400" size={16} />
                    <span>بارومتر وضعیت اعتباری و سقف مجاز معامله</span>
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">
                    مهلت تسویه بدهی: <strong className="text-amber-400">{contact.paymentDeadlineDays || 30} روز</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Rial Credit Limit */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">سقف اعتبار ریالی: {formatCurrency(creditLimitRial)} {currencyLabel}</span>
                      <span className={`font-mono font-bold ${rialUsedPercent > 80 ? 'text-rose-400' : 'text-amber-400'}`}>
                        {rialUsedPercent}% مصرف شده
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                      <div
                        className={`h-full transition-all rounded-full ${
                          rialUsedPercent > 90 ? 'bg-rose-500' : rialUsedPercent > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${rialUsedPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span>مصرفی: {formatCurrency(isDebtor ? rialAbs : 0)}</span>
                      <span>باقیمانده مجاز: {formatCurrency(Math.max(0, creditLimitRial - (isDebtor ? rialAbs : 0)))}</span>
                    </div>
                  </div>

                  {/* Gold Credit Limit */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">سقف اعتبار طلایی: {creditLimitGold} گرم طلا</span>
                      <span className={`font-mono font-bold ${goldUsedPercent > 80 ? 'text-rose-400' : 'text-amber-400'}`}>
                        {goldUsedPercent}% مصرف شده
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                      <div
                        className={`h-full transition-all rounded-full ${
                          goldUsedPercent > 90 ? 'bg-rose-500' : goldUsedPercent > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${goldUsedPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span>مصرفی: {contact.goldBalance750 < 0 ? Math.abs(contact.goldBalance750).toFixed(3) : '0.000'} گرم</span>
                      <span>باقیمانده مجاز: {Math.max(0, creditLimitGold - (contact.goldBalance750 < 0 ? Math.abs(contact.goldBalance750) : 0)).toFixed(3)} گرم</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Banking Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Banking & Settlement Card */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                  <h3 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-2">
                    <CreditCard size={15} className="text-blue-400" />
                    <span>اطلاعات حساب و کارت بانکی جهت واریز</span>
                  </h3>

                  {contact.cardOrIbanNumber ? (
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 font-sans">
                          {contact.bankName || 'شماره کارت / شبا'}:
                        </span>
                        <button
                          onClick={() => handleCopy(contact.cardOrIbanNumber!, 'bank-card')}
                          className="flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 px-2 py-0.5 bg-slate-900 rounded-lg border border-slate-700 transition-colors"
                        >
                          {copiedField === 'bank-card' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          <span>{copiedField === 'bank-card' ? 'کپی شد' : 'کپی شماره'}</span>
                        </button>
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-200 tracking-wider text-left dir-ltr">
                        {contact.cardOrIbanNumber}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-950 rounded-xl text-xs text-slate-500 text-center border border-dashed border-slate-800">
                      شماره کارت یا شبایی برای این شخص ثبت نشده است.
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2">
                    <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">کد ملی / شناسه:</span>
                      <span className="font-mono text-slate-200 font-bold">{contact.nationalCode || 'ثبت نشده'}</span>
                    </div>
                    <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">کد اقتصادی:</span>
                      <span className="font-mono text-slate-200 font-bold">{contact.economicCode || 'ثبت نشده'}</span>
                    </div>
                  </div>
                </div>

                {/* Identity, Tags & Notes */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                  <h3 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-2">
                    <Building2 size={15} className="text-amber-400" />
                    <span>مشخصات صنفی و آدرس</span>
                  </h3>

                  <div className="space-y-2 text-xs">
                    {contact.address && (
                      <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-slate-300">
                        <MapPin size={14} className="text-slate-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{contact.address}</span>
                      </div>
                    )}

                    {contact.tags && contact.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {contact.tags.map((t, idx) => (
                          <span key={idx} className="text-[10px] px-2.5 py-0.5 bg-slate-800 text-amber-300 border border-slate-700 rounded-lg flex items-center gap-1">
                            <Tag size={10} />
                            <span>{t}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {contact.notes && (
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-[11px] leading-relaxed">
                        <strong className="text-slate-300 block mb-1">یادداشت اختصاصی:</strong>
                        {contact.notes}
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* WhatsApp & SMS Debt Reminder Generator */}
              <div className="bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-900/60 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <Send size={15} />
                    <span>ارسال پیام محترمانه صورت‌حساب و یادآوری مانده حساب</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(generateReminderText(), 'reminder-text')}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                    >
                      {copiedField === 'reminder-text' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                      <span>{copiedField === 'reminder-text' ? 'کپی شد' : 'کپی متن پیام'}</span>
                    </button>
                    {contact.phone && (
                      <button
                        onClick={handleSendWhatsApp}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <ExternalLink size={13} />
                        <span>ارسال مستقیم به واتساپ</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-line select-text">
                  {generateReminderText()}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: UNIFIED LEDGER STATEMENT */}
          {activeTab === 'ledger' && (
            <div className="space-y-4">
              
              {/* Ledger Action & Print Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 p-3.5 rounded-2xl border border-slate-800 no-print">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-bold">فیلتر نوع:</span>
                  <select
                    value={statementTypeFilter}
                    onChange={(e) => setStatementTypeFilter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-1.5"
                  >
                    <option value="all">همه تراکنش‌ها ({ledgerEntries.length})</option>
                    <option value="sale">فقط فاکتورهای فروش</option>
                    <option value="purchase">فقط فاکتورهای خرید طلا</option>
                    <option value="debt">فقط نسیه و تسویه‌ها</option>
                    <option value="check">فقط چک‌های صیادی</option>
                    <option value="workshop">فقط سفارشات کارگاه</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl p-0.5 text-xs text-slate-300">
                    <button
                      type="button"
                      onClick={() => setPrintLayout('A4')}
                      className={`px-3 py-1 rounded-lg transition-all ${printLayout === 'A4' ? 'bg-amber-500 text-slate-950 font-bold' : 'hover:text-white'}`}
                    >
                      A4
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintLayout('A5')}
                      className={`px-3 py-1 rounded-lg transition-all ${printLayout === 'A5' ? 'bg-amber-500 text-slate-950 font-bold' : 'hover:text-white'}`}
                    >
                      A5
                    </button>
                  </div>

                  <button
                    onClick={handlePrintStatement}
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <Printer size={15} />
                    <span>چاپ رسمی صورت‌حساب</span>
                  </button>
                </div>
              </div>

              {/* Printable Document Box */}
              <div 
                id="printable-contact-profile-statement"
                className="bg-white text-slate-900 p-6 rounded-2xl shadow-xl border border-slate-300 font-sans select-text"
                dir="rtl"
              >
                {/* Print Header */}
                <div className="border-b-2 border-slate-900 pb-3 mb-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h1 className="text-xl font-black text-slate-950">{settings.storeName || 'طلا و جواهر حاجی‌زاده'}</h1>
                      <p className="text-xs text-slate-600 font-bold mt-0.5">صورت‌حساب رسمی معین گردش ریالی و طلایی</p>
                    </div>
                    <div className="text-left text-xs font-mono text-slate-600">
                      <div>تاریخ گزارش: <strong>{new Date().toLocaleDateString('fa-IR')}</strong></div>
                      <div>کد طرف‌حساب: <strong>{contact.code}</strong></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2 border-t border-slate-200 text-xs text-slate-800">
                    <div>نام طرف‌حساب: <strong>{contact.name}</strong></div>
                    <div>شماره تماس: <strong className="font-mono">{contact.phone || '-'}</strong></div>
                    <div>کد ملی: <strong className="font-mono">{contact.nationalCode || '-'}</strong></div>
                  </div>
                </div>

                {/* Ledger Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
                        <th className="p-2 w-10 text-center">ردیف</th>
                        <th className="p-2 w-20">تاریخ</th>
                        <th className="p-2">شرح عملیات</th>
                        <th className="p-2 w-24">شماره مدرک</th>
                        <th className="p-2 w-28 text-left text-rose-700">بدهکار ({currencyLabel})</th>
                        <th className="p-2 w-28 text-left text-emerald-700">بستانکار ({currencyLabel})</th>
                        <th className="p-2 w-24 text-left text-amber-700">خروج طلا (g)</th>
                        <th className="p-2 w-24 text-left text-amber-700">ورود طلا (g)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                      {ledgerEntries
                        .filter(e => statementTypeFilter === 'all' || e.rawType === statementTypeFilter)
                        .map((entry, idx) => (
                          <tr key={entry.id} className="hover:bg-slate-50">
                            <td className="p-2 text-center text-slate-500 font-sans">{idx + 1}</td>
                            <td className="p-2 text-slate-700">{entry.date}</td>
                            <td className="p-2 font-sans text-slate-900 font-medium">{entry.description}</td>
                            <td className="p-2 text-slate-600">{entry.docNum}</td>
                            <td className="p-2 text-left font-bold text-rose-700">
                              {entry.debitRial > 0 ? entry.debitRial.toLocaleString('fa-IR') : '-'}
                            </td>
                            <td className="p-2 text-left font-bold text-emerald-700">
                              {entry.creditRial > 0 ? entry.creditRial.toLocaleString('fa-IR') : '-'}
                            </td>
                            <td className="p-2 text-left font-bold text-amber-800">
                              {entry.goldOutGrams > 0 ? entry.goldOutGrams.toFixed(3) : '-'}
                            </td>
                            <td className="p-2 text-left font-bold text-amber-800">
                              {entry.goldInGrams > 0 ? entry.goldInGrams.toFixed(3) : '-'}
                            </td>
                          </tr>
                        ))}

                      {ledgerEntries.length === 0 && (
                        <tr>
                          <td colSpan={8} className="p-6 text-center text-slate-400 font-sans text-xs">
                            تراکنشی برای این طرف‌حساب یافت نشد.
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-900">
                      <tr>
                        <td colSpan={4} className="p-2.5 font-sans">جمع کل گردش:</td>
                        <td className="p-2.5 text-left text-rose-800">{totalDebitsRial.toLocaleString('fa-IR')}</td>
                        <td className="p-2.5 text-left text-emerald-800">{totalCreditsRial.toLocaleString('fa-IR')}</td>
                        <td className="p-2.5 text-left text-amber-800">{totalGoldOut.toFixed(3)}</td>
                        <td className="p-2.5 text-left text-amber-800">{totalGoldIn.toFixed(3)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Print Summary Footer */}
                <div className="mt-4 pt-3 border-t-2 border-slate-900 flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                  <div className="space-y-1 text-xs">
                    <div>
                      مانده نهایی ریالی: <strong className="font-bold font-mono text-sm text-slate-900">{formatCurrency(rialAbs)} {currencyLabel}</strong> ({isDebtor ? 'بدهکار به فروشگاه' : isCreditor ? 'طلبکار از فروشگاه' : 'بی‌حساب'})
                    </div>
                    <div>
                      مانده وزنی طلا: <strong className="font-bold font-mono text-sm text-amber-800">{contact.goldBalance750.toFixed(3)} گرم</strong> (عیار ۷۵۰)
                    </div>
                  </div>

                  <div className="text-left text-xs font-mono">
                    <span className="text-slate-500">مهر و امضای طلافروشی</span>
                    <div className="h-10"></div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 3: QUICK TRANSACTIONS ENTRY */}
          {activeTab === 'quick_trans' && (
            <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <ArrowRightLeft className="text-amber-400" size={16} />
                  <span>ثبت مستقیم تراکنش مالی یا طلایی برای {contact.name}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  بدون نیاز به صدور فاکتور کامل، وجه نقد، حواله بانکی یا طلای آبشده را در کاردکس شخص ثبت نمایید.
                </p>
              </div>

              {quickSuccessMsg && (
                <div className="p-3.5 bg-emerald-950/80 border border-emerald-800 rounded-xl text-xs text-emerald-300 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
                  <span>{quickSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleExecuteQuickTrans} className="space-y-4 text-xs">
                
                {/* Transaction Type Radio Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuickType('receive_money')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                      quickType === 'receive_money'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    دریافت وجه (کاهش بدهی)
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuickType('pay_money')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                      quickType === 'pay_money'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    پرداخت وجه (کاهش طلب)
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuickType('receive_gold')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                      quickType === 'receive_gold'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    دریافت طلای آبشده / متفرقه
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuickType('pay_gold')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                      quickType === 'pay_gold'
                        ? 'bg-purple-500/20 border-purple-500 text-purple-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    تحویل / پرداخت طلا
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuickType('convert_gold_rial')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition-all col-span-2 sm:col-span-2 ${
                      quickType === 'convert_gold_rial'
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    تهاتر و تبدیل طلا به ریال (با نرخ روز طلا)
                  </button>
                </div>

                {/* Amount / Weight Inputs */}
                {(quickType === 'receive_money' || quickType === 'pay_money') && (
                  <div className="space-y-1">
                    <label className="text-slate-400 block">مبلغ تراکنش ({currencyLabel}):</label>
                    <input
                      type="number"
                      required
                      min={1000}
                      value={quickAmount || ''}
                      onChange={(e) => setQuickAmount(Number(e.target.value))}
                      placeholder="مثال: ۱۰,۰۰۰,۰۰۰"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                    {quickAmount > 0 && (
                      <div className="text-[11px] text-slate-400 mt-1">
                        {numberToPersianWords(quickAmount)} {currencyLabel}
                      </div>
                    )}
                  </div>
                )}

                {(quickType === 'receive_gold' || quickType === 'pay_gold' || quickType === 'convert_gold_rial') && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 block mb-1">وزن طلا (گرم):</label>
                      <input
                        type="number"
                        step="0.001"
                        required
                        min={0.001}
                        value={quickGoldWeight || ''}
                        onChange={(e) => setQuickGoldWeight(Number(e.target.value))}
                        placeholder="مثال: ۱۲.۴۵۰"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">عیار طلا:</label>
                      <select
                        value={quickPurity}
                        onChange={(e) => setQuickPurity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-200"
                      >
                        <option value={750}>۱۸ عیار (۷۵۰)</option>
                        <option value={740}>۱۷.۷۶ عیار (۷۴۰ متفرقه)</option>
                        <option value={995}>۲۴ عیار شمش (۹۹۵)</option>
                        <option value={999.9}>۲۴ عیار خالص (۹۹۹.۹)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Description */}
                <div>
                  <label className="text-slate-400 block mb-1">شرح و توضیحات سند:</label>
                  <input
                    type="text"
                    value={quickDescription}
                    onChange={(e) => setQuickDescription(e.target.value)}
                    placeholder="مثال: بابت واریزی کارت به کارت / تسویه طلای ساخته"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    ثبت تراکنش در حساب {contact.name}
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* TAB 4: INVOICES & PURCHASES HISTORY */}
          {activeTab === 'invoices' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Sales Invoices */}
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
                  <h3 className="text-xs font-bold text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <ArrowUpRight size={14} className="text-amber-400" />
                      فاکتورهای فروش طلا به مشتری ({contactInvoices.length})
                    </span>
                  </h3>

                  <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                    {contactInvoices.map(inv => (
                      <div key={inv.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1 font-mono">
                        <div className="flex justify-between items-center text-slate-300 font-bold">
                          <span>فاکتور #{inv.invoiceNumber}</span>
                          <span className="text-amber-400">{formatCurrency(inv.finalPayable)} {currencyLabel}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-sans flex justify-between">
                          <span>{inv.issueDate}</span>
                          <span>{inv.items.length} قلم کالا</span>
                        </div>
                      </div>
                    ))}

                    {contactInvoices.length === 0 && (
                      <div className="p-4 text-center text-slate-500 text-xs">
                        فاکتور فروشی ثبت نشده است.
                      </div>
                    )}
                  </div>
                </div>

                {/* Purchases Invoices */}
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
                  <h3 className="text-xs font-bold text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <ArrowDownLeft size={14} className="text-emerald-400" />
                      فاکتورهای خرید طلا از طرف‌حساب ({contactPurchases.length})
                    </span>
                  </h3>

                  <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                    {contactPurchases.map(pur => (
                      <div key={pur.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1 font-mono">
                        <div className="flex justify-between items-center text-slate-300 font-bold">
                          <span>خرید #{pur.invoiceNumber}</span>
                          <span className="text-emerald-400">{formatCurrency(pur.totalAmount)} {currencyLabel}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-sans flex justify-between">
                          <span>{pur.issueDate}</span>
                          <span>وزن: {pur.totalWeight}g</span>
                        </div>
                      </div>
                    ))}

                    {contactPurchases.length === 0 && (
                      <div className="p-4 text-center text-slate-500 text-xs">
                        فاکتور خریدی ثبت نشده است.
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
