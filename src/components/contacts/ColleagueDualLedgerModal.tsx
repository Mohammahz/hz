import React, { useState, useMemo } from 'react';
import { 
  X, Scale, CreditCard, ArrowDownLeft, ArrowUpRight, Plus, 
  Printer, Share2, Search, Filter, AlertTriangle, CheckCircle2, 
  Calendar, Shield, RefreshCw, Smartphone, Layers, HelpCircle,
  FileText, Coins, Landmark, DollarSign, Wallet, Hash, Award, Check
} from 'lucide-react';
import { 
  Contact, ColleagueLedgerTransaction, ColleagueLedgerActionType, 
  StoreSettings, BankAccount, CashBox 
} from '../../types';
import { useCurrency } from '../../utils/currencyHelper';
import { getTodayJalali } from '../../utils/jalaliDate';
import { ColleagueStatementPrintModal } from './ColleagueStatementPrintModal';

interface ColleagueDualLedgerModalProps {
  contact: Contact;
  allTransactions: ColleagueLedgerTransaction[];
  goldRate18k: number;
  bankAccounts?: BankAccount[];
  cashboxes?: CashBox[];
  settings?: StoreSettings;
  onUpdateContact: (contact: Contact) => void;
  onAddTransaction: (tx: ColleagueLedgerTransaction) => void;
  onDeleteTransaction: (id: string) => void;
  onClose: () => void;
}

