import React from 'react';
import { 
  Hammer, AlertTriangle, CheckCircle2, 
  Layers, Percent, Coins, DollarSign, Scale
} from 'lucide-react';
import { FinancialSummary } from '../../utils/financialCalculations';
import { WorkshopOrder } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';

interface WorkshopAuditTabProps {
  summary: FinancialSummary;
  workshopOrders: WorkshopOrder[];
  goldRate18k: number;
}

export const WorkshopAuditTab: React.FC<WorkshopAuditTabProps> = ({
  summary,
  workshopOrders = [],
  goldRate18k,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const safeGoldRate = goldRate18k > 0 ? goldRate18k : 3500000;

  // Group by workshop
  const workshopMap: {
    [key: string]: {
      name: string;
      orderCount: number;
      goldSent: number;
      goldReceived: number;
      lossGrams: number;
      lossPercent: number;
      wagesTotal: number;
    };
  } = {};

  workshopOrders.forEach((o) => {
    const key = o.workshopName || 'کارگاه متفرقه';
    if (!workshopMap[key]) {
      workshopMap[key] = {
        name: key,
        orderCount: 0,
        goldSent: 0,
        goldReceived: 0,
        lossGrams: 0,
        lossPercent: 0,
        wagesTotal: 0,
      };
    }
    workshopMap[key].orderCount += 1;
    workshopMap[key].goldSent += (o.equivalent750Sent || o.initialRawGoldWeight || 0);
    workshopMap[key].goldReceived += (o.finishedGoldWeight || 0);
    workshopMap[key].lossGrams += (o.goldLossWeight || 0);
    workshopMap[key].wagesTotal += (o.totalWage || 0);
  });

  Object.values(workshopMap).forEach((w) => {
    if (w.goldSent > 0) {
      w.lossPercent = Number(((w.lossGrams / w.goldSent) * 100).toFixed(2));
    }
  });

  const workshopList = Object.values(workshopMap);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Hammer size={18} className="text-amber-400" />
            <span>حسابرسی کارگاه‌های طلاسازی و تحلیل کسری طلا (Workshop & Loss Audit)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            بررسی دقیق طلای تحویلی، مصنوعات دریافتی، درصد واقعی کسر طلا و اجرت‌های ساخت
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl font-bold font-mono">
            میانگین کسری: {summary.averageWorkshopLossPercent}٪
          </span>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="text-slate-400 flex items-center justify-between">
            <span>مجموع طلای ارسالی به کارگاه</span>
            <Coins size={14} className="text-amber-400" />
          </div>
          <div className="text-lg font-black text-slate-100 font-mono">
            {summary.totalGoldSentToWorkshop.toFixed(2)} <span className="text-xs font-normal text-slate-400">گرم ۷۵۰</span>
          </div>
          <div className="text-[10px] text-slate-500">طلای خام و آب‌شده تحویلی</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="text-slate-400 flex items-center justify-between">
            <span>مصنوعات آماده تحویل‌گرفته</span>
            <CheckCircle2 size={14} className="text-emerald-400" />
          </div>
          <div className="text-lg font-black text-emerald-400 font-mono">
            {summary.totalGoldReceivedFromWorkshop.toFixed(2)} <span className="text-xs font-normal text-emerald-300/80">گرم</span>
          </div>
          <div className="text-[10px] text-slate-500">افزوده شده به موجودی بخش انبارداری</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="text-slate-400 flex items-center justify-between">
            <span>مجموع کسری طلا (Gold Loss)</span>
            <Scale size={14} className="text-rose-400" />
          </div>
          <div className="text-lg font-black text-rose-400 font-mono">
            {summary.totalGoldLossGrams.toFixed(2)} <span className="text-xs font-normal text-rose-300">گرم</span>
          </div>
          <div className="text-[10px] text-rose-400/80">
            معادل ریالی: {formatCurrency(Math.round(summary.totalGoldLossGrams * safeGoldRate))} {currencySymbol}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="text-slate-400 flex items-center justify-between">
            <span>مجموع اجرت ساخت کارگاه‌ها</span>
            <DollarSign size={14} className="text-blue-400" />
          </div>
          <div className="text-lg font-black text-blue-400 font-mono">
            {formatCurrency(summary.totalWorkshopWageExpense)} <span className="text-xs font-normal text-slate-400">{currencySymbol}</span>
          </div>
          <div className="text-[10px] text-slate-500">دستمزد طلاسازی و مخراجی</div>
        </div>
      </div>

      {/* Workshop Comparative Audit Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
            <Layers size={16} className="text-amber-400" />
            <span>جدول مقایسه عملکرد و راندمان کارگاه‌های همکار</span>
          </h4>
          <span className="text-[11px] text-slate-400 font-mono">
            تعداد کارگاه‌های فعال: {workshopList.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">نام کارگاه / طلاساز</th>
                <th className="p-3 text-center">تعداد سفارشات</th>
                <th className="p-3 text-center">طلای ارسالی (گرم)</th>
                <th className="p-3 text-center">طلای دریافتی (گرم)</th>
                <th className="p-3 text-center">کسری طلا (گرم)</th>
                <th className="p-3 text-center">درصد کسری واقعی</th>
                <th className="p-3 text-left">مجموع دستمزد ({currencyLabel})</th>
                <th className="p-3 text-center">وضعیت راندمان</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {workshopList.map((w, idx) => (
                <tr key={idx} className="hover:bg-slate-850 transition-colors">
                  <td className="p-3 font-bold text-slate-100">{w.name}</td>
                  <td className="p-3 text-center font-mono">{w.orderCount}</td>
                  <td className="p-3 text-center font-mono">{w.goldSent.toFixed(2)}</td>
                  <td className="p-3 text-center font-mono text-emerald-400">{w.goldReceived.toFixed(2)}</td>
                  <td className="p-3 text-center font-mono text-rose-400">{w.lossGrams.toFixed(2)}</td>
                  <td className="p-3 text-center font-mono font-bold text-amber-300">{w.lossPercent}٪</td>
                  <td className="p-3 text-left font-mono text-slate-200">{formatCurrency(w.wagesTotal)}</td>
                  <td className="p-3 text-center">
                    {w.lossPercent <= 3.2 ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                        بسیار عالی
                      </span>
                    ) : w.lossPercent <= 4.0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                        در حد استاندارد
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold">
                        کسری بالا (نیازمند بررسی)
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {workshopList.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    هنوز اطلاعات سفارشی برای کارگاه‌ها ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
