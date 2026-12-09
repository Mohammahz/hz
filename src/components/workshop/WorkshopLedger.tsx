import React, { useState } from 'react';
import { 
  Scale, DollarSign, Hammer, CheckCircle2, 
  ArrowUpRight, ArrowDownRight, Plus, RefreshCw, 
  Phone, User, ShieldCheck, Wallet, ChevronLeft
} from 'lucide-react';
import { WorkshopOrder, Contact } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';

interface WorkshopLedgerProps {
  orders: WorkshopOrder[];
  contacts: Contact[];
  goldRate18k: number;
  onOpenNewOrderForWorkshop: (workshopId: string, workshopName: string) => void;
}

export const WorkshopLedger: React.FC<WorkshopLedgerProps> = ({
  orders,
  contacts,
  goldRate18k,
  onOpenNewOrderForWorkshop,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol, fromToman, formatShort } = useCurrency();
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string | null>(null);

  // Group orders by workshop
  const workshopMap: Record<string, {
    name: string;
    contact?: Contact;
    orders: WorkshopOrder[];
    totalSentGold: number;
    totalReceivedGold: number;
    totalGoldLoss: number;
    netGoldBalance: number; // طلای مانده نزد کارگاه
    totalWage: number;
    totalPaidWage: number;
    netWageDebt: number; // بدهی اجرت به کارگاه
  }> = {};

  orders.forEach(order => {
    const key = order.workshopId || order.workshopName || 'unknown';
    if (!workshopMap[key]) {
      const contact = contacts.find(c => c.id === order.workshopId || c.name === order.workshopName);
      workshopMap[key] = {
        name: order.workshopName || contact?.name || 'کارگاه متفرقه',
        contact,
        orders: [],
        totalSentGold: 0,
        totalReceivedGold: 0,
        totalGoldLoss: 0,
        netGoldBalance: 0,
        totalWage: 0,
        totalPaidWage: 0,
        netWageDebt: 0,
      };
    }

    const w = workshopMap[key];
    w.orders.push(order);

    const sent = order.equivalent750Sent || order.initialRawGoldWeight || 0;
    const rec = order.finishedGoldWeight || 0;
    const loss = order.goldLossWeight || 0;
    const wage = order.totalWage || (order.wagePerGram * (order.initialRawGoldWeight || 0));
    const paid = order.paidWageAmount || 0;

    w.totalSentGold += sent;
    w.totalReceivedGold += rec;
    w.totalGoldLoss += loss;
    w.totalWage += wage;
    w.totalPaidWage += paid;
  });

  // Calculate net balances for each workshop
  Object.values(workshopMap).forEach(w => {
    w.netGoldBalance = Number((w.totalSentGold - w.totalReceivedGold - w.totalGoldLoss).toFixed(3));
    w.netWageDebt = Math.max(0, w.totalWage - w.totalPaidWage);
  });

  const workshopsList = Object.entries(workshopMap).map(([id, data]) => ({
    id,
    ...data,
  }));

  // Overall sums
  const totalGoldInAllWorkshops = workshopsList.reduce((s, w) => s + Math.max(0, w.netGoldBalance), 0);
  const totalWageOwedToAllWorkshops = workshopsList.reduce((s, w) => s + w.netWageDebt, 0);

  return (
    <div className="space-y-6">
      {/* Ledger Overview KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>مجموع طلای امانی نزد کارگاه‌ها</span>
            <Scale size={18} className="text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono">
            {totalGoldInAllWorkshops.toFixed(3)} <span className="text-xs font-sans text-slate-400 font-normal">گرم ۷۵۰</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">
            ارزش مظنه روز: <strong className="text-slate-200">{formatShort(totalGoldInAllWorkshops * goldRate18k)}</strong>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>مانده بدهی اجرت ساخت و مخراجی</span>
            <Wallet size={18} className="text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono">
            {formatCurrency(totalWageOwedToAllWorkshops)} <span className="text-xs font-sans text-slate-400 font-normal">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            مجموع مطالبات پرداخت‌نشده استادکاران
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>کارگاه‌ها و استادکاران فعال</span>
            <Hammer size={18} className="text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-400 font-mono">
            {workshopsList.length} <span className="text-xs font-sans text-slate-400 font-normal">مرکز تولید</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            دارای سفارشات جاری و سابقه تراکنش
          </div>
        </div>
      </div>

      {/* Workshop Account Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Hammer size={16} className="text-amber-400" />
            <span>تراز طلایی و ریالی به تفکیک کارگاه‌ها:</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workshopsList.map((ws) => {
            const hasGoldWithThem = ws.netGoldBalance > 0.001;

            return (
              <div
                key={ws.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-sm space-y-4 transition-all"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                      <Hammer size={16} className="text-amber-400" />
                      <span>{ws.name}</span>
                    </h4>
                    {ws.contact?.phone && (
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1 font-mono">
                        <Phone size={12} className="text-slate-500" />
                        <span>{ws.contact.phone}</span>
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => onOpenNewOrderForWorkshop(ws.id, ws.name)}
                    className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>سفارش جدید</span>
                  </button>
                </div>

                {/* Balances Grid */}
                <div className="grid grid-cols-2 gap-3 font-mono">
                  {/* Gold Balance */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-[11px] text-slate-400 block font-sans mb-1">
                      مانده طلای امانی (۷۵۰):
                    </span>
                    <div className="text-lg font-black text-amber-300">
                      {ws.netGoldBalance.toFixed(3)} <span className="text-xs font-sans text-slate-400">گرم</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      {hasGoldWithThem ? 'طلا نزد کارگاه موجود است' : 'حساب طلا تسویه است'}
                    </div>
                  </div>

                  {/* Wage Balance */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-[11px] text-slate-400 block font-sans mb-1">
                      مانده بستانکاری اجرت:
                    </span>
                    <div className="text-lg font-black text-rose-400">
                      {formatCurrency(ws.netWageDebt)} <span className="text-xs font-sans text-slate-400">{currencySymbol}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      از کل اجرت {formatShort(ws.totalWage)}
                    </div>
                  </div>
                </div>

                {/* Historical Details Breakdown */}
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-400">کل طلای خام ارسالی:</span>
                    <span className="text-slate-200">{ws.totalSentGold.toFixed(3)} گرم</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-400">کل طلای ساخته تحویل شده:</span>
                    <span className="text-emerald-400 font-bold">{ws.totalReceivedGold.toFixed(3)} گرم</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-400">مجموع کسر ساخت و خاک‌کشی:</span>
                    <span className="text-rose-400">{ws.totalGoldLoss.toFixed(3)} گرم</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-800/80">
                    <span className="font-sans text-slate-400">تعداد سفارشات در سوابق:</span>
                    <span className="text-slate-300 font-sans">{ws.orders.length} سفارش</span>
                  </div>
                </div>
              </div>
            );
          })}

          {workshopsList.length === 0 && (
            <div className="col-span-full py-16 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
              هیچ کارگاه یا سفارشی برای نمایش تراز حسابی وجود ندارد.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
