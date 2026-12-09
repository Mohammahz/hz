import React, { useState, useEffect } from 'react';
import { 
  CreditCard, X, CheckCircle2, AlertTriangle, 
  RefreshCw, ShieldCheck, Printer, ArrowRight, 
  Radio, Check, Hash, Building, Terminal, Lock
} from 'lucide-react';
import { PosTerminal, PosTransactionResult } from '../types';
import { pcPosService } from '../services/pcPosService';
import { useCurrency } from '../utils/currencyHelper';
import { sounds } from '../utils/soundEffects';

interface PcPosModalProps {
  isOpen: boolean;
  onClose: () => void;
  terminals: PosTerminal[];
  amountToman: number;
  invoiceNumber?: string;
  payerName?: string;
  onSuccess: (result: PosTransactionResult, terminal: PosTerminal) => void;
}

export const PcPosModal: React.FC<PcPosModalProps> = ({
  isOpen,
  onClose,
  terminals,
  amountToman,
  invoiceNumber = 'INV-' + Date.now().toString().slice(-4),
  payerName = 'مشتری ویترین',
  onSuccess,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [selectedTerminalId, setSelectedTerminalId] = useState<string>('');
  const [statusStep, setStatusStep] = useState<'idle' | 'sending' | 'swiping' | 'pin' | 'verifying' | 'success' | 'error'>('idle');
  const [progressMsg, setProgressMsg] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [transactionResult, setTransactionResult] = useState<PosTransactionResult | null>(null);

  // Selected terminal object
  const activeTerminals = terminals.filter(t => t.status !== 'inactive');
  const currentTerminal = activeTerminals.find(t => t.id === selectedTerminalId) || activeTerminals[0] || null;

  useEffect(() => {
    if (isOpen) {
      if (activeTerminals.length > 0 && !selectedTerminalId) {
        setSelectedTerminalId(activeTerminals[0].id);
      }
      setStatusStep('idle');
      setProgressMsg('');
      setErrorMessage('');
      setTransactionResult(null);
    }
  }, [isOpen, activeTerminals, selectedTerminalId]);

  if (!isOpen) return null;

  const handleStartTransaction = async () => {
    if (!currentTerminal) {
      setErrorMessage('هیچ دستگاه کارت‌خوانی انتخاب نشده است.');
      return;
    }

    if (amountToman <= 0) {
      setErrorMessage('مبلغ تراکنش باید بیشتر از صفر باشد.');
      return;
    }

    setStatusStep('sending');
    setErrorMessage('');
    setTransactionResult(null);

    try {
      const result = await pcPosService.sendPayment({
        terminal: currentTerminal,
        amountToman,
        invoiceNumber,
        payerName,
        onProgress: (msg, step) => {
          setProgressMsg(msg);
          if (step === 1) setStatusStep('sending');
          else if (step === 2) setStatusStep('swiping');
          else if (step === 3) setStatusStep('pin');
          else if (step === 4) setStatusStep('verifying');
          else if (step === 5) setStatusStep('success');
        }
      });

      setTransactionResult(result);
      setStatusStep('success');
      sounds.playSaleSuccess();
    } catch (err: any) {
      setStatusStep('error');
      setErrorMessage(err.message || 'خطا در برقراری ارتباط با دستگاه کارت‌خوان');
      sounds.playActionWarning();
    }
  };

  const handleConfirmAndApply = () => {
    if (transactionResult && currentTerminal) {
      onSuccess(transactionResult, currentTerminal);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-amber-500/30 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <CreditCard size={18} />
            </div>
            <div>
              <div className="leading-tight">اتصال مستقیم به کارت‌خوان (PC-POS)</div>
              <div className="text-[10px] text-slate-400 font-normal mt-0.5">انتقال خودکار و امن مبلغ فاکتور به دستگاه پوز</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          
          {/* Target Amount Banner */}
          <div className="bg-gradient-to-r from-amber-500/15 via-slate-950 to-amber-500/15 border border-amber-500/30 rounded-2xl p-4 text-center relative overflow-hidden">
            <span className="text-xs text-amber-300/80 font-medium block mb-1">مبلغ ارسالی به دستگاه کارت‌خوان:</span>
            <div className="flex items-center justify-center gap-2">
              <span className="font-mono text-3xl sm:text-4xl font-black text-amber-400 tracking-wider">
                {formatCurrency(amountToman)}
              </span>
              <span className="text-sm font-bold text-amber-300">{currencyLabel}</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              معادل ریالی: {formatCurrency(amountToman * 10)} ریال
            </div>
          </div>

          {/* Terminal Selection Selector (if multiple available) */}
          {activeTerminals.length > 1 && statusStep === 'idle' && (
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">انتخاب دستگاه کارت‌خوان:</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeTerminals.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTerminalId(t.id)}
                    className={`p-2.5 rounded-xl border text-right transition-all flex items-center justify-between cursor-pointer ${
                      currentTerminal?.id === t.id
                        ? 'bg-amber-500/15 border-amber-500/60 text-amber-300 shadow-sm'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Terminal size={14} className="text-amber-400 shrink-0" />
                      <div>
                        <div className="text-xs font-bold">{t.title || t.bankName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">پایانه: {t.terminalNumber || t.terminalId || '---'}</div>
                      </div>
                    </div>
                    {currentTerminal?.id === t.id && <Check size={14} className="text-amber-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Progress Stage Container */}
          {statusStep !== 'idle' && statusStep !== 'success' && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 text-center space-y-3 animate-in fade-in">
              <div className="flex items-center justify-center">
                {statusStep === 'sending' && (
                  <div className="w-14 h-14 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center text-blue-400 animate-pulse">
                    <RefreshCw size={24} className="animate-spin" />
                  </div>
                )}
                {statusStep === 'swiping' && (
                  <div className="w-14 h-14 rounded-full bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center text-amber-400 animate-bounce">
                    <CreditCard size={26} />
                  </div>
                )}
                {statusStep === 'pin' && (
                  <div className="w-14 h-14 rounded-full bg-purple-500/20 border-2 border-purple-500 flex items-center justify-center text-purple-400 animate-pulse">
                    <Lock size={24} />
                  </div>
                )}
                {statusStep === 'verifying' && (
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 animate-spin">
                    <ShieldCheck size={26} />
                  </div>
                )}
              </div>

              <div>
                <div className="text-sm font-bold text-slate-100">
                  {statusStep === 'sending' && 'در حال اتصال و ارسال مبلغ به کارتخوان...'}
                  {statusStep === 'swiping' && 'دستور ارسال شد — لطفاً کارت بانکی را بکشید'}
                  {statusStep === 'pin' && 'لطفاً رمز ۴ رقمی کارت را در پوز وارد نمایید'}
                  {statusStep === 'verifying' && 'در حال پردازش و دریافت تاییدیه شاپرک...'}
                </div>
                <div className="text-xs text-amber-400 font-medium mt-1">
                  {progressMsg}
                </div>
              </div>

              {/* Progress Steps Indicators */}
              <div className="flex items-center justify-center gap-2 pt-2">
                {['ارسال', 'کارت‌خوان', 'رمز', 'تاییدیه'].map((label, idx) => {
                  const stepIndex = idx + 1;
                  const currentIdx = statusStep === 'sending' ? 1 : statusStep === 'swiping' ? 2 : statusStep === 'pin' ? 3 : 4;
                  const isDone = currentIdx > stepIndex;
                  const isCurrent = currentIdx === stepIndex;

                  return (
                    <div key={label} className="flex items-center gap-1.5">
                      <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                        isDone ? 'bg-emerald-500 text-slate-950' : isCurrent ? 'bg-amber-500 text-slate-950 animate-pulse font-black' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {isDone ? '✓' : stepIndex}
                      </span>
                      <span className={`text-[10px] ${isCurrent ? 'text-amber-300 font-bold' : 'text-slate-400'}`}>{label}</span>
                      {idx < 3 && <span className="w-3 h-px bg-slate-800" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Success Transaction Receipt Card */}
          {statusStep === 'success' && transactionResult && (
            <div className="bg-emerald-950/40 border-2 border-emerald-500/50 rounded-2xl p-4 text-slate-200 space-y-3 animate-in zoom-in-95">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 size={20} className="shrink-0" />
                <span>تراکنش با موفقیت انجام شد</span>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">بانک صادرکننده کارت:</span>
                  <span className="font-bold text-amber-300">{transactionResult.cardIssuer || 'بانک عضو شتاب'}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">شماره کارت:</span>
                  <span className="font-mono font-bold text-slate-200" dir="ltr">{transactionResult.maskedCardNumber}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">شماره پیگیری (Trace):</span>
                  <span className="font-mono font-black text-emerald-400">{transactionResult.traceNo}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">شماره مرجع (RRN):</span>
                  <span className="font-mono text-slate-200">{transactionResult.referenceNo}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">زمان تراکنش:</span>
                  <span className="font-mono text-slate-300">{transactionResult.dateFa} - {transactionResult.timeFa}</span>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {statusStep === 'error' && (
            <div className="p-3 bg-rose-950/50 border border-rose-800 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle size={16} className="shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Terminal Technical Spec Details */}
          {currentTerminal && statusStep === 'idle' && (
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>دستگاه متصل:</span>
                <span className="text-slate-200 font-bold">{currentTerminal.title || currentTerminal.bankName}</span>
              </div>
              <div className="flex justify-between">
                <span>شماره پایانه / ترمینال:</span>
                <span className="font-mono text-slate-300">{currentTerminal.terminalNumber || currentTerminal.terminalId || '---'}</span>
              </div>
              <div className="flex justify-between">
                <span>پروتکل ارتباطی:</span>
                <span className="font-mono text-amber-400">{currentTerminal.protocol || 'به‌پرداخت / سداد / شتاب'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-950 px-5 py-4 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            انصراف
          </button>

          {statusStep === 'idle' && (
            <button
              type="button"
              onClick={handleStartTransaction}
              className="flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <CreditCard size={16} />
              <span>ارسال مبلغ به کارت‌خوان</span>
            </button>
          )}

          {statusStep === 'error' && (
            <button
              type="button"
              onClick={handleStartTransaction}
              className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>تلاش مجدد تراکنش</span>
            </button>
          )}

          {statusStep === 'success' && (
            <button
              type="button"
              onClick={handleConfirmAndApply}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
            >
              <Check size={16} />
              <span>ثبت و تکمیل تسویه در فاکتور</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
