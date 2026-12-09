import React from 'react';
import { 
  X, Printer, Scale, Calendar, User, Phone, 
  MapPin, CheckCircle, Shield, FileText 
} from 'lucide-react';
import { Contact, ColleagueLedgerTransaction, StoreSettings } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';
import { getTodayJalali } from '../../utils/jalaliDate';

interface ColleagueStatementPrintModalProps {
  contact: Contact;
  transactions: ColleagueLedgerTransaction[];
  settings?: StoreSettings;
  goldRate18k: number;
  onClose: () => void;
}

export const ColleagueStatementPrintModal: React.FC<ColleagueStatementPrintModalProps> = ({
  contact,
  transactions,
  settings,
  goldRate18k,
  onClose,
}) => {
  const { currencyLabel, formatCurrency } = useCurrency();
  const printDate = getTodayJalali().str;

  // Summary figures
  const totalGoldDebtor = transactions.reduce((sum, t) => sum + (t.goldDebtor750 || 0), 0);
  const totalGoldCreditor = transactions.reduce((sum, t) => sum + (t.goldCreditor750 || 0), 0);
  const totalRialDebtor = transactions.reduce((sum, t) => sum + (t.rialDebtor || 0), 0);
  const totalRialCreditor = transactions.reduce((sum, t) => sum + (t.rialCreditor || 0), 0);

  const finalGoldBalance = contact.goldBalance750 || 0;
  const finalRialBalance = contact.rialBalance || 0;

  // Live value of gold liability
  const goldLiveValueToman = finalGoldBalance * goldRate18k;
  const totalCombinedCommitment = goldLiveValueToman + finalRialBalance;

  const handlePrint = () => {
    window.print();
  };

  const getActionTitle = (type: string) => {
    switch (type) {
      case 'bag_delivery': return 'ورود بار ساخته از کیف';
      case 'melted_gold_transfer': return 'تحویل طلای آبشده (پاس طلا)';
      case 'scrap_gold_transfer': return 'تحویل طلای متفرقه با کسر ذوب';
      case 'bullion_transfer': return 'تحویل شمش/مسکوکات';
      case 'gold_fixing': return 'مظنه کردن و بستن طلا';
      case 'wage_settlement': return 'تسویه نقدی اجرت';
      case 'check_settlement': return 'پرداخت چک صیادی اجرت';
      case 'initial_balance': return 'مانده اول دوره';
      default: return 'سند حساب دفتری';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        
        {/* Modal Toolbar (hidden in print) */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Printer size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">پیش‌نمایش چاپ صورت‌حساب رسمی دوگانه</h2>
              <p className="text-xs text-slate-400">
                فرم استاندارد حساب دفتری همکاران و کیفی‌ها (ستون طلا ۷۵۰ و ستون ریالی)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-2xl font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Printer size={16} />
              <span>چاپ فیش / صورت‌حساب (Ctrl + P)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2.5 rounded-2xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-950 flex justify-center">
          <div 
            id="colleague-statement-printable"
            className="w-full bg-white text-slate-900 p-8 rounded-xl shadow-lg border border-slate-200 text-xs font-sans leading-relaxed print:p-0 print:border-none print:shadow-none print:w-full"
            dir="rtl"
          >
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-4 mb-5">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-xl font-black text-slate-950 tracking-tight">
                    {settings?.storeName || 'گالری و طلافروشی حاجی‌زاده'}
                  </h1>
                  <p className="text-[11px] text-slate-600 mt-1 font-medium">
                    صورت‌حساب معین دفتری دوگانه (همکاران، بنکداران و کیفی‌ها)
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {settings?.storeAddress || 'تهران، بازار بزرگ، سرای زرگران، پلاک ۲۴'}
                  </p>
                </div>

                <div className="text-left font-mono">
                  <div className="text-[11px] font-bold text-slate-900">
                    تاریخ چاپ: <span className="font-semibold">{printDate}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    مظنه روز طلا (۱۸ عیار): <span className="font-bold text-slate-900">{formatCurrency(goldRate18k)} تومان</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    نسخه نرم‌افزاری معتبر بازار زرگری
                  </div>
                </div>
              </div>
            </div>

            {/* Colleague Information Bar */}
            <div className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 mb-5 grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px]">
              <div>
                <span className="text-slate-500 block text-[10px]">طرف‌حساب (همکار / کیفی):</span>
                <span className="font-bold text-slate-900">{contact.name}</span>
                {contact.companyName && (
                  <span className="text-slate-500 text-[10px] block font-normal">({contact.companyName})</span>
                )}
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">کد پرونده و سمت:</span>
                <span className="font-bold font-mono text-slate-800">{contact.code}</span>
                <span className="text-slate-600 text-[10px] mr-1">
                  ({contact.roleTitle || (contact.type === 'wholesaler' ? 'کیفی طلا' : 'بنکدار / همکار')})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">شماره همراه و شهر:</span>
                <span className="font-mono font-semibold text-slate-800">{contact.phone}</span>
                {contact.city && <span className="text-slate-600 text-[10px] mr-1">({contact.city})</span>}
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">سقف اعتبار معین:</span>
                <span className="font-mono text-slate-800 font-medium">
                  {contact.creditLimitGold750 ? `${contact.creditLimitGold750} گرم طلا` : 'نامحدود'}
                </span>
              </div>
            </div>

            {/* Dual Ledger Transactions Table */}
            <div className="overflow-x-auto border border-slate-300 rounded-xl mb-5">
              <table className="w-full text-right border-collapse text-[10px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-300">
                    <th rowSpan={2} className="p-2 border-l border-slate-300 w-10 text-center font-bold">ردیف</th>
                    <th rowSpan={2} className="p-2 border-l border-slate-300 w-20 text-center font-bold">تاریخ / سند</th>
                    <th rowSpan={2} className="p-2 border-l border-slate-300 font-bold min-w-[180px]">شرح معامله و مشخصات فنی (انگ / عیار / اجرت)</th>
                    
                    {/* Gold Column Header */}
                    <th colSpan={3} className="p-1.5 border-l border-slate-300 text-center font-black bg-amber-50 text-amber-950 border-b border-amber-200">
                      گردش وزنی طلا (عیار ۷۵۰) - گرم
                    </th>

                    {/* Rial Column Header */}
                    <th colSpan={3} className="p-1.5 text-center font-black bg-blue-50 text-blue-950 border-b border-blue-200">
                      گردش ریالی (اجرت و نقدینگی) - تومان
                    </th>
                  </tr>
                  <tr className="bg-slate-50 text-[9px] text-slate-600 border-b border-slate-300">
                    <th className="p-1.5 border-l border-slate-200 text-center w-20 text-emerald-800 bg-amber-50/50">
                      پاس / خروج (بدهکار)
                    </th>
                    <th className="p-1.5 border-l border-slate-200 text-center w-20 text-rose-800 bg-amber-50/50">
                      دریافت (بستانکار)
                    </th>
                    <th className="p-1.5 border-l border-slate-300 text-center w-24 font-bold bg-amber-100/50">
                      مانده طلا (۷۵۰)
                    </th>

                    <th className="p-1.5 border-l border-slate-200 text-center w-24 text-emerald-800 bg-blue-50/50">
                      واریز ما (بدهکار)
                    </th>
                    <th className="p-1.5 border-l border-slate-200 text-center w-24 text-rose-800 bg-blue-50/50">
                      اجرت (بستانکار)
                    </th>
                    <th className="p-1.5 text-center w-28 font-bold bg-blue-100/50">
                      مانده ریالی
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-slate-400 font-medium">
                        هیچ تراکنشی در دفتر دوگانه این همکار ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx, idx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-2 border-l border-slate-200 text-center font-mono text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="p-2 border-l border-slate-200 text-center font-mono">
                          <div className="font-semibold text-slate-800">{tx.date}</div>
                          <div className="text-[9px] text-slate-400">{tx.docNumber}</div>
                        </td>
                        <td className="p-2 border-l border-slate-200">
                          <div className="font-semibold text-slate-900">{tx.description}</div>
                          <div className="text-[9px] text-slate-500 flex flex-wrap gap-2 mt-0.5 font-mono">
                            {tx.assayCode && (
                              <span>شماره انگ: <strong className="text-slate-800">{tx.assayCode}</strong></span>
                            )}
                            {tx.laboratoryName && (
                              <span>ری‌گیری: <strong>{tx.laboratoryName}</strong></span>
                            )}
                            {tx.wageRate ? (
                              <span>اجرت: <strong>{formatCurrency(tx.wageRate)} ت/گرم</strong></span>
                            ) : null}
                            {tx.trackingNumber && (
                              <span>پیگیری: <strong>{tx.trackingNumber}</strong></span>
                            )}
                          </div>
                        </td>

                        {/* Gold Out (Debtor) */}
                        <td className="p-2 border-l border-slate-200 text-center font-mono text-emerald-700 bg-amber-50/20">
                          {tx.goldDebtor750 > 0 ? tx.goldDebtor750.toFixed(3) : '-'}
                        </td>

                        {/* Gold In (Creditor) */}
                        <td className="p-2 border-l border-slate-200 text-center font-mono text-rose-700 bg-amber-50/20">
                          {tx.goldCreditor750 > 0 ? tx.goldCreditor750.toFixed(3) : '-'}
                        </td>

                        {/* Gold Balance After */}
                        <td className="p-2 border-l border-slate-300 text-center font-mono font-bold bg-amber-100/30">
                          <span className={tx.goldBalanceAfter750 > 0 ? 'text-amber-900' : tx.goldBalanceAfter750 < 0 ? 'text-blue-900' : 'text-slate-500'}>
                            {Math.abs(tx.goldBalanceAfter750).toFixed(3)}
                          </span>
                          <span className="text-[8px] text-slate-500 block font-sans">
                            {tx.goldBalanceAfter750 > 0 ? '(طلبکار)' : tx.goldBalanceAfter750 < 0 ? '(بدهکار)' : 'تسویه'}
                          </span>
                        </td>

                        {/* Rial Out (Debtor) */}
                        <td className="p-2 border-l border-slate-200 text-center font-mono text-emerald-700 bg-blue-50/20">
                          {tx.rialDebtor > 0 ? formatCurrency(tx.rialDebtor) : '-'}
                        </td>

                        {/* Rial In (Creditor) */}
                        <td className="p-2 border-l border-slate-200 text-center font-mono text-rose-700 bg-blue-50/20">
                          {tx.rialCreditor > 0 ? formatCurrency(tx.rialCreditor) : '-'}
                        </td>

                        {/* Rial Balance After */}
                        <td className="p-2 text-center font-mono font-bold bg-blue-100/30">
                          <span className={tx.rialBalanceAfter > 0 ? 'text-blue-950' : tx.rialBalanceAfter < 0 ? 'text-emerald-900' : 'text-slate-500'}>
                            {formatCurrency(Math.abs(tx.rialBalanceAfter))}
                          </span>
                          <span className="text-[8px] text-slate-500 block font-sans">
                            {tx.rialBalanceAfter > 0 ? '(طلبکار)' : tx.rialBalanceAfter < 0 ? '(بدهکار)' : 'تسویه'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>

                {/* Table Footer Totals */}
                <tfoot>
                  <tr className="bg-slate-100 font-bold border-t-2 border-slate-300 text-[10px]">
                    <td colSpan={3} className="p-2 text-left pl-3 border-l border-slate-300 text-slate-800">
                      مجموع گردش دفتر:
                    </td>
                    <td className="p-2 text-center border-l border-slate-200 font-mono text-emerald-800">
                      {totalGoldDebtor.toFixed(3)}
                    </td>
                    <td className="p-2 text-center border-l border-slate-200 font-mono text-rose-800">
                      {totalGoldCreditor.toFixed(3)}
                    </td>
                    <td className="p-2 text-center border-l border-slate-300 font-mono font-black text-amber-950 bg-amber-100">
                      {Math.abs(finalGoldBalance).toFixed(3)} گرم
                    </td>
                    <td className="p-2 text-center border-l border-slate-200 font-mono text-emerald-800">
                      {formatCurrency(totalRialDebtor)}
                    </td>
                    <td className="p-2 text-center border-l border-slate-200 font-mono text-rose-800">
                      {formatCurrency(totalRialCreditor)}
                    </td>
                    <td className="p-2 text-center font-mono font-black text-blue-950 bg-blue-100">
                      {formatCurrency(Math.abs(finalRialBalance))} تومان
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Final Balance Summary Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* Gold Balance Status */}
              <div className="border border-amber-300 bg-amber-50/60 rounded-xl p-3.5">
                <div className="flex items-center justify-between font-bold text-amber-950 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Scale size={15} />
                    <span>تراز قطعی طلا (عیار ۷۵۰):</span>
                  </span>
                  <span className="text-base font-mono">
                    {Math.abs(finalGoldBalance).toFixed(3)} گرم
                  </span>
                </div>
                <p className="text-[10px] text-amber-900 leading-normal">
                  وضعیت طلایی: {finalGoldBalance > 0 ? (
                    <strong>همکار محترم بابت مصنوعات تحویلی، مبلغ فوق را به وزن طلای ۷۵۰ طلبکار است.</strong>
                  ) : finalGoldBalance < 0 ? (
                    <strong>همکار محترم مقدار فوق طلای ۷۵۰ را به این واحد بدهکار است (پاس نشده).</strong>
                  ) : (
                    <strong>حساب طلایی کاملاً تراز و تسویه شده است.</strong>
                  )}
                </p>
                <div className="text-[10px] text-slate-600 mt-2 pt-2 border-t border-amber-200 flex justify-between font-mono">
                  <span>ارزش روز مانده طلا:</span>
                  <span className="font-bold text-slate-900">{formatCurrency(Math.abs(goldLiveValueToman))} تومان</span>
                </div>
              </div>

              {/* Rial Balance Status */}
              <div className="border border-blue-300 bg-blue-50/60 rounded-xl p-3.5">
                <div className="flex items-center justify-between font-bold text-blue-950 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <FileText size={15} />
                    <span>تراز قطعی ریالی (اجرت ساخت):</span>
                  </span>
                  <span className="text-base font-mono">
                    {formatCurrency(Math.abs(finalRialBalance))} تومان
                  </span>
                </div>
                <p className="text-[10px] text-blue-900 leading-normal">
                  وضعیت ریالی: {finalRialBalance > 0 ? (
                    <strong>همکار محترم مبلغ فوق را بابت اجرت ساخت طلبکار می‌باشد.</strong>
                  ) : finalRialBalance < 0 ? (
                    <strong>همکار محترم مبلغ فوق را به این گالری بدهکار است.</strong>
                  ) : (
                    <strong>حساب ریالی اجرت کاملاً تسویه شده است.</strong>
                  )}
                </p>
                <div className="text-[10px] text-slate-600 mt-2 pt-2 border-t border-blue-200 flex justify-between font-mono">
                  <span>خالص تعهد ریالی + طلای روز:</span>
                  <span className="font-bold text-slate-900">{formatCurrency(Math.abs(totalCombinedCommitment))} تومان</span>
                </div>
              </div>
            </div>

            {/* Terms and Signatures */}
            <div className="pt-4 border-t border-slate-300 text-[10px] text-slate-600">
              <p className="mb-8 leading-relaxed">
                <strong>شرایط صنف زرگری:</strong> این صورت‌حساب قطعی گردش وزنی (عیار ۷۵۰) و ریالی اجرت ساخت را مشخص نموده و با توافق طرفین تایید گردید. تحویل طلای آبشده منوط به تایید انگ ری‌گیری معتبر می‌باشد.
              </p>

              <div className="grid grid-cols-2 gap-12 text-center pt-2">
                <div className="border-t border-dashed border-slate-400 pt-3">
                  <div className="font-bold text-slate-900">مهر و امضای طلافروشی (تحویل‌دهنده / خریدار)</div>
                  <div className="text-[9px] text-slate-400 mt-1">مدیریت: محمدمهدی حاجی‌زاده</div>
                </div>
                <div className="border-t border-dashed border-slate-400 pt-3">
                  <div className="font-bold text-slate-900">امضا و اثر انگشت همکار / کیفی محترم</div>
                  <div className="text-[9px] text-slate-400 mt-1">{contact.name}</div>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
