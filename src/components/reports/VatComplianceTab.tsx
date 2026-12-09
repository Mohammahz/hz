import React, { useState } from 'react';
import { 
  ShieldAlert, CheckCircle2, Download, FileText, 
  HelpCircle, AlertCircle, Info, ExternalLink, Scale,
  Calendar, Search
} from 'lucide-react';
import { FinancialSummary } from '../../utils/financialCalculations';
import { SaleInvoice } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';

interface VatComplianceTabProps {
  summary: FinancialSummary;
  invoices: SaleInvoice[];
  goldRate18k: number;
}

export const VatComplianceTab: React.FC<VatComplianceTabProps> = ({
  summary,
  invoices = [],
  goldRate18k,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');

  const handleExportTaxPortalCSV = () => {
    let csv = 'شماره فاکتور,تاریخ,الگوی سامانه مودیان,نام خریدار,کد ملی/شناسه,وزن طلا(گرم),بهای طلای خام(معاف),اجرت و سود(مشمول),نرخ مالیات,مبلغ مالیات بر ارزش افزوده,مبلغ کل فاکتور\n';
    invoices.forEach((inv) => {
      const goldWeight = inv.items.reduce((s, i) => s + (i.netGoldWeight || i.weight || 0), 0);
      const taxableBase = (inv.totalMakingFee || 0) + (inv.totalProfit || 0);
      csv += `${inv.invoiceNumber},${inv.issueDate},الگوی طلا و جواهر,${inv.contactName || 'مشتری مصرف‌کننده'},${inv.contactPhone || '-'},${goldWeight.toFixed(3)},${inv.totalRawGoldPrice || 0},${taxableBase},10%,${inv.totalTax || 0},${inv.finalPayable || 0}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `tax_portal_declaration_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredInvoices = invoices.filter(inv => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      inv.invoiceNumber?.toLowerCase().includes(term) ||
      inv.contactName?.toLowerCase().includes(term) ||
      inv.issueDate?.includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Law 26 Official Guidance Header */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/30 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>گزارش رسمی مالیات بر ارزش افزوده و کارپوشه سامانه مؤدیان</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  منطبق بر ماده ۲۶ قانون مالیات ۱۴۰۳
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                اصل طلای خام معاف از مالیات بوده و ۱۰ درصد مالیات صرفاً به «اجرت ساخت و سود» تعلق می‌گیرد.
              </p>
            </div>
          </div>

          <button
            onClick={handleExportTaxPortalCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Download size={14} />
            <span>خروجی اکسل سامانه مؤدیان (CSV)</span>
          </button>
        </div>
      </div>

      {/* 3 Core Tax Ledger Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Card 1: Exempt Raw Gold */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span>۱. بهای اصل طلای خام (معاف قانونی)</span>
            <CheckCircle2 size={15} className="text-emerald-400" />
          </div>
          <div className="text-lg font-black text-slate-100 font-mono">
            {formatCurrency(summary.exemptRawGoldBase)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-emerald-400 font-medium">
            نرخ مالیات: ۰٪ (معافیت دائم طبق قانون ارزش افزوده)
          </div>
        </div>

        {/* Card 2: Taxable Base */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between text-amber-400 font-bold">
            <span>۲. پایه مشمول مالیات (اجرت ساخت + سود)</span>
            <Scale size={15} />
          </div>
          <div className="text-lg font-black text-amber-400 font-mono">
            {formatCurrency(summary.taxableFeeAndProfitBase)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            اجرت: {formatCurrency(summary.totalMakingFeeIncome)} {currencySymbol} | سود: {formatCurrency(summary.totalProfitIncome)} {currencySymbol}
          </div>
        </div>

        {/* Card 3: Net VAT Payable */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-emerald-900/40 bg-gradient-to-b from-emerald-950/20 to-transparent space-y-2">
          <div className="flex items-center justify-between text-emerald-300 font-bold">
            <span>۳. خالص مالیات ارزش افزوده قابل پرداخت</span>
            <FileText size={15} />
          </div>
          <div className="text-lg font-black text-emerald-400 font-mono">
            {formatCurrency(summary.netVatPayable)} <span className="text-xs font-normal text-emerald-200/80">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400">
            پس از کسر اعتبار مالیاتی فاکتورهای رسمی خرید ({formatCurrency(summary.inputVatTax)} {currencySymbol})
          </div>
        </div>
      </div>

      {/* 4 Quarterly Declaration Status Boxes */}
      {summary.vatByQuarter && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Calendar size={15} className="text-amber-400" />
            <span>تفکیک دوره‌های مالیاتی فصلی سال (اظهارنامه دوره‌ای ماده ۲۶)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {Object.entries(summary.vatByQuarter).map(([qKey, qVal]) => (
              <div key={qKey} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-200">{qVal.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                    {qVal.invoiceCount} فاکتور
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  مشمول: <span className="font-mono text-slate-200 font-bold">{formatCurrency(qVal.taxable)}</span> {currencySymbol}
                </div>
                <div className="text-sm font-black font-mono text-emerald-400">
                  مالیات: {formatCurrency(qVal.vat)} {currencySymbol}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tax Payer Portal Invoice Table Preview */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm space-y-3 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <FileText size={16} className="text-amber-400" />
            <h4 className="text-xs font-bold text-slate-100">
              صورتحساب‌های الکترونیکی ثبت‌شده در کارپوشه مؤدیان
            </h4>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute right-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="جستجو در فاکتورها..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-8 pl-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:border-amber-500 outline-none w-48"
              />
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              {filteredInvoices.length} مورد
            </span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800/80">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">شماره فاکتور</th>
                <th className="p-3">تاریخ</th>
                <th className="p-3">نام خریدار</th>
                <th className="p-3 text-center">وزن طلا</th>
                <th className="p-3 text-left">طلای خام (معاف)</th>
                <th className="p-3 text-left">اجرت + سود (مشمول)</th>
                <th className="p-3 text-left">مالیات ۱۰٪</th>
                <th className="p-3 text-left">مبلغ نهایی ({currencyLabel})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredInvoices.slice(0, 15).map((inv) => {
                const goldWeight = inv.items.reduce((s, i) => s + (i.netGoldWeight || i.weight || 0), 0);
                const taxable = (inv.totalMakingFee || 0) + (inv.totalProfit || 0);
                return (
                  <tr key={inv.id} className="hover:bg-slate-850 transition-colors">
                    <td className="p-3 font-mono font-bold text-amber-400">{inv.invoiceNumber}</td>
                    <td className="p-3 text-slate-400">{inv.issueDate}</td>
                    <td className="p-3 font-medium text-slate-200">{inv.contactName || 'مشتری آزاد'}</td>
                    <td className="p-3 text-center font-mono">{goldWeight.toFixed(2)} گرم</td>
                    <td className="p-3 text-left font-mono text-slate-400">{formatCurrency(inv.totalRawGoldPrice || 0)}</td>
                    <td className="p-3 text-left font-mono text-amber-300 font-bold">{formatCurrency(taxable)}</td>
                    <td className="p-3 text-left font-mono text-emerald-400 font-bold">{formatCurrency(inv.totalTax || 0)}</td>
                    <td className="p-3 text-left font-mono font-bold text-slate-100">{formatCurrency(inv.finalPayable || 0)} {currencySymbol}</td>
                  </tr>
                );
              })}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    موردی یافت نشد.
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
