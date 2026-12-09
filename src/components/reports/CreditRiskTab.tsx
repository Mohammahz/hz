import React from 'react';
import { 
  CreditCard, AlertTriangle, CheckCircle2, 
  Calendar, ShieldAlert, Clock, ArrowUpRight, DollarSign,
  TrendingDown, FileCheck, Layers
} from 'lucide-react';
import { FinancialSummary } from '../../utils/financialCalculations';
import { DebtItem, CheckItem } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';

interface CreditRiskTabProps {
  summary: FinancialSummary;
  debts: DebtItem[];
  checks: CheckItem[];
  goldRate18k: number;
}

export const CreditRiskTab: React.FC<CreditRiskTabProps> = ({
  summary,
  debts = [],
  checks = [],
  goldRate18k,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const safeGoldRate = goldRate18k > 0 ? goldRate18k : 3500000;

  // Active debts
  const customerDebts = debts.filter(d => d.type === 'customer_debt' && d.status !== 'settled');
  const partnerPayables = debts.filter(d => (d.type === 'partner_payable' || d.type === 'store_debt') && d.status !== 'settled');

  // Sayad checks
  const receivableChecks = checks.filter(c => c.type === 'receivable');
  const payableChecks = checks.filter(c => c.type === 'payable');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <CreditCard size={18} className="text-amber-400" />
            <span>تحلیل ریسک اعتباری، سن مطالبات و اسناد تجاری (Credit & Debt Risk Analysis)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            پایش سررسید نسیه‌ها، مطالبات معوق، ریسک نوسان مظنه طلا و وضعیت چک‌های صیادی
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold rounded-xl flex items-center gap-1.5">
            <AlertTriangle size={14} className="text-rose-400" />
            <span>{summary.debtAging.overdueCount} پرونده معوق</span>
          </span>
        </div>
      </div>

      {/* Aging Matrix (سن مطالبات) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <Clock size={16} className="text-amber-400" />
            <span>ماتریس سن مطالبات نسیه مشتریان (Aging Schedule)</span>
          </h4>
          <span className="text-[11px] text-slate-400 font-mono">
            کل مطالبات: {formatCurrency(summary.totalReceivablesFromCustomers)} {currencySymbol}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-4 bg-slate-950 rounded-xl border border-emerald-900/40 space-y-1">
            <div className="text-emerald-400 font-bold flex items-center justify-between">
              <span>جاری (کمتر از ۱۵ روز)</span>
              <CheckCircle2 size={14} />
            </div>
            <div className="text-lg font-black text-slate-100 font-mono">
              {formatCurrency(summary.debtAging.under15Days)} <span className="text-xs font-normal text-slate-400">{currencySymbol}</span>
            </div>
            <div className="text-[10px] text-emerald-400">ریسک وصول: بسیار پایین (عادی)</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-blue-900/40 space-y-1">
            <div className="text-blue-400 font-bold flex items-center justify-between">
              <span>۱۵ الی ۳۰ روز گذشته</span>
              <Clock size={14} />
            </div>
            <div className="text-lg font-black text-slate-100 font-mono">
              {formatCurrency(summary.debtAging.between15And30Days)} <span className="text-xs font-normal text-slate-400">{currencySymbol}</span>
            </div>
            <div className="text-[10px] text-blue-300">در جریان وصول و پیگیری</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-amber-900/40 space-y-1">
            <div className="text-amber-400 font-bold flex items-center justify-between">
              <span>۳۰ الی ۶۰ روز گذشته</span>
              <AlertTriangle size={14} />
            </div>
            <div className="text-lg font-black text-slate-100 font-mono">
              {formatCurrency(summary.debtAging.between30And60Days)} <span className="text-xs font-normal text-slate-400">{currencySymbol}</span>
            </div>
            <div className="text-[10px] text-amber-300">نیازمند اخطار تسویه</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-rose-900/40 space-y-1">
            <div className="text-rose-400 font-bold flex items-center justify-between">
              <span>بیش از ۶۰ روز (مشکوک‌الوصول)</span>
              <ShieldAlert size={14} />
            </div>
            <div className="text-lg font-black text-rose-400 font-mono">
              {formatCurrency(summary.debtAging.over60Days)} <span className="text-xs font-normal text-rose-300">{currencySymbol}</span>
            </div>
            <div className="text-[10px] text-rose-400">ریسک سوخت / پیگیری حقوقی</div>
          </div>
        </div>
      </div>

      {/* Overdue Debtors Table */}
      {summary.debtAging.overdueDebtsList && summary.debtAging.overdueDebtsList.length > 0 && (
        <div className="bg-slate-900 border border-rose-900/30 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <h4 className="text-xs font-bold text-rose-400 flex items-center gap-2">
              <ShieldAlert size={16} />
              <span>فهرست تفصیلی پرونده‌های نسیه معوق و مشکوک‌الوصول</span>
            </h4>
            <span className="text-[11px] text-slate-400 font-mono">
              {summary.debtAging.overdueDebtsList.length} پرونده نیازمند پیگیری
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">نام طرف‌حساب</th>
                  <th className="p-3">شماره تماس</th>
                  <th className="p-3 text-left">مانده ریالی ({currencyLabel})</th>
                  <th className="p-3 text-center">معادل طلای ۷۵۰</th>
                  <th className="p-3 text-center">مدت تاخیر</th>
                  <th className="p-3 text-center">نوع تعهد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {summary.debtAging.overdueDebtsList.map((debt) => (
                  <tr key={debt.id} className="hover:bg-slate-850 transition-colors">
                    <td className="p-3 font-bold text-slate-100">{debt.contactName}</td>
                    <td className="p-3 font-mono text-slate-400" dir="ltr">{debt.contactPhone || '—'}</td>
                    <td className="p-3 text-left font-mono font-bold text-rose-400">
                      {formatCurrency(debt.amountToman)} {currencySymbol}
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-amber-400">
                      {debt.goldWeight750 > 0 ? `${debt.goldWeight750.toFixed(2)} گرم` : `${(debt.amountToman / safeGoldRate).toFixed(2)} گرم`}
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                        {debt.daysOverdue} روز معوق
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        debt.isGoldBased ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {debt.isGoldBased ? 'نسیه شرطی طلا' : 'ریالی ثابت'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sayad Checks & Debt Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Sayad Checks Portfolio */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
            <FileCheck size={16} className="text-amber-400" />
            <span>پرتفوی چک‌های صیادی دریافتنی و پرداختنی</span>
          </h4>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-200">چک‌های دریافتنی نزد صندوق</div>
                <div className="text-[11px] text-slate-400">
                  {receivableChecks.filter(c => c.status === 'received').length} فقره چک معتبر
                </div>
              </div>
              <div className="text-left font-mono font-bold text-emerald-400">
                {formatCurrency(summary.totalUndepositedChecks)} {currencySymbol}
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-200">چک‌های پرداختنی به تأمین‌کنندگان</div>
                <div className="text-[11px] text-slate-400">
                  {payableChecks.filter(c => c.status === 'received').length} فقره چک صادره
                </div>
              </div>
              <div className="text-left font-mono font-bold text-rose-400">
                {formatCurrency(summary.totalPendingPayableChecks)} {currencySymbol}
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-200">خالص تراز اسناد تجاری (چک‌ها)</div>
                <div className="text-[11px] text-slate-400">مازاد اسناد دریافتی بر پرداختی</div>
              </div>
              <div className="text-left font-mono font-bold text-blue-400">
                {formatCurrency(summary.totalUndepositedChecks - summary.totalPendingPayableChecks)} {currencySymbol}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Inflation Exposure Analysis */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
            <TrendingDown size={16} className="text-amber-400" />
            <span>واکاوی ریسک نوسان طلا روی مطالبات ریالی ثابت</span>
          </h4>

          <div className="p-4 bg-slate-950 rounded-xl border border-amber-500/20 text-xs space-y-3">
            <p className="text-slate-300 leading-relaxed text-[11px]">
              چنانچه نسیه‌های اعطایی به مشتریان بر مبنای مبلغ ثابت ریالی ثبت شده باشد، با هر ۱۰٪ افزایش در مظنه طلا، طلافروشی معادل <span className="text-rose-400 font-bold font-mono">{formatCurrency(Math.round(summary.totalReceivablesFromCustomers * 0.10))} {currencyLabel}</span> قدرت خرید و وزن سرمایه از دست می‌دهد.
            </p>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">توصیه اکید حسابدار:</span>
              <span className="text-amber-300 font-bold text-[11px]">
                ثبت کلیه مطالبات معوق با فرمول تبدیل به طلای ۱۸ عیار
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