export const ColleagueDualLedgerModal: React.FC<ColleagueDualLedgerModalProps> = ({
  contact,
  allTransactions,
  goldRate18k,
  bankAccounts = [],
  cashboxes = [],
  settings,
  onUpdateContact,
  onAddTransaction,
  onDeleteTransaction,
  onClose,
}) => {
  const { currencyLabel, formatCurrency } = useCurrency();
  const [activeTab, setActiveTab] = useState<'statement' | 'bag_delivery' | 'melted_gold' | 'gold_fixing' | 'wage_settlement' | 'scrap_gold'>('statement');
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [shareSuccessMessage, setShareSuccessMessage] = useState<string | null>(null);

  // Filter colleague transactions
  const colleagueTransactions = useMemo(() => {
    return allTransactions
      .filter((t) => t.contactId === contact.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [allTransactions, contact.id]);

  // Current Balances
  const currentGoldBalance = contact.goldBalance750 || 0;
  const currentRialBalance = contact.rialBalance || 0;
  const liveGoldValueToman = currentGoldBalance * goldRate18k;
  const totalCombinedCommitment = liveGoldValueToman + currentRialBalance;

  // Credit limits
  const creditLimitGold = contact.creditLimitGold750 || 150.0;
  const creditLimitRial = contact.creditLimitRial || 500000000;
  const isOverGoldLimit = currentGoldBalance > creditLimitGold;

  // Form States:
  // 1. Bag Delivery (ورود بار ساخته از کیف)
  const [bagItemsSummary, setBagItemsSummary] = useState<string>('النگو و سرویس طلای ساخته');
  const [bagGrossWeight, setBagGrossWeight] = useState<number>(50.0);
  const [bagStoneWeight, setBagStoneWeight] = useState<number>(0);
  const [bagPurity, setBagPurity] = useState<number>(750);
  const [bagWageType, setBagWageType] = useState<'fixed_rial' | 'percent'>('fixed_rial');
  const [bagWageRate, setBagWageRate] = useState<number>(350000); // 350,000 تومان/گرم
  const [bagNotes, setBagNotes] = useState<string>('');

  // 2. Melted Gold Transfer (تحویل طلای آبشده به کیفی)
  const [meltedWeight, setMeltedWeight] = useState<number>(30.0);
  const [meltedPurity, setMeltedPurity] = useState<number>(750);
  const [meltedAssayCode, setMeltedAssayCode] = useState<string>('');
  const [meltedLabName, setMeltedLabName] = useState<string>('ری‌گیری زریاب تهران');
  const [meltedNotes, setMeltedNotes] = useState<string>('');

  // 3. Gold Fixing (مظنه کردن طلا / بستن طلا)
  const [fixingDirection, setFixingDirection] = useState<'gold_to_rial' | 'rial_to_gold'>('gold_to_rial');
  const [fixingGoldWeight, setFixingGoldWeight] = useState<number>(10.0);
  const [fixingRateApplied, setFixingRateApplied] = useState<number>(goldRate18k || 4850000);
  const [fixingNotes, setFixingNotes] = useState<string>('');

  // 4. Wage Settlement (تسویه ریالی اجرت)
  const [wageSettleAmount, setWageSettleAmount] = useState<number>(Math.max(0, currentRialBalance));
  const [wagePaymentMethod, setWagePaymentMethod] = useState<'bank_transfer' | 'cash'>('bank_transfer');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(bankAccounts[0]?.id || '');
  const [wageTrackingNo, setWageTrackingNo] = useState<string>('');
  const [wageNotes, setWageNotes] = useState<string>('');

  // 5. Scrap Gold Transfer (تحویل طلای متفرقه با کسر ذوب)
  const [scrapWeight, setScrapWeight] = useState<number>(20.0);
  const [scrapPurity, setScrapPurity] = useState<number>(740);
  const [scrapMeltLossPercent, setScrapMeltLossPercent] = useState<number>(2.5); // 2.5% کسر ذوب
  const [scrapNotes, setScrapNotes] = useState<string>('');

  // Helper for 750 weight calculation
  const calcEquivalent750 = (rawWeight: number, purity: number, meltLoss = 0) => {
    const netWeight = rawWeight * (1 - meltLoss / 100);
    return (netWeight * purity) / 750;
  };

  // --- SUBMISSIONS ---

  // 1. Submit Bag Delivery
  const handleSubmitBagDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    const netWeight = Math.max(0, bagGrossWeight - bagStoneWeight);
    const equiv750 = calcEquivalent750(netWeight, bagPurity);

    let addedGoldCreditor = 0;
    let addedRialCreditor = 0;
    let wageTotal = 0;

    if (bagWageType === 'fixed_rial') {
      addedGoldCreditor = equiv750;
      wageTotal = netWeight * bagWageRate;
      addedRialCreditor = wageTotal;
    } else {
      // Percentage wage in gold: e.g. 5% gold wage
      const wageGold = equiv750 * (bagWageRate / 100);
      addedGoldCreditor = equiv750 + wageGold;
      wageTotal = 0;
      addedRialCreditor = 0;
    }

    const newGoldBalance = currentGoldBalance + addedGoldCreditor;
    const newRialBalance = currentRialBalance + addedRialCreditor;

    const tx: ColleagueLedgerTransaction = {
      id: `tx-col-${Date.now()}`,
      docNumber: `DL-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayJalali().str,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      contactId: contact.id,
      contactName: contact.name,
      contactType: contact.type,
      actionType: 'bag_delivery',
      description: `ورود بار ساخته از کیف (${bagItemsSummary}) با وزن ${netWeight.toFixed(3)} گرم عیار ${bagPurity}`,
      rawWeight: bagGrossWeight,
      purity: bagPurity,
      equivalent750Weight: equiv750,
      goldDebtor750: 0,
      goldCreditor750: addedGoldCreditor,
      goldBalanceAfter750: newGoldBalance,
      wageRate: bagWageRate,
      wageType: bagWageType,
      wageTotalAmount: wageTotal,
      rialDebtor: 0,
      rialCreditor: addedRialCreditor,
      rialBalanceAfter: newRialBalance,
      itemsSummary: bagItemsSummary,
      operatorName: 'مدیریت طلافروشی',
      notes: bagNotes || 'بار ساخته از کیف تحویل گرفته و در دفتر ثبت شد.',
      createdAt: new Date().toISOString(),
    };

    onAddTransaction(tx);
    onUpdateContact({
      ...contact,
      goldBalance750: newGoldBalance,
      rialBalance: newRialBalance,
      updatedAt: new Date().toISOString(),
    });

    setActiveTab('statement');
  };

  // 2. Submit Melted Gold Transfer (پاس کردن طلا)
  const handleSubmitMeltedGold = (e: React.FormEvent) => {
    e.preventDefault();
    const equiv750 = calcEquivalent750(meltedWeight, meltedPurity);
    const newGoldBalance = currentGoldBalance - equiv750;

    const tx: ColleagueLedgerTransaction = {
      id: `tx-col-${Date.now()}`,
      docNumber: `DL-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayJalali().str,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      contactId: contact.id,
      contactName: contact.name,
      contactType: contact.type,
      actionType: 'melted_gold_transfer',
      description: `تحویل طلای آبشده به همکار جهت پاس طلا (انگ: ${meltedAssayCode || 'ندارد'} - ${meltedLabName})`,
      rawWeight: meltedWeight,
      purity: meltedPurity,
      equivalent750Weight: equiv750,
      goldDebtor750: equiv750,
      goldCreditor750: 0,
      goldBalanceAfter750: newGoldBalance,
      rialDebtor: 0,
      rialCreditor: 0,
      rialBalanceAfter: currentRialBalance,
      assayCode: meltedAssayCode,
      laboratoryName: meltedLabName,
      paymentMethod: 'gold_bar',
      operatorName: 'مدیریت طلافروشی',
      notes: meltedNotes || 'تحویل طلای آبشده استاندارد با تایید عیار و انگ',
      createdAt: new Date().toISOString(),
    };

    onAddTransaction(tx);
    onUpdateContact({
      ...contact,
      goldBalance750: newGoldBalance,
      updatedAt: new Date().toISOString(),
    });

    setActiveTab('statement');
  };

  // 3. Submit Gold Fixing (مظنه کردن)
  const handleSubmitGoldFixing = (e: React.FormEvent) => {
    e.preventDefault();
    const totalRialValue = fixingGoldWeight * fixingRateApplied;

    let newGoldBalance = currentGoldBalance;
    let newRialBalance = currentRialBalance;
    let goldDebtor = 0;
    let goldCreditor = 0;
    let rialDebtor = 0;
    let rialCreditor = 0;

    if (fixingDirection === 'gold_to_rial') {
      // تبدیل طلب طلا به ریال: کسر طلا از طلبکار، اضافه شدن به طلب ریالی
      goldDebtor = fixingGoldWeight;
      rialCreditor = totalRialValue;
      newGoldBalance -= fixingGoldWeight;
      newRialBalance += totalRialValue;
    } else {
      // تبدیل طلب ریال به طلا: کسر ریال از بدهی، اضافه شدن به وزن طلا
      rialDebtor = totalRialValue;
      goldCreditor = fixingGoldWeight;
      newRialBalance -= totalRialValue;
      newGoldBalance += fixingGoldWeight;
    }

    const tx: ColleagueLedgerTransaction = {
      id: `tx-col-${Date.now()}`,
      docNumber: `DL-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayJalali().str,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      contactId: contact.id,
      contactName: contact.name,
      contactType: contact.type,
      actionType: 'gold_fixing',
      description: `مظنه کردن و بستن ${fixingGoldWeight.toFixed(3)} گرم طلا با نرخ هر گرم ${formatCurrency(fixingRateApplied)} تومان`,
      rawWeight: fixingGoldWeight,
      purity: 750,
      equivalent750Weight: fixingGoldWeight,
      goldDebtor750: goldDebtor,
      goldCreditor750: goldCreditor,
      goldBalanceAfter750: newGoldBalance,
      goldRateApplied: fixingRateApplied,
      rialDebtor: rialDebtor,
      rialCreditor: rialCreditor,
      rialBalanceAfter: newRialBalance,
      operatorName: 'مدیریت طلافروشی',
      notes: fixingNotes || 'توافق مظنه زنده بازار برای تبدیل حساب طلا و ریال',
      createdAt: new Date().toISOString(),
    };

    onAddTransaction(tx);
    onUpdateContact({
      ...contact,
      goldBalance750: newGoldBalance,
      rialBalance: newRialBalance,
      updatedAt: new Date().toISOString(),
    });

    setActiveTab('statement');
  };

  // 4. Submit Wage Settlement
  const handleSubmitWageSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    const newRialBalance = currentRialBalance - wageSettleAmount;

    const tx: ColleagueLedgerTransaction = {
      id: `tx-col-${Date.now()}`,
      docNumber: `DL-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayJalali().str,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      contactId: contact.id,
      contactName: contact.name,
      contactType: contact.type,
      actionType: 'wage_settlement',
      description: `تسویه ریالی اجرت ساخت (${wagePaymentMethod === 'bank_transfer' ? 'حواله بانکی پایا/ساتنا' : 'پرداخت نقدی'})`,
      rawWeight: 0,
      purity: 750,
      equivalent750Weight: 0,
      goldDebtor750: 0,
      goldCreditor750: 0,
      goldBalanceAfter750: currentGoldBalance,
      rialDebtor: wageSettleAmount,
      rialCreditor: 0,
      rialBalanceAfter: newRialBalance,
      paymentMethod: wagePaymentMethod,
      bankAccountId: wagePaymentMethod === 'bank_transfer' ? selectedAccountId : undefined,
      trackingNumber: wageTrackingNo,
      operatorName: 'حسابداری فروشگاه',
      notes: wageNotes || 'پرداخت قطعی اجرت ساخت همکار',
      createdAt: new Date().toISOString(),
    };

    onAddTransaction(tx);
    onUpdateContact({
      ...contact,
      rialBalance: newRialBalance,
      updatedAt: new Date().toISOString(),
    });

    setActiveTab('statement');
  };

  // 5. Submit Scrap Gold
  const handleSubmitScrapGold = (e: React.FormEvent) => {
    e.preventDefault();
    const equiv750 = calcEquivalent750(scrapWeight, scrapPurity, scrapMeltLossPercent);
    const newGoldBalance = currentGoldBalance - equiv750;

    const tx: ColleagueLedgerTransaction = {
      id: `tx-col-${Date.now()}`,
      docNumber: `DL-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayJalali().str,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      contactId: contact.id,
      contactName: contact.name,
      contactType: contact.type,
      actionType: 'scrap_gold_transfer',
      description: `تحویل طلای متفرقه / کهنه با کسر ${scrapMeltLossPercent}٪ ذوب و عیار ${scrapPurity}`,
      rawWeight: scrapWeight,
      purity: scrapPurity,
      meltDeductionPercent: scrapMeltLossPercent,
      equivalent750Weight: equiv750,
      goldDebtor750: equiv750,
      goldCreditor750: 0,
      goldBalanceAfter750: newGoldBalance,
      rialDebtor: 0,
      rialCreditor: 0,
      rialBalanceAfter: currentRialBalance,
      operatorName: 'مدیریت طلافروشی',
      notes: scrapNotes || 'تحویل طلای متفرقه جهت ذوب و کسر حساب',
      createdAt: new Date().toISOString(),
    };

    onAddTransaction(tx);
    onUpdateContact({
      ...contact,
      goldBalance750: newGoldBalance,
      updatedAt: new Date().toISOString(),
    });

    setActiveTab('statement');
  };

  // Share statement summary to WhatsApp / SMS
  const handleShareSummary = () => {
    const text = `همکار گرامی ${contact.name}
صورت‌حساب دفتری دوگانه زرگری:
🔹 تراز طلای ۷۵۰: ${Math.abs(currentGoldBalance).toFixed(3)} گرم (${currentGoldBalance > 0 ? 'طلبکار شما' : currentGoldBalance < 0 ? 'بدهکار شما' : 'تسویه'})
🔹 تراز ریالی اجرت: ${formatCurrency(Math.abs(currentRialBalance))} تومان (${currentRialBalance > 0 ? 'طلبکار شما' : currentRialBalance < 0 ? 'بدهکار شما' : 'تسویه'})
🔹 ارزش کل تعهد روز: ${formatCurrency(Math.abs(totalCombinedCommitment))} تومان
تاریخ: ${getTodayJalali()} - ${settings?.storeName || 'طلافروشی حاجی‌زاده'}`;

    navigator.clipboard.writeText(text);
    setShareSuccessMessage('متن رسمی صورت‌حساب در حافظه کپی شد. آماده ارسال در واتساپ یا پیامک.');
    setTimeout(() => setShareSuccessMessage(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-6xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        
        {/* Top Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Scale size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white">{contact.name}</h2>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {contact.type === 'wholesaler' ? 'کیفی و ویزیتور طلا' : contact.type === 'partner' ? 'همکار / بنکدار' : 'کارگاه ساخت'}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
                  {contact.code}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                حساب دفتری دوگانه بازار زرگری: ستون وزنی طلای ۷۵۰ + ستون ریالی اجرت ساخت
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              title="چاپ صورت‌حساب دوگانه رسمی"
            >
              <Printer size={15} className="text-amber-400" />
              <span className="hidden sm:inline">چاپ سند دوگانه</span>
            </button>

            <button
              type="button"
              onClick={handleShareSummary}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              title="ارسال تراز به واتساپ یا پیامک"
            >
              <Share2 size={15} className="text-blue-400" />
              <span className="hidden sm:inline">ارسال خلاصه تراز</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Share toast feedback */}
        {shareSuccessMessage && (
          <div className="bg-emerald-500/10 border-b border-emerald-500/30 px-4 py-2 text-xs text-emerald-300 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Check size={14} className="text-emerald-400" />
              {shareSuccessMessage}
            </span>
            <button onClick={() => setShareSuccessMessage(null)} className="text-emerald-400 hover:text-white">
              <X size={13} />
            </button>
          </div>
        )}

        {/* Dual Balance Metric Cards (HUD) */}
        <div className="p-4 sm:p-5 bg-slate-900 border-b border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3.5">
          
          {/* 1. Gold Balance 750 (تراز وزنی طلا) */}
          <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-amber-500/5 rounded-full pointer-events-none" />
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5 font-bold text-amber-300">
                <Scale size={16} />
                تراز وزنی طلای ۷۵۰ (۱۸ عیار)
              </span>
              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full border ${
                currentGoldBalance > 0 
                  ? 'bg-amber-950 text-amber-300 border-amber-800' 
                  : currentGoldBalance < 0 
                  ? 'bg-blue-950 text-blue-300 border-blue-800' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {currentGoldBalance > 0 ? 'طلبکار طلا (ما بدهکاریم)' : currentGoldBalance < 0 ? 'بدهکار طلا به ما' : 'تراز صفر'}
              </span>
            </div>

            <div className="text-2xl font-black font-mono text-amber-400 tracking-tight flex items-baseline gap-1.5 my-1">
              <span>{Math.abs(currentGoldBalance).toFixed(3)}</span>
              <span className="text-xs font-sans font-normal text-slate-400">گرم ۷۵۰</span>
            </div>

            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 flex items-center justify-between font-mono">
              <span>ارزش زنده روز:</span>
              <span className="font-bold text-amber-300">
                {formatCurrency(Math.abs(liveGoldValueToman))} {currencyLabel}
              </span>
            </div>
          </div>

          {/* 2. Rial Balance (اجرت و نقدینگی) */}
          <div className="bg-slate-950/80 border border-blue-500/30 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5 font-bold text-blue-300">
                <CreditCard size={16} />
                تراز ریالی (اجرت ساخت و نقدینگی)
              </span>
              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full border ${
                currentRialBalance > 0 
                  ? 'bg-rose-950 text-rose-300 border-rose-800' 
                  : currentRialBalance < 0 
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {currentRialBalance > 0 ? 'طلبکار اجرت (بدهی ما)' : currentRialBalance < 0 ? 'بدهکار به ما' : 'تسویه کامل'}
              </span>
            </div>

            <div className="text-2xl font-black font-mono text-slate-100 tracking-tight flex items-baseline gap-1.5 my-1">
              <span>{formatCurrency(Math.abs(currentRialBalance))}</span>
              <span className="text-xs font-sans font-normal text-slate-400">{currencyLabel}</span>
            </div>

            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 flex items-center justify-between font-mono">
              <span>سقف اعتبار ریالی:</span>
              <span className="text-slate-300">{formatCurrency(creditLimitRial)} {currencyLabel}</span>
            </div>
          </div>

          {/* 3. Total Combined Risk & Commitment (تعهد کل) */}
          <div className="bg-slate-950/80 border border-slate-700 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5 font-bold text-emerald-400">
                <Coins size={16} />
                مجموع تعهد تجمیعی (طلا + اجرت)
              </span>
              {isOverGoldLimit ? (
                <span className="text-[10px] font-bold bg-rose-950 text-rose-300 px-2 py-0.5 rounded-full border border-rose-800 animate-pulse">
                  مازاد بر سقف اعتبار
                </span>
              ) : (
                <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800">
                  در محدوده مجاز
                </span>
              )}
            </div>

            <div className={`text-2xl font-black font-mono tracking-tight flex items-baseline gap-1.5 my-1 ${
              totalCombinedCommitment >= 0 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              <span>{formatCurrency(Math.abs(totalCombinedCommitment))}</span>
              <span className="text-xs font-sans font-normal text-slate-400">{currencyLabel}</span>
            </div>

            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <span>نرخ روز مبنای طلا:</span>
              <span className="font-mono font-bold text-slate-200">{formatCurrency(goldRate18k)} تومان</span>
            </div>
          </div>

        </div>

        {/* Action Tabs Bar */}
        <div className="border-b border-slate-800 bg-slate-950 px-4 flex items-center gap-2 overflow-x-auto text-xs font-bold scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('statement')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'statement'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText size={15} />
            <span>گردش دفتر دوگانه ({colleagueTransactions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bag_delivery')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'bag_delivery'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowDownLeft size={15} className="text-rose-400" />
            <span>ورود بار ساخته از کیف (کیفی‌گردانی)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('melted_gold')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'melted_gold'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowUpRight size={15} className="text-emerald-400" />
            <span>تحویل طلای آبشده (پاس طلا)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('gold_fixing')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'gold_fixing'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <RefreshCw size={15} className="text-amber-400" />
            <span>مظنه کردن و بستن طلا</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('wage_settlement')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'wage_settlement'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <CreditCard size={15} className="text-blue-400" />
            <span>تسویه ریالی اجرت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('scrap_gold')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'scrap_gold'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Coins size={15} className="text-orange-400" />
            <span>تحویل متفرقه با کسر ذوب</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-950/40">
          
          {/* TAB 1: STATEMENT (گردش دفتر دوگانه) */}
          {activeTab === 'statement' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <div className="text-xs text-slate-300">
                  فهرست کلیه اسناد تحویل، پاس طلا، اجرت‌ها و مظنه‌کردن‌های ثبت شده برای <span className="font-bold text-white">{contact.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPrintModal(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <Printer size={14} />
                    <span>پیش‌نمایش چاپ A4/A5</span>
                  </button>
                </div>
              </div>

              {/* Dual Ledger Transactions Table */}
              <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/60 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-800/80 text-slate-300 border-b border-slate-700">
                        <th rowSpan={2} className="p-3 border-l border-slate-700/60 text-center font-bold w-12">#</th>
                        <th rowSpan={2} className="p-3 border-l border-slate-700/60 text-center font-bold w-24">تاریخ / سند</th>
                        <th rowSpan={2} className="p-3 border-l border-slate-700/60 font-bold min-w-[200px]">شرح معامله و مشخصات فنی</th>
                        <th colSpan={3} className="p-2 border-l border-slate-700/60 text-center font-bold text-amber-400 bg-amber-950/30 border-b border-amber-900/40">
                          گردش وزنی طلا (عیار ۷۵۰) - گرم
                        </th>
                        <th colSpan={3} className="p-2 text-center font-bold text-blue-400 bg-blue-950/30 border-b border-blue-900/40">
                          گردش ریالی (اجرت / وجه) - تومان
                        </th>
                        <th rowSpan={2} className="p-3 text-center font-bold w-16">عملیات</th>
                      </tr>
                      <tr className="bg-slate-900/90 text-[10px] text-slate-400 border-b border-slate-800">
                        <th className="p-2 border-l border-slate-800 text-center w-20 text-emerald-400 bg-amber-950/10">
                          پاس طلا (بدهکار)
                        </th>
                        <th className="p-2 border-l border-slate-800 text-center w-20 text-rose-400 bg-amber-950/10">
                          ورود طلا (بستانکار)
                        </th>
                        <th className="p-2 border-l border-slate-700/60 text-center w-24 font-bold text-amber-300 bg-amber-950/20">
                          مانده طلا (۷۵۰)
                        </th>
                        <th className="p-2 border-l border-slate-800 text-center w-24 text-emerald-400 bg-blue-950/10">
                          پرداخت (بدهکار)
                        </th>
                        <th className="p-2 border-l border-slate-800 text-center w-24 text-rose-400 bg-blue-950/10">
                          اجرت (بستانکار)
                        </th>
                        <th className="p-2 border-l border-slate-800 text-center w-28 font-bold text-blue-300 bg-blue-950/20">
                          مانده ریالی
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800/80">
                      {colleagueTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="p-8 text-center text-slate-500 font-medium">
                            <Scale size={32} className="mx-auto text-slate-600 mb-2 opacity-40" />
                            هنوز سندی در دفتر دوگانه این همکار ثبت نشده است. از زبانه‌های بالا برای ثبت ورود بار یا پاس آبشده استفاده نمایید.
                          </td>
                        </tr>
                      ) : (
                        colleagueTransactions.map((tx, idx) => (
                          <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="p-3 border-l border-slate-800 text-center font-mono text-slate-500">
                              {idx + 1}
                            </td>
                            <td className="p-3 border-l border-slate-800 text-center font-mono">
                              <div className="font-bold text-slate-200">{tx.date}</div>
                              <div className="text-[10px] text-amber-400/80">{tx.docNumber}</div>
                            </td>
                            <td className="p-3 border-l border-slate-800">
                              <div className="font-semibold text-white">{tx.description}</div>
                              <div className="text-[11px] text-slate-400 flex flex-wrap gap-2 mt-1 font-mono">
                                {tx.assayCode && (
                                  <span className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300">
                                    انگ: {tx.assayCode}
                                  </span>
                                )}
                                {tx.laboratoryName && (
                                  <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                                    {tx.laboratoryName}
                                  </span>
                                )}
                                {tx.wageRate ? (
                                  <span className="bg-slate-800 px-1.5 py-0.5 rounded text-blue-300">
                                    اجرت: {formatCurrency(tx.wageRate)} ت/گرم
                                  </span>
                                ) : null}
                                {tx.trackingNumber && (
                                  <span className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-300">
                                    پیگیری: {tx.trackingNumber}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Gold Out / Settle */}
                            <td className="p-3 border-l border-slate-800 text-center font-mono font-bold text-emerald-400 bg-amber-950/5">
                              {tx.goldDebtor750 > 0 ? tx.goldDebtor750.toFixed(3) : '-'}
                            </td>

                            {/* Gold In */}
                            <td className="p-3 border-l border-slate-800 text-center font-mono font-bold text-rose-400 bg-amber-950/5">
                              {tx.goldCreditor750 > 0 ? tx.goldCreditor750.toFixed(3) : '-'}
                            </td>

                            {/* Gold Balance After */}
                            <td className="p-3 border-l border-slate-800 text-center font-mono font-black text-amber-300 bg-amber-950/15">
                              {Math.abs(tx.goldBalanceAfter750).toFixed(3)}
                              <span className="text-[9px] block text-slate-500 font-sans">
                                {tx.goldBalanceAfter750 > 0 ? '(طلبکار)' : tx.goldBalanceAfter750 < 0 ? '(بدهکار)' : 'تراز'}
                              </span>
                            </td>

                            {/* Rial Out */}
                            <td className="p-3 border-l border-slate-800 text-center font-mono font-bold text-emerald-400 bg-blue-950/5">
                              {tx.rialDebtor > 0 ? formatCurrency(tx.rialDebtor) : '-'}
                            </td>

                            {/* Rial In */}
                            <td className="p-3 border-l border-slate-800 text-center font-mono font-bold text-rose-400 bg-blue-950/5">
                              {tx.rialCreditor > 0 ? formatCurrency(tx.rialCreditor) : '-'}
                            </td>

                            {/* Rial Balance After */}
                            <td className="p-3 border-l border-slate-800 text-center font-mono font-black text-blue-300 bg-blue-950/15">
                              {formatCurrency(Math.abs(tx.rialBalanceAfter))}
                              <span className="text-[9px] block text-slate-500 font-sans">
                                {tx.rialBalanceAfter > 0 ? '(طلبکار)' : tx.rialBalanceAfter < 0 ? '(بدهکار)' : 'تسویه'}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="p-3 text-center">
                              <button
                                type="button"
                                onClick={() => onDeleteTransaction(tx.id)}
                                className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                title="حذف این سند"
                              >
                                <X size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BAG DELIVERY (ورود بار ساخته از کیف) */}
          {activeTab === 'bag_delivery' && (
            <form onSubmit={handleSubmitBagDelivery} className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-5 shadow-xl">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold">
                    <ArrowDownLeft size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">ثبت ورود بار جدید از کیف (کیفی‌گردانی)</h3>
                    <p className="text-[11px] text-slate-400">
                      وزن طلای اقلام به بستانکاری طلای ۷۵۰ و اجرت به بستانکاری ریالی کیفی می‌نشیند.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-amber-400 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                  {contact.name}
                </span>
              </div>

              {/* Items Description */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  شرح بار و اقلام کیف (النگو، انگشتر، سرویس...)
                </label>
                <input
                  type="text"
                  required
                  value={bagItemsSummary}
                  onChange={(e) => setBagItemsSummary(e.target.value)}
                  placeholder="مثلاً: النگو آینه‌ای سایز ۲ و ۳ یزد (۱۲ لنگه)"
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-100 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Weight and Purity Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    وزن ناخالص ترازو (گرم)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={bagGrossWeight}
                    onChange={(e) => setBagGrossWeight(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-amber-400 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    کسر نگین و ناخالصی (گرم)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    value={bagStoneWeight}
                    onChange={(e) => setBagStoneWeight(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    عیار مصنوعات
                  </label>
                  <select
                    value={bagPurity}
                    onChange={(e) => setBagPurity(parseInt(e.target.value) || 750)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-slate-200 rounded-2xl px-3 py-2.5 focus:border-amber-500 focus:outline-none cursor-pointer"
                  >
                    <option value={750}>۷۵۰ (استاندارد ۱۸ عیار)</option>
                    <option value={740}>۷۴۰</option>
                    <option value={735}>۷۳۵</option>
                    <option value={760}>۷۶۰</option>
                  </select>
                </div>
              </div>

              {/* Wage Options */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">روش محاسبه اجرت ساخت کیفی:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBagWageType('fixed_rial')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                        bagWageType === 'fixed_rial'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      اجرت ریالی (تومان / گرم)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBagWageType('percent')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                        bagWageType === 'percent'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      اجرت درصدی (افزایش طلا)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {bagWageType === 'fixed_rial' ? 'مبلغ اجرت هر گرم به تومان:' : 'درصد اجرت وزنی طلا:'}
                  </label>
                  <input
                    type="number"
                    step={bagWageType === 'fixed_rial' ? '1000' : '0.1'}
                    value={bagWageRate}
                    onChange={(e) => setBagWageRate(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-white rounded-xl px-3 py-2 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                {/* Real-time calculated preview */}
                <div className="pt-2 border-t border-slate-800 text-xs flex justify-between text-slate-300">
                  <span>کل اجرت ساخت محاسبه شده:</span>
                  <span className="font-mono font-bold text-blue-400">
                    {bagWageType === 'fixed_rial'
                      ? `${formatCurrency((bagGrossWeight - bagStoneWeight) * bagWageRate)} ${currencyLabel}`
                      : `${(((bagGrossWeight - bagStoneWeight) * bagWageRate) / 100).toFixed(3)} گرم طلای ۷۵۰`}
                  </span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  یادداشت و شماره رسید بارکد کیف (اختیاری)
                </label>
                <input
                  type="text"
                  value={bagNotes}
                  onChange={(e) => setBagNotes(e.target.value)}
                  placeholder="مثلاً: بارکد کیسه ۹۸۴۰۱، فاقد عیب و شکستگی"
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-2xl px-3.5 py-2 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('statement')}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-rose-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowDownLeft size={16} />
                  <span>ثبت ورود بار از کیف به دفتر دوگانه</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: MELTED GOLD (تحویل طلای آبشده - پاس طلا) */}
          {activeTab === 'melted_gold' && (
            <form onSubmit={handleSubmitMeltedGold} className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-5 shadow-xl">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                    <ArrowUpRight size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">تحویل طلای آبشده به کیفی / همکار (پاس کردن طلا)</h3>
                    <p className="text-[11px] text-slate-400">
                      معادل عیار ۷۵۰ محاسبه شده و از حساب بدهکاری طلایی ما به ایشان کسر می‌گردد.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-amber-400 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                  مانده طلا: {currentGoldBalance.toFixed(3)} گرم
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    وزن قطعه آبشده (گرم)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={meltedWeight}
                    onChange={(e) => setMeltedWeight(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-amber-400 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    عیار آبشده (سنجش ری‌گیری)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="700"
                    max="999"
                    required
                    value={meltedPurity}
                    onChange={(e) => setMeltedPurity(parseInt(e.target.value) || 750)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-slate-100 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>
              </div>

              {/* Calculated 750 equivalent box */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-300 font-bold block">وزن خالص معادل عیار ۷۵۰:</span>
                  <span className="text-[10px] text-slate-400">فرمول: (وزن × عیار) ÷ ۷۵۰</span>
                </div>
                <div className="text-lg font-mono font-black text-amber-400">
                  {calcEquivalent750(meltedWeight, meltedPurity).toFixed(3)} گرم ۷۵۰
                </div>
              </div>

              {/* Assay details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    شماره انگ آبشده (کد آزمایشگاه)
                  </label>
                  <input
                    type="text"
                    required
                    value={meltedAssayCode}
                    onChange={(e) => setMeltedAssayCode(e.target.value)}
                    placeholder="مثلاً: ۴۸۹۰۱ یا ۷۵۱۲"
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-slate-100 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    نام آزمایشگاه ری‌گیری
                  </label>
                  <input
                    type="text"
                    value={meltedLabName}
                    onChange={(e) => setMeltedLabName(e.target.value)}
                    placeholder="مثلاً: ری‌گیری زریاب تهران، تهران، یزد"
                    className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-100 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  توضیحات و نام تحویل‌گیرنده
                </label>
                <input
                  type="text"
                  value={meltedNotes}
                  onChange={(e) => setMeltedNotes(e.target.value)}
                  placeholder="تحویل شخص حاج رضا یزدانی گردید"
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-2xl px-3.5 py-2 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('statement')}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowUpRight size={16} />
                  <span>ثبت تحویل آبشده و پاس کردن طلا</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: GOLD FIXING (مظنه کردن و بستن طلا) */}
          {activeTab === 'gold_fixing' && (
            <form onSubmit={handleSubmitGoldFixing} className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-5 shadow-xl">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
                    <RefreshCw size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">مظنه کردن و بستن حساب طلا (تبدیل طلا به ریال یا بالعکس)</h3>
                    <p className="text-[11px] text-slate-400">
                      تبدیل توافقی مانده طلای ۷۵۰ به ریال بر اساس نرخ توافقی روز بازار زرگری
                    </p>
                  </div>
                </div>
              </div>

              {/* Conversion Direction */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">جهت تبدیل و بستن حساب:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFixingDirection('gold_to_rial')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      fixingDirection === 'gold_to_rial'
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-md'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>بستن طلا به ریال (فروش طلا به نرخ روز)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFixingDirection('rial_to_gold')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      fixingDirection === 'rial_to_gold'
                        ? 'bg-blue-500/15 border-blue-500 text-blue-300 shadow-md'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>تبدیل طلب ریالی به طلای ۷۵۰ (خرید طلا)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-300">وزن طلای مورد نظر برای بستن (گرم):</label>
                    <button
                      type="button"
                      onClick={() => setFixingGoldWeight(Math.abs(currentGoldBalance))}
                      className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                    >
                      کل مانده ({Math.abs(currentGoldBalance).toFixed(3)} گرم)
                    </button>
                  </div>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={fixingGoldWeight}
                    onChange={(e) => setFixingGoldWeight(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-amber-400 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-300">نرخ توافقی هر گرم ۱۸ عیار (تومان):</label>
                    <button
                      type="button"
                      onClick={() => setFixingRateApplied(goldRate18k)}
                      className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                    >
                      نرخ زنده تابلو
                    </button>
                  </div>
                  <input
                    type="number"
                    step="1000"
                    min="1000"
                    required
                    value={fixingRateApplied}
                    onChange={(e) => setFixingRateApplied(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-white rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>
              </div>

              {/* Conversion Result Preview */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>مبلغ ریالی حاصل از بستن طلا:</span>
                  <span className="font-mono font-bold text-amber-300 text-sm">
                    {formatCurrency(fixingGoldWeight * fixingRateApplied)} {currencyLabel}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
                  {fixingDirection === 'gold_to_rial' ? (
                    <span>
                      مقدار {fixingGoldWeight.toFixed(3)} گرم از حساب طلایی کسر و مبلغ {formatCurrency(fixingGoldWeight * fixingRateApplied)} تومان به حساب ریالی ایشان منتقل می‌شود.
                    </span>
                  ) : (
                    <span>
                      مبلغ {formatCurrency(fixingGoldWeight * fixingRateApplied)} تومان از حساب ریالی کسر و مقدار {fixingGoldWeight.toFixed(3)} گرم به حساب طلایی افزوده می‌شود.
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">توضیحات و توافق مظنه</label>
                <input
                  type="text"
                  value={fixingNotes}
                  onChange={(e) => setFixingNotes(e.target.value)}
                  placeholder="مثلاً: توافق تلفنی جهت بستن طلا با مظنه عصر"
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-2xl px-3.5 py-2 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('statement')}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-2xl text-xs font-bold shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw size={16} />
                  <span>تایید و ثبت مظنه کردن در دفتر</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 5: WAGE SETTLEMENT (تسویه ریالی اجرت) */}
          {activeTab === 'wage_settlement' && (
            <form onSubmit={handleSubmitWageSettlement} className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-5 shadow-xl">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">تسویه ریالی اجرت ساخت همکار / کیفی</h3>
                    <p className="text-[11px] text-slate-400">
                      پرداخت نقدینگی یا حواله بانکی به حساب همکار و صفر/کاهش بدهی ریالی ما
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-blue-400 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                  بدهی اجرت: {formatCurrency(Math.max(0, currentRialBalance))} تومان
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-300">مبلغ پرداختی (تومان):</label>
                    <button
                      type="button"
                      onClick={() => setWageSettleAmount(Math.max(0, currentRialBalance))}
                      className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                    >
                      تسویه کل مانده
                    </button>
                  </div>
                  <input
                    type="number"
                    step="10000"
                    min="1000"
                    required
                    value={wageSettleAmount}
                    onChange={(e) => setWageSettleAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-blue-400 rounded-2xl px-3.5 py-2.5 focus:border-blue-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">روش پرداخت وجه:</label>
                  <select
                    value={wagePaymentMethod}
                    onChange={(e) => setWagePaymentMethod(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-bold text-slate-200 rounded-2xl px-3 py-2.5 focus:border-blue-500 focus:outline-none cursor-pointer"
                  >
                    <option value="bank_transfer">حواله بانکی پایا / ساتنا / کارت به کارت</option>
                    <option value="cash">پرداخت نقدی از صندوق دخل</option>
                  </select>
                </div>
              </div>

              {wagePaymentMethod === 'bank_transfer' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">حساب بانکی مبدأ فروشگاه:</label>
                    <select
                      value={selectedAccountId}
                      onChange={(e) => setSelectedAccountId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-2xl px-3 py-2.5 focus:border-blue-500 focus:outline-none cursor-pointer"
                    >
                      {bankAccounts.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.bankName} (مانده: {formatCurrency(b.balance)} ت)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">کد رهگیری / شماره ارجاع بانکی:</label>
                    <input
                      type="text"
                      value={wageTrackingNo}
                      onChange={(e) => setWageTrackingNo(e.target.value)}
                      placeholder="مثلاً: PAYA-9840215"
                      className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 rounded-2xl px-3.5 py-2.5 focus:border-blue-500 focus:outline-none text-left"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">یادداشت سند</label>
                <input
                  type="text"
                  value={wageNotes}
                  onChange={(e) => setWageNotes(e.target.value)}
                  placeholder="واریز به حساب اعلامی همکار با ارسال رسید واتساپ"
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-2xl px-3.5 py-2 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('statement')}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CreditCard size={16} />
                  <span>ثبت پرداخت اجرت و کاهش بدهی ریالی</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 6: SCRAP GOLD (تحویل طلای متفرقه با کسر ذوب) */}
          {activeTab === 'scrap_gold' && (
            <form onSubmit={handleSubmitScrapGold} className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-5 shadow-xl">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center font-bold">
                    <Coins size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">تحویل طلای متفرقه و کهنه به کیفی با کسر ذوب</h3>
                    <p className="text-[11px] text-slate-400">
                      کسر درصد خاکه و ذوب و تبدیل دقیق به عیار ۷۵۰ جهت پاس کردن حساب طلایی
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">وزن متفرقه (گرم):</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={scrapWeight}
                    onChange={(e) => setScrapWeight(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-amber-400 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">عیار تقریبی/سنجیده:</label>
                  <input
                    type="number"
                    step="1"
                    min="700"
                    max="999"
                    required
                    value={scrapPurity}
                    onChange={(e) => setScrapPurity(parseInt(e.target.value) || 740)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-slate-200 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">درصد کسر ذوب و خاکه:</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={scrapMeltLossPercent}
                    onChange={(e) => setScrapMeltLossPercent(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-orange-400 rounded-2xl px-3.5 py-2.5 focus:border-amber-500 focus:outline-none text-left"
                  />
                </div>
              </div>

              <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-300 font-bold block">وزن خالص پاس شونده (عیار ۷۵۰):</span>
                  <span className="text-[10px] text-slate-400">پس از کسر {scrapMeltLossPercent}٪ ذوب و تبدیل عیار</span>
                </div>
                <div className="text-lg font-mono font-black text-amber-400">
                  {calcEquivalent750(scrapWeight, scrapPurity, scrapMeltLossPercent).toFixed(3)} گرم ۷۵۰
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">توضیحات</label>
                <input
                  type="text"
                  value={scrapNotes}
                  onChange={(e) => setScrapNotes(e.target.value)}
                  placeholder="طلای متفرقه دستبند و گوشواره کهنه تحویل کیفی گردید"
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-2xl px-3.5 py-2 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('statement')}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-orange-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Coins size={16} />
                  <span>ثبت تحویل متفرقه و کسر از حساب طلا</span>
                </button>
              </div>
            </form>
          )}

        </div>

      </div>

      {/* Official Print Statement Modal */}
      {showPrintModal && (
        <ColleagueStatementPrintModal
          contact={contact}
          transactions={colleagueTransactions}
          settings={settings}
          goldRate18k={goldRate18k}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
};
