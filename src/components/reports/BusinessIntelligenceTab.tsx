import React, { useState, useMemo } from 'react';
import { 
  Sparkles, TrendingUp, DollarSign, ArrowUpRight, ArrowDownRight, 
  Layers, PackageCheck, AlertTriangle, ShieldCheck, Scale, 
  Calendar, CheckCircle2, Award, Zap, PieChart as PieIcon, BarChart3,
  HelpCircle, ArrowRightLeft, Clock, Boxes, Compass, RefreshCw
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, BarChart, Bar, PieChart, Pie, Cell, CartesianGrid, Legend 
} from 'recharts';
import { 
  SaleInvoice, Product, Contact, DebtItem, 
  CheckItem, WorkshopOrder, GoldRate 
} from '../../types';
import { ComprehensiveFinancialSummary } from '../../utils/financialCalculations';
import { useCurrency } from '../../utils/currencyHelper';

interface BusinessIntelligenceTabProps {
  summary: ComprehensiveFinancialSummary;
  invoices: SaleInvoice[];
  products: Product[];
  contacts?: Contact[];
  debts?: DebtItem[];
  checks?: CheckItem[];
  workshopOrders?: WorkshopOrder[];
  goldRate18k: number;
}

const CATEGORY_NAMES: Record<string, string> = {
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
  scrap: 'طلای کهنه و متفرقه',
  gemstone: 'جواهرات و سنگ',
  silver: 'نقره',
  currency: 'ارز',
  other: 'سایر مصنوعات',
};

const CATEGORY_COLORS = [
  '#f59e0b', '#3b82f6', '#10b981', '#ec4899', 
  '#8b5cf6', '#06b6d4', '#f97316', '#14b8a6', 
  '#6366f1', '#eab308', '#84cc16', '#a855f7'
];

