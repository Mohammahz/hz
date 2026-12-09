import React, { useState, useMemo } from 'react';
import { 
  BarChart3, TrendingUp, DollarSign, Download, 
  Printer, Calendar, PieChart as PieIcon, ShieldAlert, Sparkles, 
  CreditCard, Wallet, Building2, Layers, Hammer, Sliders,
  HelpCircle, CheckCircle2, ArrowRight, RefreshCw, Scale
} from 'lucide-react';
import { 
  SaleInvoice, Product, Contact, DebtItem, 
  PurchaseInvoice, BankAccount, CashBox, CheckItem, 
  WorkshopOrder, AccountingDocument, PosTerminal, GoldRate, StoreSettings 
} from '../types';
import { calculateComprehensiveFinancials } from '../utils/financialCalculations';
import { AccountantBriefingTab } from '../components/reports/AccountantBriefingTab';
import { IncomeStatementTab } from '../components/reports/IncomeStatementTab';
import { DualBalanceSheetTab } from '../components/reports/DualBalanceSheetTab';
import { VatComplianceTab } from '../components/reports/VatComplianceTab';
import { CreditRiskTab } from '../components/reports/CreditRiskTab';
import { WorkshopAuditTab } from '../components/reports/WorkshopAuditTab';
import { MarketStressSimulatorTab } from '../components/reports/MarketStressSimulatorTab';
import { BusinessIntelligenceTab } from '../components/reports/BusinessIntelligenceTab';
import { GoldWeightFlowReportTab } from '../components/reports/GoldWeightFlowReportTab';
import { OfficialReportPrintModal } from '../components/reports/OfficialReportPrintModal';

export type ReportTabType = 
  | 'accountant_briefing'  // نطق و مشاوره حسابدار ارشد
  | 'gold_weight_flow'     // گردش وزنی کل طلا و کاردکس
  | 'bi_analytics'         // هوش تجاری و سود واقعی وزنی
  | 'sales_profit'         // صورت سود و زیان جامع
  | 'balance_sheet'        // ترازنامه دوبل طلا و ریال
  | 'tax_vat'              // سامانه مودیان و ارزش افزوده ماده ۲۶
  | 'debts_analytics'      // تحلیل ریسک نسیه و سن مطالبات
  | 'workshop_audit'       // حسابداری کارگاه‌ها و کسری طلا
  | 'market_simulator';    // شبیه‌ساز مالی و تست تنش بازار

