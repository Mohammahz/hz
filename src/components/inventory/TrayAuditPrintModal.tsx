import React from 'react';
import { X, Printer, CheckCircle2, AlertTriangle, Scale, ShieldCheck } from 'lucide-react';
import { TrayAuditSession, TrayDefinition } from '../../types/trayAudit';
import { Product } from '../../types';

interface TrayAuditPrintModalProps {
  session: TrayAuditSession;
  tray?: TrayDefinition;
  productsInTray?: Product[];
  onClose: () => void;
}

export const TrayAuditPrintModal: React.FC<TrayAuditPrintModalProps> = ({
  session,
  tray,
  productsInTray = [],
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const isBalanced = session.status === 'balanced';
  const isShortage = session.status === 'shortage';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col">
        {/* Header - Not printed */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 text-amber-400">
            <Printer size={20} />
            <h3 className="text-sm font-bold text-slate-100">
              چاپ رسمی صورتجلسه سینی‌گردانی و تراز ویترین
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-lg cursor-pointer"
            >
              <Printer size={16} />
              <span>چاپ فرم (Print)</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 bg-white text-slate-900 overflow-y-auto print:p-0 print:m-0" id="printable-tray-audit">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-4 mb-4">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <span>گالری طلای حاجی‌زاده</span>
                  <span className="text-xs font-normal border border-slate-800 px-2 py-0.5 rounded text-slate-700">
                    سیستم مدیریت ویترین و انبار زرگری
                  </span>
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  صورتجلسه رسمی سینی‌گردانی، انبارگردانی سریع و کنترل تراز وزنی ویترین
                </p>
              </div>
              <div className="text-left text-xs space-y-1 font-mono">
                <div>
                  <span className="text-slate-500">شماره صورتجلسه: </span>
                  <strong className="text-slate-900">{session.sessionNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-500">تاریخ: </span>
                  <strong className="text-slate-900">{session.auditDate}</strong>
                </div>
                <div>
                  <span className="text-slate-500">ساعت ثبت: </span>
                  <strong className="text-slate-900">{session.auditTime}</strong>
                </div>
                <div>
                  <span className="text-slate-500">مسئول کنترل: </span>
                  <strong className="text-slate-900 font-sans">{session.operatorName}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Tray Metadata Box */}
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-3.5 mb-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block text-[11px]">عنوان سینی:</span>
              <strong className="text-slate-900 text-sm">{session.trayName}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">کد شناسه سینی:</span>
              <strong className="font-mono text-slate-900">{tray?.code || 'TRAY'}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">موقعیت در ویترین:</span>
              <strong className="text-slate-900">{tray?.locationZone || 'ویترین اصلی'}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">وضعیت نهایی تراز:</span>
              <span className={`inline-block font-bold px-2 py-0.5 rounded text-[11px] ${
                isBalanced 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                  : isShortage 
                    ? 'bg-rose-100 text-rose-800 border border-rose-300' 
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {isBalanced ? '✓ تراز کامل و تأیید' : isShortage ? '⚠ دارای کسری طلا' : '⚠ اضافه وزن'}
              </span>
            </div>
          </div>

          {/* Weight & Count Summary Comparison */}
          <div className="border border-slate-300 rounded-lg overflow-hidden mb-5">
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-800 text-white text-[11px]">
                <tr>
                  <th className="p-2.5">شاخص کنترلی</th>
                  <th className="p-2.5 text-center">وزن ناخالص ترازو (Gross)</th>
                  <th className="p-2.5 text-center">وزن تار مخمل سینی (Tare)</th>
                  <th className="p-2.5 text-center">وزن خالص توزین (Net)</th>
                  <th className="p-2.5 text-center">وزن دفتری سیستم</th>
                  <th className="p-2.5 text-center">اختلاف وزنی (Discrepancy)</th>
                  <th className="p-2.5 text-center">تعداد دفتری / شمارش</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr className="font-mono text-xs">
                  <td className="p-2.5 font-bold font-sans text-slate-800">
                    کنترل تراز وزنی ۱۸ عیار
                  </td>
                  <td className="p-2.5 text-center font-bold">
                    {session.grossScaleWeight.toFixed(3)} گرم
                  </td>
                  <td className="p-2.5 text-center text-slate-600">
                    -{session.trayTareWeight.toFixed(3)} گرم
                  </td>
                  <td className="p-2.5 text-center font-black text-slate-900 bg-amber-50">
                    {session.netScaleWeight.toFixed(3)} گرم
                  </td>
                  <td className="p-2.5 text-center font-bold text-slate-700">
                    {session.bookTotalWeight.toFixed(3)} گرم
                  </td>
                  <td className={`p-2.5 text-center font-black ${
                    Math.abs(session.weightDiscrepancyGrams) <= session.toleranceThresholdGrams
                      ? 'text-emerald-700'
                      : session.weightDiscrepancyGrams < 0
                        ? 'text-rose-700 bg-rose-50'
                        : 'text-amber-700 bg-amber-50'
                  }`}>
                    {session.weightDiscrepancyGrams > 0 ? '+' : ''}
                    {session.weightDiscrepancyGrams.toFixed(3)} گرم
                    <span className="block text-[10px] font-sans font-normal text-slate-500">
                      ({Math.round(session.weightDiscrepancyGrams * 1000)} سوت)
                    </span>
                  </td>
                  <td className="p-2.5 text-center font-bold font-sans">
                    {session.scannedItemCount} از {session.bookItemCount} قطعه
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Item Breakdown (if any items) */}
          {productsInTray.length > 0 && (
            <div className="mb-5">
              <h4 className="text-xs font-bold text-slate-800 mb-2">
                فهرست مصنوعات و اقلام منتسب به این سینی ({productsInTray.length} قلم):
              </h4>
              <table className="w-full text-xs text-right border border-slate-300">
                <thead className="bg-slate-100 text-slate-700 text-[11px] border-b border-slate-300">
                  <tr>
                    <th className="p-2 w-10 text-center">ردیف</th>
                    <th className="p-2">نام مصنوع طلا</th>
                    <th className="p-2 text-center">کد / بارکد</th>
                    <th className="p-2 text-center">عیار</th>
                    <th className="p-2 text-center">وزن طلا (گرم)</th>
                    <th className="p-2 text-center">اجرت</th>
                    <th className="p-2 text-center">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {productsInTray.map((prod, idx) => {
                    const itemResult = session.itemsResults?.find(r => r.productId === prod.id);
                    const isMatched = itemResult?.status === 'matched';
                    const isMissing = itemResult?.status === 'missing';
                    return (
                      <tr key={prod.id} className="hover:bg-slate-50">
                        <td className="p-1.5 text-center text-slate-500">{idx + 1}</td>
                        <td className="p-1.5 font-bold text-slate-800">{prod.name}</td>
                        <td className="p-1.5 text-center font-mono text-[11px]">{prod.barcode || prod.sku}</td>
                        <td className="p-1.5 text-center">{prod.purity || 750}</td>
                        <td className="p-1.5 text-center font-mono font-bold">{(prod.netGoldWeight || prod.weight).toFixed(3)}</td>
                        <td className="p-1.5 text-center text-slate-600 font-mono">
                          {prod.makingFee}{prod.makingFeeType === 'percent' ? '٪' : ' ت'}
                        </td>
                        <td className="p-1.5 text-center">
                          {itemResult ? (
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              isMatched ? 'bg-emerald-100 text-emerald-800' : isMissing ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                            }`}>
                              {isMatched ? 'تطبیق' : isMissing ? 'کسری' : 'بررسی'}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[10px]">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Notes & Discrepancy Remarks */}
          {session.notes && (
            <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg mb-6 text-xs text-slate-700">
              <strong>توضیحات و دستور اقدام: </strong>
              <span>{session.notes}</span>
            </div>
          )}

          {/* Signature Footer */}
          <div className="grid grid-cols-3 gap-6 pt-6 border-t-2 border-slate-300 text-center text-xs">
            <div>
              <span className="text-slate-500 block mb-12">امضای متصدی / شمارشگر سینی</span>
              <div className="border-t border-slate-400 mx-6 pt-1 text-slate-700 font-bold">
                {session.operatorName}
              </div>
            </div>
            <div>
              <span className="text-slate-500 block mb-12">امضای مسئول شیفت ویترین</span>
              <div className="border-t border-slate-400 mx-6 pt-1 text-slate-700 font-bold">
                تأیید ویترین‌دار
              </div>
            </div>
            <div>
              <span className="text-slate-500 block mb-12">امضای مدیریت طلافروشی</span>
              <div className="border-t border-slate-400 mx-6 pt-1 text-slate-700 font-bold">
                حاجی‌زاده
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