export const BusinessIntelligenceTab: React.FC<BusinessIntelligenceTabProps> = ({
  summary,
  invoices = [],
  products = [],
  contacts = [],
  debts = [],
  checks = [],
  workshopOrders = [],
  goldRate18k,
}) => {
  const { formatCurrency, currencyLabel, fromToman } = useCurrency();
  const [selectedSubTab, setSelectedSubTab] = useState<'real_profit' | 'categories' | 'cash_gold_forecast' | 'strategic_insights'>('real_profit');

  // ==========================================
  // 1. Real Gold-Weight Profit Calculations
  // ==========================================
  const realProfitAnalysis = useMemo(() => {
    let totalNominalSales = 0;
    let totalHistoricalRawGold = 0;
    let totalMakingFeesReceived = 0;
    let totalTradeProfit = 0;
    let totalDiscountsGiven = 0;
    let totalGoldWeightSoldGrams = 0;

    invoices.forEach(inv => {
      totalNominalSales += (inv.finalPayable || 0);
      totalHistoricalRawGold += (inv.totalRawGoldPrice || 0);
      totalMakingFeesReceived += (inv.totalMakingFee || 0);
      totalTradeProfit += (inv.totalProfit || 0);
      totalDiscountsGiven += (inv.discount || 0);

      const weight = inv.items.reduce((sum, item) => sum + (item.netGoldWeight || item.weight || 0), 0);
      totalGoldWeightSoldGrams += weight;
    });

    // Operational Spread = Actual earned profit from trade markup + making fee - discounts
    const netOperationalProfitToman = Math.max(0, (totalMakingFeesReceived + totalTradeProfit) - totalDiscountsGiven);

    // Current replacement cost of sold gold at today's 18K rate
    const currentGoldPrice = goldRate18k || 4850000;
    const currentReplacementCostToman = totalGoldWeightSoldGrams * currentGoldPrice;

    // Gold inflation spread (difference between today's cost to replace vs what was invoiced as raw gold)
    const goldInflationSpreadToman = currentReplacementCostToman - totalHistoricalRawGold;

    // Real Pure Gold Yield Generated (Equivalent pure gold 750 weight earned by the store)
    const realGoldWeightEarnedGrams = currentGoldPrice > 0 ? (netOperationalProfitToman / currentGoldPrice) : 0;

    // Nominal accounting profit (Total Revenue - Historical Raw Gold)
    const nominalAccountingProfitToman = totalNominalSales - totalHistoricalRawGold;

    // Ratio of Real Operational Profit vs Inflation "Illusion"
    const operationalSharePercent = nominalAccountingProfitToman > 0 
      ? Math.min(100, Math.round((netOperationalProfitToman / nominalAccountingProfitToman) * 100))
      : 100;

    return {
      totalNominalSales,
      totalHistoricalRawGold,
      totalMakingFeesReceived,
      totalTradeProfit,
      totalDiscountsGiven,
      totalGoldWeightSoldGrams,
      netOperationalProfitToman,
      currentReplacementCostToman,
      goldInflationSpreadToman,
      realGoldWeightEarnedGrams,
      nominalAccountingProfitToman,
      operationalSharePercent,
      currentGoldPrice,
    };
  }, [invoices, goldRate18k]);

  // ==========================================
  // 2. Category Performance & Turnover Velocity
  // ==========================================
  const categoryAnalysis = useMemo(() => {
    const stats: Record<string, {
      categoryKey: string;
      title: string;
      stockWeight: number;
      stockCount: number;
      soldWeight: number;
      soldCount: number;
      revenueToman: number;
      profitToman: number;
      makingFeeToman: number;
    }> = {};

    // Initialize all known categories
    Object.keys(CATEGORY_NAMES).forEach(k => {
      stats[k] = {
        categoryKey: k,
        title: CATEGORY_NAMES[k],
        stockWeight: 0,
        stockCount: 0,
        soldWeight: 0,
        soldCount: 0,
        revenueToman: 0,
        profitToman: 0,
        makingFeeToman: 0,
      };
    });

    // Accumulate current inventory
    products.forEach(p => {
      const cat = p.category || 'other';
      if (!stats[cat]) {
        stats[cat] = {
          categoryKey: cat,
          title: CATEGORY_NAMES[cat] || cat,
          stockWeight: 0,
          stockCount: 0,
          soldWeight: 0,
          soldCount: 0,
          revenueToman: 0,
          profitToman: 0,
          makingFeeToman: 0,
        };
      }
      if (p.status === 'available') {
        stats[cat].stockWeight += (p.netGoldWeight || p.weight || 0);
        stats[cat].stockCount += 1;
      }
    });

    // Accumulate sold items from invoices
    invoices.forEach(inv => {
      (inv.items || []).forEach(item => {
        const cat = item.category || 'other';
        if (!stats[cat]) {
          stats[cat] = {
            categoryKey: cat,
            title: CATEGORY_NAMES[cat] || cat,
            stockWeight: 0,
            stockCount: 0,
            soldWeight: 0,
            soldCount: 0,
            revenueToman: 0,
            profitToman: 0,
            makingFeeToman: 0,
          };
        }
        const w = item.netGoldWeight || item.weight || 0;
        stats[cat].soldWeight += w;
        stats[cat].soldCount += 1;
        stats[cat].revenueToman += (item.totalPrice || 0);
        stats[cat].profitToman += (item.profitAmount || 0);
        stats[cat].makingFeeToman += (item.makingFeeAmount || 0);
      });
    });

    const list = Object.values(stats)
      .filter(s => s.stockCount > 0 || s.soldCount > 0)
      .map(s => {
        const totalWeightTracked = s.stockWeight + s.soldWeight;
        const turnoverRate = totalWeightTracked > 0 ? (s.soldWeight / totalWeightTracked) * 100 : 0;
        const totalCategoryProfit = s.profitToman + s.makingFeeToman;
        const profitPerGram = s.soldWeight > 0 ? (totalCategoryProfit / s.soldWeight) : 0;

        let matrixTag: 'star' | 'cash_cow' | 'question' | 'slow';
        let matrixLabel = '';
        let matrixColor = '';

        if (turnoverRate >= 30 && profitPerGram >= 300000) {
          matrixTag = 'star';
          matrixLabel = 'ستاره (پرگردش و پرسود)';
          matrixColor = 'text-emerald-400 bg-emerald-950/80 border-emerald-700/60';
        } else if (turnoverRate >= 30) {
          matrixTag = 'cash_cow';
          matrixLabel = 'پرگردش نقدی (سریع‌فروش)';
          matrixColor = 'text-blue-400 bg-blue-950/80 border-blue-700/60';
        } else if (profitPerGram >= 350000) {
          matrixTag = 'question';
          matrixLabel = 'مارجین بالا / کندگردش';
          matrixColor = 'text-amber-400 bg-amber-950/80 border-amber-700/60';
        } else {
          matrixTag = 'slow';
          matrixLabel = 'راکد / خواب سرمایه';
          matrixColor = 'text-rose-400 bg-rose-950/80 border-rose-700/60';
        }

        return {
          ...s,
          turnoverRate: Math.round(turnoverRate),
          totalCategoryProfit,
          profitPerGram: Math.round(profitPerGram),
          matrixTag,
          matrixLabel,
          matrixColor,
        };
      })
      .sort((a, b) => b.soldWeight - a.soldWeight);

    return list;
  }, [products, invoices]);

  // ==========================================
  // 3. 30-Day Cashflow & Goldflow Forecast
  // ==========================================
  const forecastAnalysis = useMemo(() => {
    // Current Balances
    const currentCashAndBankToman = summary.totalLiquidCash;
    const currentShowcaseGoldGrams = summary.totalInventoryGoldWeight750;

    // Checks receivable & payable next 30 days
    const next30DaysReceivableChecks = checks
      .filter(c => c.type === 'receivable' && (c.status === 'received' || c.status === 'in_clearing'))
      .reduce((sum, c) => sum + c.amount, 0);

    const next30DaysPayableChecks = checks
      .filter(c => c.type === 'payable' && (c.status === 'received' || c.status === 'in_clearing'))
      .reduce((sum, c) => sum + c.amount, 0);

    // Debts receivable & debts payable
    const customerDebtsReceivable = debts
      .filter(d => d.type === 'customer_debt' && d.status !== 'settled')
      .reduce((sum, d) => sum + Math.max(0, (d.amountToman || 0) - (d.settledAmountToman || 0)), 0);

    const supplierDebtsPayable = debts
      .filter(d => (d.type === 'store_debt' || d.type === 'partner_payable') && d.status !== 'settled')
      .reduce((sum, d) => sum + Math.max(0, (d.amountToman || 0) - (d.settledAmountToman || 0)), 0);

    // Workshop gold commitments
    const pendingWorkshopGoldCommitted = workshopOrders
      .filter(o => o.status === 'sent' || o.status === 'in_progress')
      .reduce((sum, o) => sum + (o.initialRawGoldWeight || 0), 0);

    // Historical average daily sales
    const pastInvoicesCount = invoices.length || 1;
    const totalSalesToman = invoices.reduce((s, i) => s + (i.finalPayable || 0), 0);
    const avgDailySalesToman = Math.round(totalSalesToman / Math.max(1, pastInvoicesCount * 2));

    const estimated30DaySalesInflow = avgDailySalesToman * 20; // 20 working days

    // Total Projected Inflow & Outflow
    const totalProjectedCashInflows = next30DaysReceivableChecks + Math.round(customerDebtsReceivable * 0.7) + estimated30DaySalesInflow;
    const totalProjectedCashOutflows = next30DaysPayableChecks + supplierDebtsPayable;
    const netProjectedCashBalance30Days = currentCashAndBankToman + totalProjectedCashInflows - totalProjectedCashOutflows;

    // Liquidity Health Assessment
    const quickRatio = totalProjectedCashOutflows > 0 
      ? Number(((currentCashAndBankToman + next30DaysReceivableChecks) / totalProjectedCashOutflows).toFixed(2)) 
      : 2.5;

    let healthStatus: 'optimal' | 'warning' | 'critical' = 'optimal';
    let healthLabel = 'تراز نقدینگی امن و باثبات';
    let healthColor = 'text-emerald-400 bg-emerald-950/80 border-emerald-700/60';

    if (quickRatio < 1.0 || netProjectedCashBalance30Days < 0) {
      healthStatus = 'critical';
      healthLabel = 'هشدار کسری نقدینگی سررسیدها';
      healthColor = 'text-rose-400 bg-rose-950/80 border-rose-700/60';
    } else if (quickRatio < 1.3) {
      healthStatus = 'warning';
      healthLabel = 'نیاز به پیگیری وصول مطالبات';
      healthColor = 'text-amber-400 bg-amber-950/80 border-amber-700/60';
    }

    return {
      currentCashAndBankToman,
      currentShowcaseGoldGrams,
      next30DaysReceivableChecks,
      next30DaysPayableChecks,
      customerDebtsReceivable,
      supplierDebtsPayable,
      pendingWorkshopGoldCommitted,
      estimated30DaySalesInflow,
      totalProjectedCashInflows,
      totalProjectedCashOutflows,
      netProjectedCashBalance30Days,
      quickRatio,
      healthStatus,
      healthLabel,
      healthColor,
    };
  }, [summary, checks, debts, workshopOrders, invoices]);

  // Chart data preparation for categories
  const categoryChartData = useMemo(() => {
    return categoryAnalysis.slice(0, 6).map(c => ({
      name: c.title,
      'فروش (گرم)': c.soldWeight,
      'موجودی (گرم)': c.stockWeight,
      'سود خالص (تومان)': fromToman(c.totalCategoryProfit),
    }));
  }, [categoryAnalysis, fromToman]);

  const pieCategoryData = useMemo(() => {
    return categoryAnalysis.slice(0, 5).map((c, i) => ({
      name: c.title,
      value: c.soldWeight > 0 ? c.soldWeight : c.stockWeight,
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    }));
  }, [categoryAnalysis]);

  return (
    <div className="space-y-6">
      {/* Sub-Navigation */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl text-xs">
        <button
          onClick={() => setSelectedSubTab('real_profit')}
          className={`px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            selectedSubTab === 'real_profit'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Scale size={14} />
          <span>سود واقعی وزنی طلا در برابر تورم</span>
        </button>

        <button
          onClick={() => setSelectedSubTab('categories')}
          className={`px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            selectedSubTab === 'categories'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Boxes size={14} />
          <span>تحلیل رسته‌ها و گردش انبار</span>
        </button>

        <button
          onClick={() => setSelectedSubTab('cash_gold_forecast')}
          className={`px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            selectedSubTab === 'cash_gold_forecast'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Compass size={14} />
          <span>پیش‌بینی ۳۰ روزه جریان نقد و طلا</span>
        </button>

        <button
          onClick={() => setSelectedSubTab('strategic_insights')}
          className={`px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            selectedSubTab === 'strategic_insights'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Sparkles size={14} />
          <span>بینش‌های هوشمند و تصمیم‌گیری مدیریتی</span>
        </button>
      </div>

      {/* ========================================== */}
      {/* 1. Real Gold Profit vs Nominal Tab Content */}
      {/* ========================================== */}
      {selectedSubTab === 'real_profit' && (
        <div className="space-y-6">
          {/* Top Explanatory Banner */}
          <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/30 p-5 rounded-2xl shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Scale size={18} />
              <h3>فرمول طلایی صنف زرگری: تفکیک سود عملیاتی از تورم اسمی طلا (Replacement Cost)</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
              در بازار طلا، با افزایش قیمت هر گرم طلا، ارقام فروش و مبالغ حسابداری بالا می‌رود؛ اما این افزایش قیمت متعلق به <span className="text-amber-300 font-bold">هزینه جایگزینی مجدد طلا در ویترین</span> است و نباید به عنوان سود نقدی مصرف شود. سود خالص و واقعی شما صرفاً از محل <span className="text-emerald-300 font-bold">۷٪ سود قانونی + اجرت ساخت دریافتی</span> است.
            </p>
          </div>

          {/* 4 Core Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Real Gold Yield Earned */}
            <div className="bg-slate-900 border border-amber-500/40 p-4 rounded-2xl space-y-2 shadow-lg shadow-amber-500/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>سود واقعی افزوده به وزن طلا</span>
                <Award size={16} className="text-amber-400" />
              </div>
              <div className="text-2xl font-black text-amber-300 font-mono">
                {realProfitAnalysis.realGoldWeightEarnedGrams.toFixed(3)} <span className="text-xs font-sans text-amber-400 font-normal">گرم طلا</span>
              </div>
              <p className="text-[11px] text-slate-400">
                معادل خالص طلای ۱۸ عیاری که به سرمایه گالری افزوده شده است
              </p>
            </div>

            {/* Net Operational Cash Profit */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>سود عملیاتی خالص (اجرت + سود)</span>
                <TrendingUp size={16} className="text-emerald-400" />
              </div>
              <div className="text-xl font-bold text-emerald-400 font-mono">
                {formatCurrency(fromToman(realProfitAnalysis.netOperationalProfitToman))} <span className="text-xs font-sans text-slate-400 font-normal">{currencyLabel}</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <span>اجرت ساخت:</span>
                <span className="font-mono text-slate-200">{formatCurrency(fromToman(realProfitAnalysis.totalMakingFeesReceived))}</span>
              </div>
            </div>

            {/* Replacement Cost Required */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>هزینه جایگزینی طلای فروخته‌شده</span>
                <RefreshCw size={16} className="text-blue-400" />
              </div>
              <div className="text-xl font-bold text-blue-300 font-mono">
                {formatCurrency(fromToman(realProfitAnalysis.currentReplacementCostToman))} <span className="text-xs font-sans text-slate-400 font-normal">{currencyLabel}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                برای جایگزینی {realProfitAnalysis.totalGoldWeightSoldGrams.toFixed(2)} گرم طلای فروش‌رفته با نرخ روز
              </p>
            </div>

            {/* Inflation Spread vs Real */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>حباب تورمی در برابر سود واقعی</span>
                <Zap size={16} className="text-purple-400" />
              </div>
              <div className="text-xl font-bold text-purple-300 font-mono">
                {realProfitAnalysis.operationalSharePercent}% <span className="text-xs font-sans text-slate-400 font-normal">سود واقعی</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 mt-1">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full"
                  style={{ width: `${realProfitAnalysis.operationalSharePercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Breakdown Comparison Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <BarChart3 size={16} className="text-amber-400" />
              <span>جدول مقایسه شفاف سود اسمی حسابداری و سود واقعی وزنی</span>
            </h4>

            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/50">
                    <th className="p-3">عنوان شاخص</th>
                    <th className="p-3">مبلغ ریالی / تومانی</th>
                    <th className="p-3">معادل وزنی (گرم ۱۸)</th>
                    <th className="p-3">توضیح مدیریتی و حسابداری</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  <tr>
                    <td className="p-3 font-sans font-bold text-slate-200">کل درآمد ناخالص حاصل از فروش</td>
                    <td className="p-3 text-slate-100 font-bold">{formatCurrency(fromToman(realProfitAnalysis.totalNominalSales))} {currencyLabel}</td>
                    <td className="p-3 text-amber-300 font-bold">{realProfitAnalysis.currentGoldPrice > 0 ? (realProfitAnalysis.totalNominalSales / realProfitAnalysis.currentGoldPrice).toFixed(3) : 0} گرم</td>
                    <td className="p-3 font-sans text-slate-400 text-[11px]">مجموع بهای کل فاکتورهای صادره در دوره</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-sans text-slate-300">بهای طلای خام در زمان فاکتور (سرمایه پایه)</td>
                    <td className="p-3 text-slate-300">{formatCurrency(fromToman(realProfitAnalysis.totalHistoricalRawGold))} {currencyLabel}</td>
                    <td className="p-3 text-slate-400">{realProfitAnalysis.totalGoldWeightSoldGrams.toFixed(3)} گرم</td>
                    <td className="p-3 font-sans text-slate-400 text-[11px]">ارزش طلای پایه تحویل داده شده به مشتری</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-sans text-emerald-400 font-bold">+ درآمد حاصل از اجرت ساخت مصنوعات</td>
                    <td className="p-3 text-emerald-400 font-bold">+{formatCurrency(fromToman(realProfitAnalysis.totalMakingFeesReceived))} {currencyLabel}</td>
                    <td className="p-3 text-emerald-400 font-bold">+{realProfitAnalysis.currentGoldPrice > 0 ? (realProfitAnalysis.totalMakingFeesReceived / realProfitAnalysis.currentGoldPrice).toFixed(3) : 0} گرم</td>
                    <td className="p-3 font-sans text-slate-400 text-[11px]">اجرت دریافتی از خریداران بابت دستمزد ساخت</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-sans text-emerald-400 font-bold">+ سود قانونی مصوب طلافروش (۷٪)</td>
                    <td className="p-3 text-emerald-400 font-bold">+{formatCurrency(fromToman(realProfitAnalysis.totalTradeProfit))} {currencyLabel}</td>
                    <td className="p-3 text-emerald-400 font-bold">+{realProfitAnalysis.currentGoldPrice > 0 ? (realProfitAnalysis.totalTradeProfit / realProfitAnalysis.currentGoldPrice).toFixed(3) : 0} گرم</td>
                    <td className="p-3 font-sans text-slate-400 text-[11px]">سود مجاز مصوب اتحادیه طلا و جواهر</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-sans text-rose-400">- تخفیف‌های اعطا شده به مشتریان</td>
                    <td className="p-3 text-rose-400">-{formatCurrency(fromToman(realProfitAnalysis.totalDiscountsGiven))} {currencyLabel}</td>
                    <td className="p-3 text-rose-400">-{realProfitAnalysis.currentGoldPrice > 0 ? (realProfitAnalysis.totalDiscountsGiven / realProfitAnalysis.currentGoldPrice).toFixed(3) : 0} گرم</td>
                    <td className="p-3 font-sans text-slate-400 text-[11px]">تخفیف‌های کسر شده از فاکتورها</td>
                  </tr>
                  <tr className="bg-amber-500/10 border-t border-amber-500/40">
                    <td className="p-3 font-sans font-black text-amber-300">سود خالص و نهایی واقعی گالری</td>
                    <td className="p-3 text-amber-300 font-black text-sm">{formatCurrency(fromToman(realProfitAnalysis.netOperationalProfitToman))} {currencyLabel}</td>
                    <td className="p-3 text-amber-300 font-black text-sm">{realProfitAnalysis.realGoldWeightEarnedGrams.toFixed(3)} گرم طلا</td>
                    <td className="p-3 font-sans text-amber-200 text-[11px] font-bold">ارزش خالص واقعی ایجاد شده بدون اثر تورمی قیمت پایه طلا</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 2. Category Performance & Turnover Tab     */}
      {/* ========================================== */}
      {selectedSubTab === 'categories' && (
        <div className="space-y-6">
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bar Chart: Volume & Turnover */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <BarChart3 size={16} className="text-amber-400" />
                <span>مقایسه وزن فروش و موجودی رسته‌های طلا (گرم)</span>
              </h4>
              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                    />
                    <Legend />
                    <Bar dataKey="فروش (گرم)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="موجودی (گرم)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie Chart: Share of Sales */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <PieIcon size={16} className="text-amber-400" />
                <span>سهم رسته‌ها از وزن طلای در گردش</span>
              </h4>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieCategoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[11px]">
                {pieCategoryData.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }}></span>
                    <span className="truncate">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Full Category Intelligence Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <Boxes size={16} className="text-amber-400" />
                <span>جدول ماتریس عملکرد، سرعت گردش و بازدهی سرمایه به تفکیک رسته</span>
              </h4>
              <span className="text-[11px] text-slate-400 font-mono">تعداد رسته‌های فعال: {categoryAnalysis.length}</span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/50">
                    <th className="p-3">رسته محصول</th>
                    <th className="p-3">موجودی ویترین</th>
                    <th className="p-3">فروش در دوره</th>
                    <th className="p-3">نرخ گردش انبار</th>
                    <th className="p-3">میانگین سود هر گرم</th>
                    <th className="p-3">سود کل رسته</th>
                    <th className="p-3">موقعیت استراتژیک (BCG)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {categoryAnalysis.map((cat) => (
                    <tr key={cat.categoryKey} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-3 font-sans font-bold text-slate-200 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        <span>{cat.title}</span>
                      </td>
                      <td className="p-3 text-slate-300">
                        {cat.stockWeight.toFixed(2)} گرم <span className="text-[10px] text-slate-500 font-sans">({cat.stockCount} قطعه)</span>
                      </td>
                      <td className="p-3 text-amber-300 font-bold">
                        {cat.soldWeight.toFixed(2)} گرم <span className="text-[10px] text-slate-500 font-sans">({cat.soldCount} عدد)</span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${cat.turnoverRate >= 30 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                              style={{ width: `${Math.min(100, cat.turnoverRate)}%` }}
                            ></div>
                          </div>
                          <span className="text-slate-300 font-bold">{cat.turnoverRate}%</span>
                        </div>
                      </td>
                      <td className="p-3 text-emerald-400 font-bold">
                        {formatCurrency(fromToman(cat.profitPerGram))} <span className="text-[10px] font-sans text-slate-400">{currencyLabel}</span>
                      </td>
                      <td className="p-3 text-amber-400 font-bold">
                        {formatCurrency(fromToman(cat.totalCategoryProfit))} <span className="text-[10px] font-sans text-slate-400">{currencyLabel}</span>
                      </td>
                      <td className="p-3 font-sans">
                        <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${cat.matrixColor}`}>
                          {cat.matrixLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 3. Cash & Gold 30-Day Forecast Tab         */}
      {/* ========================================== */}
      {selectedSubTab === 'cash_gold_forecast' && (
        <div className="space-y-6">
          {/* Health Status Banner */}
          <div className={`p-5 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${forecastAnalysis.healthColor}`}>
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-700">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h3 className="font-bold text-sm">شاخص سلامت نقدینگی و پوشش سررسیدها (Quick Ratio)</h3>
                <p className="text-xs opacity-90 mt-0.5">
                  نسبت نقدینگی آنی به تعهدات ۳۰ روزه: <span className="font-mono font-black text-sm">{forecastAnalysis.quickRatio}</span> ({forecastAnalysis.healthLabel})
                </p>
              </div>
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] opacity-80">مانده نقدینگی پایان دوره:</div>
              <div className="text-lg font-black">{formatCurrency(fromToman(forecastAnalysis.netProjectedCashBalance30Days))} {currencyLabel}</div>
            </div>
          </div>

          {/* Forecast Grid: Inflow vs Outflow */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Projected Inflows */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <ArrowUpRight size={16} />
                  <h4>ورودی‌های نقدینگی پیش‌بینی‌شده (۳۰ روز آینده)</h4>
                </div>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {formatCurrency(fromToman(forecastAnalysis.totalProjectedCashInflows))} {currencyLabel}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-300">چک‌های دریافتی سررسید ۳۰ روزه:</span>
                  <span className="font-mono font-bold text-emerald-400">
                    +{formatCurrency(fromToman(forecastAnalysis.next30DaysReceivableChecks))} {currencyLabel}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-300">وصول مطالبات و نسیه مشتریان (تخمینی ۷۰٪):</span>
                  <span className="font-mono font-bold text-emerald-400">
                    +{formatCurrency(fromToman(Math.round(forecastAnalysis.customerDebtsReceivable * 0.7)))} {currencyLabel}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-300">پیش‌بینی جریان فروش نقدی گالری:</span>
                  <span className="font-mono font-bold text-emerald-400">
                    +{formatCurrency(fromToman(forecastAnalysis.estimated30DaySalesInflow))} {currencyLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Projected Outflows */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
                  <ArrowDownRight size={16} />
                  <h4>تعهدات و خروجی‌های قطعی نقدینگی (۳۰ روز آینده)</h4>
                </div>
                <span className="font-mono font-bold text-rose-400 text-sm">
                  {formatCurrency(fromToman(forecastAnalysis.totalProjectedCashOutflows))} {currencyLabel}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-300">چک‌های پرداختی سررسید ۳۰ روزه:</span>
                  <span className="font-mono font-bold text-rose-400">
                    -{formatCurrency(fromToman(forecastAnalysis.next30DaysPayableChecks))} {currencyLabel}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-300">بدهی‌های ریالی به بنکداران و تأمین‌کننده:</span>
                  <span className="font-mono font-bold text-rose-400">
                    -{formatCurrency(fromToman(forecastAnalysis.supplierDebtsPayable))} {currencyLabel}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-300">طلای در گردش متعهد در کارگاه‌ها:</span>
                  <span className="font-mono font-bold text-amber-400">
                    {forecastAnalysis.pendingWorkshopGoldCommitted.toFixed(3)} گرم طلا
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 4. Strategic Management Insights Tab       */}
      {/* ========================================== */}
      {selectedSubTab === 'strategic_insights' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Insight 1: Real Wealth Generation */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-xs">
                <Award size={18} />
                <h4>وضعیت حفظ قدرت خرید و رشد واقعی طلای گالری</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                گالری شما در این دوره موفق شده است معادل <span className="text-amber-300 font-bold font-mono">{realProfitAnalysis.realGoldWeightEarnedGrams.toFixed(2)} گرم طلای ۱۸ عیار</span> به ثروت خالص افزوده و هم‌زمان قدرت خرید پایه را حفظ کند.
              </p>
            </div>

            {/* Insight 2: Category Optimization */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-blue-400 font-bold text-xs">
                <Zap size={18} />
                <h4>توصیه بهینه‌سازی ویترین و گردش سرمایه</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                رسته‌های با گردش انبار بالای ۳۰٪ (مانند النگو و دستبند) بالاترین سرعت بازگشت سرمایه را به همراه داشته‌اند. پیشنهاد می‌شود سرمایه کالاهای کم‌گردش به کارهای پرتقاضا با اجرت متوسط هدایت گردد.
              </p>
            </div>

            {/* Insight 3: Debt Risk */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-purple-400 font-bold text-xs">
                <Clock size={18} />
                <h4>پایش نسیه و مانده‌حساب مشتریان</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                توصیه می‌شود مطالبات نسیه مشتریان حداکثر ظرف ۱۵ روز تسویه یا به نرخ روز طلا تعدیل گردند تا از افت قدرت خرید ناشی از نوسان نرخ طلا جلوگیری شود.
              </p>
            </div>

            {/* Insight 4: Cashflow Security */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-xs">
                <ShieldCheck size={18} />
                <h4>پایش صندوق و خزانه‌داری طلا</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                پوشش نقدینگی برای سررسیدهای ۳۰ روز آینده در وضعیت {forecastAnalysis.healthLabel} قرار دارد و ریسک کمبود نقدینگی در سطوح کنترل‌شده است.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
