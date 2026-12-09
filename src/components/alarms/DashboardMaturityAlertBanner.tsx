import React from 'react';
import { 
  Bell, AlertTriangle, ShieldAlert, CreditCard, Scale, 
  ChevronLeft, Clock, Calendar, CheckCircle2, Volume2 
} from 'lucide-react';
import { MaturityAlarmItem, getAlarmStats, playMaturityChime } from '../../services/alarmService';
import { useCurrency } from '../../utils/currencyHelper';

interface DashboardMaturityAlertBannerProps {
  alarms: MaturityAlarmItem[];
  goldRate18k: number;
  onOpenAlarmHub: () => void;
}

export const DashboardMaturityAlertBanner: React.FC<DashboardMaturityAlertBannerProps> = ({
  alarms,
  goldRate18k,
  onOpenAlarmHub,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const stats = getAlarmStats(alarms, goldRate18k);

  // If absolutely no alarms at all in the system, show nothing or clean status
  if (alarms.length === 0) {
    return null;
  }

  const hasUrgent = stats.urgentCount > 0 || stats.payableDeficitAlertsCount > 0;

  return (
    <div 
      onClick={onOpenAlarmHub}
      className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer shadow-lg group relative overflow-hidden ${
        hasUrgent 
          ? 'bg-gradient-to-r from-rose-950/70 via-slate-900 to-amber-950/40 border-rose-700/60 hover:border-rose-500 hover:shadow-rose-900/20' 
          : 'bg-gradient-to-r from-amber-950/50 via-slate-900 to-slate-950 border-amber-600/40 hover:border-amber-400 hover:shadow-amber-900/20'
      }`}
    >
      {/* Decorative background glow */}
      <div className={`absolute -right-10 -top-10 w-36 h-36 rounded-full blur-3xl pointer-events-none opacity-20 ${
        hasUrgent ? 'bg-rose-500' : 'bg-amber-500'
      }`} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
        
        {/* Right side: Icon & Title & Breakdown */}
        <div className="flex items-start sm:items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner ${
            hasUrgent 
              ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse' 
              : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
          }`}>
            <Bell size={20} className={hasUrgent ? 'animate-bounce' : ''} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs sm:text-sm font-black text-slate-100 flex items-center gap-1.5">
                <span>مرکز آلارم سررسیدها:</span>
                {hasUrgent ? (
                  <span className="text-rose-400">
                    {stats.urgentCount} موعد فوری نیازمند پیگیری
                  </span>
                ) : (
                  <span className="text-amber-300">
                    {stats.totalAlarms} مورد سررسید در روزهای آتی
                  </span>
                )}
              </h3>

              {stats.overdueCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white animate-pulse font-mono">
                  {stats.overdueCount} معوق گذشته
                </span>
              )}

              {stats.todayCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950 font-mono">
                  {stats.todayCount} سررسید امروز
                </span>
              )}
            </div>

            {/* Quick Metrics Breakdown */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-slate-300">
              
              {/* Receivable checks */}
              {stats.receivableChecksCount > 0 && (
                <span className="flex items-center gap-1 text-emerald-300 font-medium">
                  <CreditCard size={12} className="text-emerald-400 shrink-0" />
                  <span>چک‌های دریافتی:</span>
                  <strong className="font-mono">{formatCurrency(stats.receivableChecksAmount)}</strong> {currencySymbol}
                </span>
              )}

              {/* Payable Deficits or payable checks */}
              {stats.payableDeficitAlertsCount > 0 ? (
                <span className="flex items-center gap-1 text-rose-400 font-bold">
                  <ShieldAlert size={12} className="shrink-0" />
                  <span>{stats.payableDeficitAlertsCount} چک پرداختی با کسری حساب!</span>
                </span>
              ) : stats.payableChecksCount > 0 ? (
                <span className="flex items-center gap-1 text-blue-300">
                  <span>چک پرداختی:</span>
                  <strong className="font-mono">{formatCurrency(stats.payableChecksAmount)}</strong> {currencySymbol}
                </span>
              ) : null}

              {/* Gold Commitments */}
              {stats.totalGoldWeight750 > 0 && (
                <span className="flex items-center gap-1 text-amber-300 font-medium">
                  <Scale size={12} className="text-amber-400 shrink-0" />
                  <span>تسویه طلایی:</span>
                  <strong className="font-mono">{stats.totalGoldWeight750.toFixed(2)}</strong> گرم ۷۵۰ ({formatCurrency(stats.goldEstimatedValueToman)} {currencySymbol})
                </span>
              )}

            </div>
          </div>
        </div>

        {/* Left side: Action Button */}
        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            type="button"
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer ${
              hasUrgent 
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30' 
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-900/30'
            }`}
          >
            <span>بررسی و مدیریت سررسیدها</span>
            <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          </button>
        </div>

      </div>
    </div>
  );
};