interface ReportsViewProps {
  invoices: SaleInvoice[];
  products: Product[];
  contacts: Contact[];
  debts?: DebtItem[];
  purchases?: PurchaseInvoice[];
  bankAccounts?: BankAccount[];
  cashboxes?: CashBox[];
  checks?: CheckItem[];
  accountingDocs?: AccountingDocument[];
  workshopOrders?: WorkshopOrder[];
  posTerminals?: PosTerminal[];
  rates?: GoldRate[];
  settings?: StoreSettings;
  goldRate18k: number;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  invoices = [],
  products = [],
  contacts = [],
  debts = [],
  purchases = [],
  bankAccounts = [],
  cashboxes = [],
  checks = [],
  accountingDocs = [],
  workshopOrders = [],
  posTerminals = [],
  rates = [],
  settings,
  goldRate18k,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTabType>('accountant_briefing');
  const [timeRangeDays, setTimeRangeDays] = useState<number>(0); // 0 = all time, 7 = 7 days, 30 = 30 days, 90 = quarter, 365 = year
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);

  // Compute rich financial metrics and accountant advisory
  const summary = useMemo(() => {
    return calculateComprehensiveFinancials(
      invoices,
      products,
      contacts,
      debts,
      purchases,
      bankAccounts,
      cashboxes,
      checks,
      workshopOrders,
      goldRate18k,
      timeRangeDays
    );
  }, [invoices, products, contacts, debts, purchases, bankAccounts, cashboxes, checks, workshopOrders, goldRate18k, timeRangeDays]);

  // Global CSV Export for general sales & accounting
  const handleExportComprehensiveCSV = () => {
    let csv = 'شماره فاکتور,تاریخ,نام مشتری,تلفن,وزن طلا(گرم),بهای طلای خام,اجرت ساخت,سود فروشنده,مالیات ارزش افزوده,تخفیف,مبلغ نهایی پرداخت شده\n';
    invoices.forEach(inv => {
      const weight = inv.items.reduce((s, i) => s + (i.netGoldWeight || i.weight || 0), 0);
      csv += `${inv.invoiceNumber},${inv.issueDate},${inv.contactName || 'مشتری آزاد'},${inv.contactPhone || '-'},${weight.toFixed(3)},${inv.totalRawGoldPrice || 0},${inv.totalMakingFee || 0},${inv.totalProfit || 0},${inv.totalTax || 0},${inv.discount || 0},${inv.finalPayable || 0}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `gold_accounting_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
            <BarChart3 size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              گزارش‌های مالی و حسابرسی
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Time Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setTimeRangeDays(7)}
              className={`px-2.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                timeRangeDays === 7 ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ۷ روز
            </button>
            <button
              onClick={() => setTimeRangeDays(30)}
              className={`px-2.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                timeRangeDays === 30 ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ۳۰ روز
            </button>
            <button
              onClick={() => setTimeRangeDays(90)}
              className={`px-2.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                timeRangeDays === 90 ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              فصل جاری
            </button>
            <button
              onClick={() => setTimeRangeDays(0)}
              className={`px-2.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                timeRangeDays === 0 ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              کل دوره مالی
            </button>
          </div>

          <button
            onClick={handleExportComprehensiveCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <Download size={14} className="text-amber-400" />
            <span>خروجی (CSV)</span>
          </button>
          
          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Printer size={14} />
            <span>چاپ رسمی صورت مالی</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="bg-slate-950 p-1.5 rounded-2xl border border-slate-800 flex flex-wrap items-center gap-1 text-xs">
        <button
          onClick={() => setActiveTab('accountant_briefing')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'accountant_briefing' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Sparkles size={14} className={activeTab === 'accountant_briefing' ? 'text-slate-950' : 'text-amber-400'} />
          <span>نطق و مشاوره حسابدار ارشد</span>
        </button>

        <button
          onClick={() => setActiveTab('gold_weight_flow')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'gold_weight_flow' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Scale size={14} />
          <span>گردش وزنی کل طلا و کاردکس</span>
        </button>

        <button
          onClick={() => setActiveTab('bi_analytics')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'bi_analytics' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Scale size={14} />
          <span>هوش تجاری و سود واقعی وزنی</span>
        </button>

        <button
          onClick={() => setActiveTab('sales_profit')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'sales_profit' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <TrendingUp size={14} />
          <span>صورت سود و زیان (P&L)</span>
        </button>

        <button
          onClick={() => setActiveTab('balance_sheet')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'balance_sheet' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Building2 size={14} />
          <span>ترازنامه دوبل طلا و ریال</span>
        </button>

        <button
          onClick={() => setActiveTab('tax_vat')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'tax_vat' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <ShieldAlert size={14} />
          <span>مالیات و سامانه مؤدیان</span>
        </button>

        <button
          onClick={() => setActiveTab('debts_analytics')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'debts_analytics' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <CreditCard size={14} />
          <span>ریسک نسیه و سن مطالبات</span>
        </button>

        <button
          onClick={() => setActiveTab('workshop_audit')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'workshop_audit' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Hammer size={14} />
          <span>حسابرسی کارگاه‌ها و کسری طلا</span>
        </button>

        <button
          onClick={() => setActiveTab('market_simulator')}
          className={`px-3.5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'market_simulator' 
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Sliders size={14} />
          <span>شبیه‌ساز تنش بازار طلا</span>
        </button>
      </div>

      {/* Dynamic Tab Views */}
      {activeTab === 'accountant_briefing' && (
        <AccountantBriefingTab
          summary={summary}
          goldRate18k={goldRate18k}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />
      )}

      {activeTab === 'gold_weight_flow' && (
        <GoldWeightFlowReportTab
          summary={summary}
          invoices={invoices}
          purchases={purchases}
          workshopOrders={workshopOrders}
          products={products}
          contacts={contacts}
          goldRate18k={goldRate18k}
        />
      )}

      {activeTab === 'bi_analytics' && (
        <BusinessIntelligenceTab
          summary={summary}
          invoices={invoices}
          products={products}
          contacts={contacts}
          debts={debts}
          checks={checks}
          workshopOrders={workshopOrders}
          goldRate18k={goldRate18k}
        />
      )}

      {activeTab === 'sales_profit' && (
        <IncomeStatementTab
          summary={summary}
          invoices={invoices}
          goldRate18k={goldRate18k}
        />
      )}

      {activeTab === 'balance_sheet' && (
        <DualBalanceSheetTab
          summary={summary}
          goldRate18k={goldRate18k}
          onOpenPrintModal={() => setIsPrintModalOpen(true)}
        />
      )}

      {activeTab === 'tax_vat' && (
        <VatComplianceTab
          summary={summary}
          invoices={invoices}
          goldRate18k={goldRate18k}
        />
      )}

      {activeTab === 'debts_analytics' && (
        <CreditRiskTab
          summary={summary}
          debts={debts}
          checks={checks}
          goldRate18k={goldRate18k}
        />
      )}

      {activeTab === 'workshop_audit' && (
        <WorkshopAuditTab
          summary={summary}
          workshopOrders={workshopOrders}
          goldRate18k={goldRate18k}
        />
      )}

      {activeTab === 'market_simulator' && (
        <MarketStressSimulatorTab
          summary={summary}
          goldRate18k={goldRate18k}
        />
      )}

      {/* Official Financial Report Print Modal */}
      <OfficialReportPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        summary={summary}
        settings={settings}
        goldRate18k={goldRate18k}
      />
    </div>
  );
};
