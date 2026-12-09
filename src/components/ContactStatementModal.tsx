import React, { useState } from 'react';
import { FileText, Printer, X, Phone, User, Wallet, Scale, MapPin, Sparkles } from 'lucide-react';
import { Contact, SaleInvoice, PurchaseInvoice, StoreSettings } from '../types';
import { printElementById } from '../utils/printHelper';
import { useCurrency } from '../utils/currencyHelper';
import { numberToPersianWords } from '../utils/numberToPersianWords';

interface ContactStatementModalProps {
  isOpen: boolean;
  contact: Contact | null;
  invoices: SaleInvoice[];
  purchases: PurchaseInvoice[];
  settings: StoreSettings;
  onClose: () => void;
}

export const ContactStatementModal: React.FC<ContactStatementModalProps> = ({
  isOpen,
  contact,
  invoices,
  purchases,
  settings,
  onClose,
}) => {
  const [printLayout, setPrintLayout] = useState<'A4' | 'A5'>('A4');
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  if (!isOpen || !contact) return null;

  // Filter transactions related to this contact
  const customerInvoices = invoices.filter(inv => inv.contactName === contact.name || inv.contactId === contact.id);
  const customerPurchases = purchases.filter(p => p.supplierName === contact.name || p.supplierId === contact.id);

  // Combine and sort by date/time
  const transactions = [
    ...customerInvoices.map(inv => {
      const tradeInWeight = inv.tradeIns?.reduce((s, t) => s + (t.weight || 0), 0) || 0;
      return {
        id: inv.id,
        date: inv.issueDate || '',
        type: 'فروش طلا به مشتری' as const,
        docNumber: inv.invoiceNumber,
        goldOut: inv.items.reduce((s, i) => s + (i.weight || 0), 0),
        goldIn: tradeInWeight,
        amountDebit: inv.finalPayable || 0,
        amountCredit: inv.payments?.reduce((s, p) => s + (p.amount || 0), 0) || 0,
        notes: inv.notes || `فاکتور فروش #${inv.invoiceNumber}`,
      };
    }),
    ...customerPurchases.map(pur => ({
      id: pur.id,
      date: pur.issueDate || '',
      type: 'خرید طلا از مشتری' as const,
      docNumber: pur.invoiceNumber,
      goldOut: 0,
      goldIn: pur.items.reduce((s, i) => s + (i.weight || 0), 0),
      amountDebit: 0,
      amountCredit: pur.totalAmount || 0,
      notes: pur.notes || `فاکتور خرید #${pur.invoiceNumber}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalGoldOut = transactions.reduce((s, t) => s + t.goldOut, 0);
  const totalGoldIn = transactions.reduce((s, t) => s + t.goldIn, 0);
  const totalDebit = transactions.reduce((s, t) => s + t.amountDebit, 0);
  const totalCredit = transactions.reduce((s, t) => s + t.amountCredit, 0);

  const handlePrint = () => {
    printElementById('printable-contact-statement-content', {
      pageTitle: `صورت‌حساب معین طلا و ریال - ${contact.name}`,
      pageSize: printLayout,
    });
  };

  const storePhone = settings.phone || settings.storePhone || '۰۲۱-۵۵۶۲۳۴۹۰';
  const storeAddress = settings.address || settings.storeAddress || 'تهران، بازار بزرگ، بازار زرگرها، پلاک ۱۱۰';
  const rialBalance = contact.rialBalance || 0;
  const absBalanceInWords = numberToPersianWords(Math.abs(rialBalance));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 print-modal-overlay select-none">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 print-modal-card">
        
        {/* Header (Hidden in Print) */}
        <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between no-print shrink-0">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <FileText size={18} />
            <span>صورت‌حساب و گردش حساب معین: {contact.name}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Format Selector */}
            <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl p-0.5 text-xs text-slate-300">
              <button
                type="button"
                onClick={() => setPrintLayout('A4')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${printLayout === 'A4' ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'hover:text-white'}`}
              >
                برگه A4
              </button>
              <button
                type="button"
                onClick={() => setPrintLayout('A5')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${printLayout === 'A5' ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'hover:text-white'}`}
              >
                برگه A5
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <Printer size={15} />
              <span>چاپ صورت‌حساب (Ctrl+P)</span>
            </button>
            
            <button 
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Statement Printable Sheet */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/40">
          <div 
            id="printable-contact-statement-content"
            className="p-6 sm:p-8 space-y-4 text-slate-900 bg-white font-sans rounded-2xl shadow-xl border border-slate-300 select-text max-w-4xl mx-auto" 
            dir="rtl"
          >
            {/* Printable Header */}
            <div className="border-b-2 border-slate-900 pb-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-slate-950 font-black text-2xl border-2 border-slate-900 shadow-sm shrink-0">
                    ح
                  </div>
                  <div>
                    <h1 className="text-xl font-black text-slate-950 tracking-tight flex items-center gap-2">
                      <span>{settings.storeName || 'طلا و جواهر حاجی‌زاده'}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded font-bold">
                        پروانه کسب: ۷۸۴۴۵۱
                      </span>
                    </h1>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      صورت‌حساب رسمی گردش حساب معین طلا و ریال
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1">
                      <span className="flex items-center gap-1 font-mono"><Phone size={10} /> {storePhone}</span>
                      <span className="flex items-center gap-1"><MapPin size={10} /> {storeAddress}</span>
                    </div>
                  </div>
                </div>

                <div className="text-left font-mono text-xs space-y-1 bg-amber-50/80 p-2.5 rounded-xl border-2 border-slate-900 shrink-0">
                  <div className="text-right"><span className="text-slate-600 font-sans">تاریخ گزارش: </span><span>{new Date().toLocaleDateString('fa-IR')}</span></div>
                  <div className="text-right"><span className="text-slate-600 font-sans">کد حساب: </span><span className="font-black text-amber-950">{contact.code}</span></div>
                  <div className="text-right"><span className="text-slate-600 font-sans">گروه طرف‌حساب: </span><span className="font-bold text-slate-950">{contact.type === 'customer' ? 'مشتری' : contact.type === 'partner' ? 'همکار زرگر' : contact.type === 'workshop' ? 'کارگاه ساخت' : 'تأمین‌کننده'}</span></div>
                </div>
              </div>
            </div>

            {/* Contact Details Grid */}
            <div className="bg-slate-100/90 border border-slate-300 p-3 rounded-xl">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">طرف‌حساب:</span>
                  <span className="font-bold text-slate-950 text-sm">{contact.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">شماره تماس:</span>
                  <span className="font-mono text-slate-900 font-bold">{contact.phone || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">مانده نهایی ریالی:</span>
                  <span className={`font-mono font-bold ${rialBalance < 0 ? 'text-rose-800' : 'text-emerald-800'}`}>
                    {formatCurrency(Math.abs(rialBalance))} {currencyLabel} {rialBalance < 0 ? '(بدهکار به مغازه)' : rialBalance > 0 ? '(طلبکار از مغازه)' : '(تسویه)'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">مانده طلای ۷۵۰:</span>
                  <span className="font-mono font-black text-amber-950 text-sm">
                    {(contact.goldBalance750 || 0).toFixed(3)} گرم
                  </span>
                </div>
              </div>
            </div>

            {/* Transactions Table */}
            <div>
              <div className="text-[11px] font-black text-slate-900 mb-1 flex items-center gap-1.5">
                <Sparkles size={12} className="text-amber-600" />
                <span>ریز اسناد، فاکتورها و تراکنش‌های معین ({transactions.length} رکورد):</span>
              </div>

              <table className="w-full text-xs text-right border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-200/90 text-slate-900 font-black border-b border-slate-400">
                    <th className="p-1.5 border border-slate-400 text-center w-7">#</th>
                    <th className="p-1.5 border border-slate-400 w-20">تاریخ</th>
                    <th className="p-1.5 border border-slate-400 w-28">نوع سند</th>
                    <th className="p-1.5 border border-slate-400 text-center w-20">شماره</th>
                    <th className="p-1.5 border border-slate-400 text-center w-24">طلای تحویلی</th>
                    <th className="p-1.5 border border-slate-400 text-center w-24">طلای دریافتی</th>
                    <th className="p-1.5 border border-slate-400 text-left w-28">بدهکار ({currencyLabel})</th>
                    <th className="p-1.5 border border-slate-400 text-left w-28">بستانکار ({currencyLabel})</th>
                    <th className="p-1.5 border border-slate-400">شرح / توضیحات</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, idx) => (
                    <tr key={tx.id} className={`border-b border-slate-300 ${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}`}>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold text-slate-600">{idx + 1}</td>
                      <td className="p-1.5 border border-slate-300 font-mono text-slate-900">{tx.date}</td>
                      <td className="p-1.5 border border-slate-300 font-bold text-slate-950">
                        {tx.type}
                      </td>
                      <td className="p-1.5 border border-slate-300 font-mono text-slate-900 text-center font-bold">#{tx.docNumber}</td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono text-amber-950 font-bold">
                        {tx.goldOut > 0 ? `${tx.goldOut.toFixed(3)} g` : '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono text-emerald-800 font-bold">
                        {tx.goldIn > 0 ? `${tx.goldIn.toFixed(3)} g` : '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-left font-mono font-bold text-rose-800">
                        {tx.amountDebit > 0 ? formatCurrency(tx.amountDebit) : '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-left font-mono font-bold text-emerald-800">
                        {tx.amountCredit > 0 ? formatCurrency(tx.amountCredit) : '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-slate-700">
                        {tx.notes}
                      </td>
                    </tr>
                  ))}

                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-slate-500 font-sans">
                        تراکنشی برای این طرف‌حساب ثبت نشده است.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="bg-amber-50/90 font-bold border-t-2 border-slate-900 text-xs">
                  <tr>
                    <td colSpan={4} className="p-2 border border-slate-400 text-slate-950 font-black">جمع کل گردش دوره:</td>
                    <td className="p-2 border border-slate-400 text-center font-mono font-black text-amber-950">{totalGoldOut > 0 ? `${totalGoldOut.toFixed(3)} g` : '۰'}</td>
                    <td className="p-2 border border-slate-400 text-center font-mono font-black text-emerald-800">{totalGoldIn > 0 ? `${totalGoldIn.toFixed(3)} g` : '۰'}</td>
                    <td className="p-2 border border-slate-400 text-left font-mono font-black text-rose-800">{formatCurrency(totalDebit)}</td>
                    <td className="p-2 border border-slate-400 text-left font-mono font-black text-emerald-800">{formatCurrency(totalCredit)}</td>
                    <td className="p-2 border border-slate-400"></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Persian Words */}
            {absBalanceInWords && rialBalance !== 0 && (
              <div className="bg-amber-50/90 border border-amber-300 p-2.5 rounded-xl text-xs text-amber-950 font-bold avoid-break flex items-center justify-between">
                <div>
                  <span className="text-slate-600 font-medium">مانده خالص به حروف: </span>
                  <span className="text-amber-950 font-black">{absBalanceInWords} {currencyLabel}</span>
                  <span className="text-slate-700 mr-1.5">({rialBalance < 0 ? 'بدهکار به طلافروشی' : 'بستانکار از طلافروشی'})</span>
                </div>
                <div className="text-[10px] text-amber-900/80 font-mono">
                  (سند تاییدیه مانده‌حساب معین)
                </div>
              </div>
            )}

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-4 text-center text-xs pt-3 border-t-2 border-slate-900 avoid-break">
              <div className="border border-slate-300 p-3 rounded-xl bg-slate-50/50 flex flex-col justify-between h-24">
                <div className="font-bold text-slate-700">مهر و امضای طلافروشی حاجی‌زاده</div>
                <div className="text-[10px] text-slate-500">امور مالی و حسابداری</div>
              </div>
              <div className="border border-slate-300 p-3 rounded-xl bg-slate-50/50 flex flex-col justify-between h-24">
                <div className="font-bold text-slate-700">امضا و تایید مانده‌حساب طرف‌حساب</div>
                <div className="text-[10px] text-slate-500">{contact.name}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

