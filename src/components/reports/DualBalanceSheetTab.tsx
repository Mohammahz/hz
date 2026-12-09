import React from 'react';
import { 
  Building2, Scale, DollarSign, Coins, 
  Wallet, ShieldCheck, Printer, Download, CheckCircle2,
  HelpCircle, ArrowLeftRight, Landmark, CreditCard
} from 'lucide-react';
import { FinancialSummary } from '../../utils/financialCalculations';
import { useCurrency } from '../../utils/currencyHelper';

interface DualBalanceSheetTabProps {
  summary: FinancialSummary;
  goldRate18k: number;
  onOpenPrintModal: () => void;
}

export const DualBalanceSheetTab: React.FC<DualBalanceSheetTabProps> = ({
  summary,
  goldRate18k,
  onOpenPrintModal,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const safeGoldRate = goldRate18k > 0 ? goldRate18k : 3500000;

  // Convert Toman balances to equivalent gold grams 750 for dual balance reporting
  const liquidCashInGoldGrams = Number((summary.totalLiquidCash / safeGoldRate).toFixed(3));
  const receivablesInGoldGrams = Number(((summary.totalReceivablesFromCustomers + (summary.totalCustomerGoldReceivable750 * safeGoldRate)) / safeGoldRate).toFixed(3));
  const undepositedChecksInGoldGrams = Number((summary.totalUndepositedChecks / safeGoldRate).toFixed(3));

  const totalAssetsGoldGrams = Number((summary.totalInventoryGoldWeight750 + liquidCashInGoldGrams + receivablesInGoldGrams + undepositedChecksInGoldGrams).toFixed(3));

  const payablesInGoldGrams = Number(((summary.totalPayablesToPartners + (summary.totalPartnerGoldPayable750 * safeGoldRate)) / safeGoldRate).toFixed(3));
  const payableChecksInGoldGrams = Number((summary.totalPendingPayableChecks / safeGoldRate).toFixed(3));
  const totalLiabilitiesGoldGrams = Number((payablesInGoldGrams + payableChecksInGoldGrams).toFixed(3));

  const totalEquityGoldGrams = Number((totalAssetsGoldGrams - totalLiabilitiesGoldGrams).toFixed(3));
  const totalEquityToman = summary.totalEquityToman;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Building2 size={22} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>ترازنامه استاندارد دوگانه طلا و ریال (Gold & Rial Dual Balance Sheet)</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                تراز متوازن
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              سنجش همزمان ارزش بر مبنای وزن طلای ۱۸ عیار (گرم ۷۵۰) و بهای ریالی روز طلافروشی
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPrintModal}
            className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Printer size={14} />
            <span>چاپ رسمی ترازنامه زرگری</span>
          </button>
        </div>
      </div>

      {/* Dual Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>مجموع کل دارایی‌ها (Assets)</span>
            <Coins size={14} className="text-amber-400" />
          </div>
          <div className="text-xl font-black text-slate-100 font-mono">
            {formatCurrency(summary.totalCurrentAssets)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-xs font-bold text-amber-400 font-mono">
            معادل: {totalAssetsGoldGrams.toLocaleString('fa-IR')} گرم طلای ۷۵۰
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>مجموع بدهی‌ها و تعهدات (Liabilities)</span>
            <CreditCard size={14} className="text-rose-400" />
          </div>
          <div className="text-xl font-black text-rose-400 font-mono">
            {formatCurrency(summary.totalCurrentLiabilities)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-xs font-bold text-rose-300 font-mono">
            معادل: {totalLiabilitiesGoldGrams.toLocaleString('fa-IR')} گرم طلای ۷۵۰
          </div>
        </div>

        <div className="bg-slate-900 border border-emerald-900/40 p-4 rounded-2xl bg-gradient-to-b from-emerald-950/20 to-transparent space-y-1">
          <div className="text-xs text-emerald-300 flex items-center justify-between">
            <span>خالص ارزش ویژه و حقوق صاحب سرمایه (Equity)</span>
            <ShieldCheck size={14} className="text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400 font-mono">
            {formatCurrency(totalEquityToman)} <span className="text-xs font-normal text-emerald-200/80">{currencyLabel}</span>
          </div>
          <div className="text-xs font-bold text-emerald-300 font-mono">
            معادل: {totalEquityGoldGrams.toLocaleString('fa-IR')} گرم طلای ۱۸ عیار خالص
          </div>
        </div>
      </div>

      {/* Two Columns: Assets vs Liabilities & Equity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column 1: Assets */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <h4 className="text-xs font-bold text-slate-100">دارایی‌های جاری و سرمایه‌ای (Assets)</h4>
            </div>
            <span className="text-[11px] text-emerald-400 font-mono font-bold">
              {formatCurrency(summary.totalCurrentAssets)} {currencySymbol}
            </span>
          </div>

          <div className="divide-y divide-slate-800/80 text-xs">
            {/* Category: Manufactured Gold */}
            <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-200">طلای ساخته‌شده و موجودی بخش انبارداری</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  وزن خالص: {summary.manufacturedGoldWeight.toFixed(2)} گرم ۷۵۰
                </div>
              </div>
              <div className="text-left font-mono font-bold text-amber-400">
                {formatCurrency(Math.round(summary.manufacturedGoldWeight * safeGoldRate))} {currencySymbol}
              </div>
            </div>

            {/* Category: Melted Gold */}
            <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-200">طلای آب‌شده و انگ‌دار گاوصندوق</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  وزن معادل: {summary.meltedGoldWeight.toFixed(2)} گرم ۷۵۰
                </div>
              </div>
              <div className="text-left font-mono font-bold text-amber-400">
                {formatCurrency(Math.round(summary.meltedGoldWeight * safeGoldRate))} {currencySymbol}
              </div>
            </div>

            {/* Category: Bullion & Coins */}
            <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-200">شمش‌های ۲۴ عیار و مسکوکات طلا</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  وزن شمش: {summary.bullionGoldWeight.toFixed(2)} گرم | {summary.coinCount} قطعه سکه
                </div>
              </div>
              <div className="text-left font-mono font-bold text-amber-400">
                {formatCurrency(Math.round(summary.bullionGoldWeight * safeGoldRate * 1.33))} {currencySymbol}
              </div>
            </div>

            {/* Category: Bank Accounts */}
            <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-200">موجودی حساب‌های بانکی متصل به پوز</div>
                <div className="text-[11px] text-slate-400">موجودی در گردش کارتخوان‌ها و شبا</div>
              </div>
              <div className="text-left font-mono font-bold text-blue-400">
                {formatCurrency(summary.totalBankBalance)} {currencySymbol}
              </div>
            </div>

            {/* Category: Cashbox */}
            <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-200">موجودی صندوق نقد و دخل مغازه</div>
                <div className="text-[11px] text-slate-400">اسکناس ریالی و تنخواه‌گردان</div>
              </div>
              <div className="text-left font-mono font-bold text-blue-400">
                {formatCurrency(summary.totalCashBalance)} {currencySymbol}
              </div>
            </div>

            {/* Category: Receivables */}
            <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-200">مطالبات نسیه از مشتریان</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  ریالی + طلایی: {summary.totalCustomerGoldReceivable750.toFixed(2)} گرم ۷۵۰
                </div>
              </div>
              <div className="text-left font-mono font-bold text-emerald-400">
                {formatCurrency(summary.totalReceivablesFromCustomers + (summary.totalCustomerGoldReceivable750 * safeGoldRate))} {currencySymbol}
              </div>
            </div>

            {/* Category: Undeposited Checks */}
            <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-200">اسناد دریافتنی (چک‌های صیادی نزد صندوق)</div>
                <div className="text-[11px] text-slate-400">چک‌های معتبر در جریان وصول</div>
              </div>
              <div className="text-left font-mono font-bold text-slate-200">
                {formatCurrency(summary.totalUndepositedChecks)} {currencySymbol}
              </div>
            </div>

            {/* Total Assets Footer */}
            <div className="p-4 bg-slate-950 font-black text-sm flex justify-between items-center text-emerald-400 border-t border-slate-800">
              <span>جمع کل دارایی‌ها (Total Assets):</span>
              <span className="font-mono">{formatCurrency(summary.totalCurrentAssets)} {currencyLabel}</span>
            </div>
          </div>
        </div>

        {/* Column 2: Liabilities & Equity */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
          <div>
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
                <h4 className="text-xs font-bold text-slate-100">بدهی‌ها و تعهدات (Liabilities)</h4>
              </div>
              <span className="text-[11px] text-rose-400 font-mono font-bold">
                {formatCurrency(summary.totalCurrentLiabilities)} {currencySymbol}
              </span>
            </div>

            <div className="divide-y divide-slate-800/80 text-xs">
              {/* Payables to Partners */}
              <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-200">بدهی نسیه و مانده‌حساب به بنکداران و همکاران</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    مانده طلایی: {summary.totalPartnerGoldPayable750.toFixed(2)} گرم ۷۵۰
                  </div>
                </div>
                <div className="text-left font-mono font-bold text-rose-400">
                  {formatCurrency(summary.totalPayablesToPartners + (summary.totalPartnerGoldPayable750 * safeGoldRate))} {currencySymbol}
                </div>
              </div>

              {/* Payable Checks */}
              <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-200">اسناد پرداختنی (چک‌های صیادی صادره سررسید نشده)</div>
                  <div className="text-[11px] text-slate-400">تعهدات پرداختی به تأمین‌کنندگان</div>
                </div>
                <div className="text-left font-mono font-bold text-rose-400">
                  {formatCurrency(summary.totalPendingPayableChecks)} {currencySymbol}
                </div>
              </div>

              {/* VAT Payable */}
              <div className="p-3.5 flex justify-between items-center hover:bg-slate-850">
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-200">تعهدات مالیات بر ارزش افزوده دوره</div>
                  <div className="text-[11px] text-slate-400">خالص مالیات قابل پرداخت به سازمان مالیاتی</div>
                </div>
                <div className="text-left font-mono font-bold text-amber-400">
                  {formatCurrency(summary.netVatPayable)} {currencySymbol}
                </div>
              </div>
            </div>
          </div>

          {/* Owner's Equity Block */}
          <div className="border-t-2 border-slate-800 bg-slate-950/90">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span>
                <span className="text-xs font-bold text-blue-300">حقوق صاحبان سهام و سرمایه خالص (Equity)</span>
              </div>
              <span className="text-xs font-mono font-bold text-blue-400">
                {formatCurrency(totalEquityToman)} {currencySymbol}
              </span>
            </div>

            <div className="p-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>سرمایه خالص به ارزش ریالی روز:</span>
                <span className="font-mono font-bold text-slate-100">{formatCurrency(totalEquityToman)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>معادل سرمایه خالص به گرم طلای ۱۸ عیار:</span>
                <span className="font-mono font-bold text-amber-400">{totalEquityGoldGrams.toLocaleString('fa-IR')} گرم</span>
              </div>
            </div>

            {/* Total Balance (Liabilities + Equity) */}
            <div className="p-4 bg-slate-950 font-black text-sm flex justify-between items-center text-blue-400 border-t border-slate-800">
              <span>جمع بدهی‌ها و سرمایه (Total Liabilities & Equity):</span>
              <span className="font-mono">{formatCurrency(summary.totalCurrentAssets)} {currencyLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
