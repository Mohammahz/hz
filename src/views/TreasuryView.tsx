import React, { useState } from 'react';
import { 
  Wallet, Building2, FileCheck, Plus, 
  Calendar, CheckCircle2, AlertCircle, ArrowUpRight, ArrowDownRight, X, Clock,
  Edit3, Trash2, AlertTriangle, Check
} from 'lucide-react';
import { CashBox, BankAccount, CheckItem, CheckStatus, Contact } from '../types';
import { PersianDatePicker } from '../components/PersianDatePicker';
import { getTodayJalali, addMonthsToJalali, getDueDateStatus, getJalaliDaysDifference } from '../utils/jalaliDate';
import { useCurrency } from '../utils/currencyHelper';

interface TreasuryViewProps {
  cashboxes: CashBox[];
  bankAccounts: BankAccount[];
  checks: CheckItem[];
  contacts: Contact[];
  onSaveCheck: (check: CheckItem) => void;
  onUpdateCheckStatus: (id: string, status: CheckStatus, targetAccountId?: string, targetType?: 'bank' | 'cash') => void;
  onDeleteCheck?: (id: string) => void;
}

export const TreasuryView: React.FC<TreasuryViewProps> = ({
  cashboxes,
  bankAccounts,
  checks,
  contacts,
  onSaveCheck,
  onUpdateCheckStatus,
  onDeleteCheck,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [activeTab, setActiveTab] = useState<'checks' | 'banks_cash'>('checks');
  const [checkTypeFilter, setCheckTypeFilter] = useState<'all' | 'receivable' | 'payable'>('all');
  const [maturityFilter, setMaturityFilter] = useState<'all' | 'overdue' | 'today' | 'near_3days'>('all');
  const [isCheckModalOpen, setIsCheckModalOpen] = useState<boolean>(false);
  const [editingCheck, setEditingCheck] = useState<CheckItem | null>(null);
  const [checkToDelete, setCheckToDelete] = useState<CheckItem | null>(null);
  
  // Check Clearance Modal
  const [clearingCheck, setClearingCheck] = useState<CheckItem | null>(null);
  const [clearTargetType, setClearTargetType] = useState<'bank' | 'cash'>('bank');
  const [clearTargetId, setClearTargetId] = useState<string>(bankAccounts[0]?.id || '');

  // Check form state
  const [checkType, setCheckType] = useState<'receivable' | 'payable'>('receivable');
  const [checkNumber, setCheckNumber] = useState<string>('');
  const [sayadId, setSayadId] = useState<string>('');
  const [bankName, setBankName] = useState<string>('بانک صادرات');
  const [amount, setAmount] = useState<number>(0);
  const [dueDate, setDueDate] = useState<string>(() => addMonthsToJalali(getTodayJalali().str, 1));
  const [issuerName, setIssuerName] = useState<string>('');
  const [recipientName, setRecipientName] = useState<string>('طلافروشی حاجی‌زاده');
  const [notes, setNotes] = useState<string>('');

  const totalCashBalance = cashboxes.reduce((s, c) => s + (c.balance || 0), 0);
  const totalBankBalance = bankAccounts.reduce((s, b) => s + (b.balance || 0), 0);
  const totalReceivableChecks = checks
    .filter(c => c.type === 'receivable' && (c.status === 'received' || c.status === 'in_clearing'))
    .reduce((s, c) => s + (c.amount || 0), 0);

  const todayStr = getTodayJalali().str;

  const filteredChecks = checks.filter(c => {
    if (checkTypeFilter !== 'all' && c.type !== checkTypeFilter) return false;

    if (maturityFilter !== 'all') {
      const daysDiff = getJalaliDaysDifference(todayStr, c.dueDate);
      const isSettled = c.status === 'cleared' || c.status === 'passed';
      if (isSettled) return false;
      if (maturityFilter === 'overdue' && daysDiff >= 0) return false;
      if (maturityFilter === 'today' && daysDiff !== 0) return false;
      if (maturityFilter === 'near_3days' && (daysDiff < 0 || daysDiff > 3)) return false;
    }

    return true;
  });

  const openNewCheckModal = () => {
    setEditingCheck(null);
    setCheckType('receivable');
    setCheckNumber('');
    setSayadId('');
    setBankName('بانک صادرات');
    setAmount(0);
    setDueDate(addMonthsToJalali(getTodayJalali().str, 1));
    setIssuerName('');
    setRecipientName('طلافروشی حاجی‌زاده');
    setNotes('');
    setIsCheckModalOpen(true);
  };

  const openEditCheckModal = (chk: CheckItem) => {
    setEditingCheck(chk);
    setCheckType(chk.type);
    setCheckNumber(chk.checkNumber);
    setSayadId(chk.sayadId || '');
    setBankName(chk.bankName);
    setAmount(chk.amount);
    setDueDate(chk.dueDate);
    setIssuerName(chk.issuerName);
    setRecipientName(chk.recipientName);
    setNotes(chk.notes || '');
    setIsCheckModalOpen(true);
  };

  const handleSaveCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkNumber || amount <= 0) return;

    if (editingCheck) {
      const updated: CheckItem = {
        ...editingCheck,
        type: checkType,
        checkNumber,
        sayadId,
        bankName,
        amount,
        dueDate,
        issuerName: issuerName.trim() || 'نامشخص',
        recipientName: recipientName.trim() || 'طلافروشی حاجی‌زاده',
        notes,
      };
      onSaveCheck(updated);
    } else {
      const newCheck: CheckItem = {
        id: `chk-${Date.now()}`,
        type: checkType,
        checkNumber,
        sayadId,
        bankName,
        amount,
        dueDate,
        issuerName: issuerName.trim() || 'نامشخص',
        recipientName: recipientName.trim() || 'طلافروشی حاجی‌زاده',
        status: 'received',
        notes,
        createdAt: new Date().toLocaleDateString('fa-IR'),
      };
      onSaveCheck(newCheck);
    }

    setIsCheckModalOpen(false);
    setEditingCheck(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Wallet className="text-amber-400" size={20} />
            <span>خزانه‌داری و چک‌های صیادی</span>
          </h2>
        </div>

        <button
          onClick={openNewCheckModal}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
        >
          <Plus size={16} />
          <span>ثبت چک صیادی جدید</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 mb-1">موجودی نقدی صندوق‌ها</div>
          <div className="text-xl font-black font-mono text-emerald-400">
            {formatCurrency(totalCashBalance)} <span className="text-xs font-normal font-sans text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-2">تعداد صندوق فعال: {cashboxes.length}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 mb-1">موجودی حساب‌های بانکی و پوز</div>
          <div className="text-xl font-black font-mono text-blue-400">
            {formatCurrency(totalBankBalance)} <span className="text-xs font-normal font-sans text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-2">تعداد حساب متصل: {bankAccounts.length}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 mb-1">مجموع چک‌های صیادی باز</div>
          <div className="text-xl font-black font-mono text-amber-400">
            {formatCurrency(totalReceivableChecks)} <span className="text-xs font-normal font-sans text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-2">
            {checks.filter(c => c.type === 'receivable' && (c.status === 'received' || c.status === 'in_clearing')).length} فقره چک نزد صندوق
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 text-xs">
        <button
          onClick={() => setActiveTab('checks')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'checks'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <FileCheck size={15} />
          <span>دفتر چک‌های صیادی ({checks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('banks_cash')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'banks_cash'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Building2 size={15} />
          <span>صندوق‌ها و حساب‌های بانکی</span>
        </button>
      </div>

      {/* Tab 1: Checks Register */}
      {activeTab === 'checks' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs overflow-x-auto">
              <button
                onClick={() => setCheckTypeFilter('all')}
                className={`px-3 py-1 rounded-lg shrink-0 ${checkTypeFilter === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                همه
              </button>
              <button
                onClick={() => setCheckTypeFilter('receivable')}
                className={`px-3 py-1 rounded-lg shrink-0 ${checkTypeFilter === 'receivable' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                چک‌های دریافتی از مشتری
              </button>
              <button
                onClick={() => setCheckTypeFilter('payable')}
                className={`px-3 py-1 rounded-lg shrink-0 ${checkTypeFilter === 'payable' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                چک‌های پرداختی به همکار
              </button>
            </div>

            {/* Quick Due Date Filters */}
            <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-[11px] shrink-0">
              <button
                onClick={() => setMaturityFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${maturityFilter === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                همه مواعد
              </button>
              <button
                onClick={() => setMaturityFilter('overdue')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${maturityFilter === 'overdue' ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-rose-300'}`}
              >
                معوق گذشته
              </button>
              <button
                onClick={() => setMaturityFilter('today')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${maturityFilter === 'today' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-amber-300'}`}
              >
                سررسید امروز
              </button>
              <button
                onClick={() => setMaturityFilter('near_3days')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${maturityFilter === 'near_3days' ? 'bg-orange-500 text-white font-bold' : 'text-slate-400 hover:text-orange-300'}`}
              >
                تا ۳ روز آینده
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-bold">
                    <th className="p-3 text-center w-12">#</th>
                    <th className="p-3">نوع / شماره چک</th>
                    <th className="p-3">شناسه ۱۶ رقمی صیاد</th>
                    <th className="p-3">بانک عامل</th>
                    <th className="p-3 text-left">مبلغ ({currencyLabel})</th>
                    <th className="p-3 text-center">سررسید</th>
                    <th className="p-3">صادرکننده / گیرنده</th>
                    <th className="p-3 text-center">وضعیت</th>
                    <th className="p-3 text-center w-36">تغییر وضعیت</th>
                    <th className="p-3 text-center w-24">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredChecks.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-slate-500">
                        هیچ چکی در این دسته یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredChecks.map((chk, idx) => (
                      <tr key={chk.id} className="hover:bg-slate-800/40">
                        <td className="p-3 text-center font-mono text-slate-500">{idx + 1}</td>
                        <td className="p-3 font-medium text-slate-200">
                          <div className="font-mono font-bold">#{chk.checkNumber}</div>
                          <span className={`text-[10px] ${chk.type === 'receivable' ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {chk.type === 'receivable' ? 'دریافتنی' : 'پرداختنی'}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-slate-400">{chk.sayadId || '—'}</td>
                        <td className="p-3 text-slate-300">{chk.bankName}</td>
                        <td className="p-3 text-left font-mono font-black text-amber-300">
                          {formatCurrency(chk.amount)}
                        </td>
                        <td className="p-3 text-center">
                          <div className="font-mono font-bold text-slate-300">{chk.dueDate}</div>
                          {chk.status !== 'cleared' && chk.status !== 'passed' && (() => {
                            const due = getDueDateStatus(chk.dueDate);
                            return (
                              <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md inline-flex items-center gap-0.5 mt-1 border ${due.badgeClass}`}>
                                <Clock size={10} />
                                <span>{due.label}</span>
                              </div>
                            );
                          })()}
                        </td>
                        <td className="p-3 text-slate-300">
                          <div>از: {chk.issuerName}</div>
                          <div className="text-[10px] text-slate-500">به: {chk.recipientName}</div>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            chk.status === 'cleared' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                            chk.status === 'in_clearing' ? 'bg-blue-950 text-blue-400 border border-blue-800' :
                            chk.status === 'bounced' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                            chk.status === 'passed' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                            'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}>
                            {chk.status === 'received' && 'نزد صندوق'}
                            {chk.status === 'in_clearing' && 'در جریان وصول'}
                            {chk.status === 'cleared' && 'وصول شده'}
                            {chk.status === 'passed' && 'خرج شده'}
                            {chk.status === 'bounced' && 'برگشتی'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={chk.status}
                            onChange={(e) => {
                              const newSt = e.target.value as CheckStatus;
                              if (newSt === 'cleared' && chk.status !== 'cleared') {
                                setClearingCheck(chk);
                                setClearTargetType('bank');
                                setClearTargetId(bankAccounts[0]?.id || '');
                              } else {
                                onUpdateCheckStatus(chk.id, newSt);
                              }
                            }}
                            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200"
                          >
                            <option value="received">نزد صندوق</option>
                            <option value="in_clearing">در جریان وصول</option>
                            <option value="cleared">وصول به حساب</option>
                            <option value="passed">خرج به همکار</option>
                            <option value="bounced">برگشت چک</option>
                            <option value="cancelled">ابطال</option>
                          </select>
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => openEditCheckModal(chk)}
                              title="ویرایش اطلاعات چک"
                              className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit3 size={14} />
                            </button>
                            {onDeleteCheck && (
                              <button
                                onClick={() => setCheckToDelete(chk)}
                                title="حذف چک"
                                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Cash & Bank accounts */}
      {activeTab === 'banks_cash' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Cashboxes */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">صندوق‌های نقدی فروشگاه</h3>
            <div className="space-y-3">
              {cashboxes.map(cb => (
                <div key={cb.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-slate-200">{cb.name || cb.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">وضعیت: فعال</div>
                  </div>
                  <div className="text-left font-mono">
                    <div className="text-lg font-black text-emerald-400">{formatCurrency(cb.balance)}</div>
                    <span className="text-[10px] text-slate-500 font-sans">{currencyLabel} موجودی نقد</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bank Accounts */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">حساب‌های بانکی و کارتخوان‌ها</h3>
            <div className="space-y-3">
              {bankAccounts.map(b => (
                <div key={b.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-200">{b.bankName}</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">{b.cardNumber || b.accountNumber}</div>
                    </div>
                  </div>
                  <div className="text-left font-mono">
                    <div className="text-lg font-black text-blue-400">{formatCurrency(b.balance)}</div>
                    <span className="text-[10px] text-slate-500 font-sans">{currencyLabel} موجودی</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* New / Edit Check Modal */}
      {isCheckModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-amber-400">
                {editingCheck ? 'ویرایش اطلاعات چک صیادی' : 'ثبت چک صیادی جدید'}
              </span>
              <button onClick={() => setIsCheckModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCheck} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 mb-1 block">نوع چک:</label>
                  <select
                    value={checkType}
                    onChange={(e) => setCheckType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none"
                  >
                    <option value="receivable">دریافتی از مشتری</option>
                    <option value="payable">پرداختی به همکار</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 mb-1 block">مبلغ چک ({currencyLabel}):</label>
                  <input
                    type="number"
                    required
                    value={amount || ''}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 mb-1 block">شماره چک:</label>
                  <input
                    type="text"
                    required
                    value={checkNumber}
                    onChange={(e) => setCheckNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 mb-1 block">شناسه ۱۶ رقمی صیادی:</label>
                  <input
                    type="text"
                    value={sayadId}
                    onChange={(e) => setSayadId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 mb-1 block">بانک عامل:</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none"
                  />
                </div>
                <div>
                  <PersianDatePicker
                    label="تاریخ سررسید چک (شمسی)"
                    value={dueDate}
                    onChange={setDueDate}
                    placeholder="انتخاب تاریخ سررسید..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 mb-1 block">صادرکننده:</label>
                  <input
                    type="text"
                    value={issuerName}
                    onChange={(e) => setIssuerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 mb-1 block">در وجه:</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">بابت / توضیحات:</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCheckModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center gap-1"
                >
                  <Check size={14} />
                  <span>{editingCheck ? 'بروزرسانی چک' : 'ثبت چک'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Check Modal */}
      {checkToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-rose-900/60 w-full max-w-sm rounded-2xl shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-800 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">تأیید حذف چک</h3>
                <p className="text-[11px] text-slate-400">این عملیات قابل بازگشت نیست.</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
              <div>شماره چک: <strong className="text-amber-300">#{checkToDelete.checkNumber}</strong></div>
              <div>مبلغ چک: <span className="font-mono text-amber-400 font-bold">{formatCurrency(checkToDelete.amount)} {currencyLabel}</span></div>
              <div>سررسید: <span className="font-mono text-slate-300">{checkToDelete.dueDate}</span></div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCheckToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteCheck) onDeleteCheck(checkToDelete.id);
                  setCheckToDelete(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>بله، حذف شود</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Check Clearance Modal */}
      {clearingCheck && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-emerald-800/60 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-400" />
                <span className="text-sm font-bold text-emerald-400">
                  تأیید وصول و واریز چک #{clearingCheck.checkNumber}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setClearingCheck(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">مبلغ چک:</span>
                  <span className="font-mono text-amber-400 font-bold text-sm">
                    {formatCurrency(clearingCheck.amount)} {currencyLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">نوع چک:</span>
                  <span className={clearingCheck.type === 'receivable' ? 'text-emerald-400' : 'text-rose-400'}>
                    {clearingCheck.type === 'receivable' ? 'چک دریافتی (ورود پول)' : 'چک پرداختی به دیگران'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">صاحب چک:</span>
                  <span className="text-slate-200">{clearingCheck.issuerName}</span>
                </div>
              </div>

              {clearingCheck.type === 'receivable' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      واریز وجه چک به کجا انجام شود؟
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setClearTargetType('bank');
                          setClearTargetId(bankAccounts[0]?.id || '');
                        }}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                          clearTargetType === 'bank'
                            ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        حساب بانکی / کارتخوان
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setClearTargetType('cash');
                          setClearTargetId(cashboxes[0]?.id || '');
                        }}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                          clearTargetType === 'cash'
                            ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        صندوق نقد دخل
                      </button>
                    </div>
                  </div>

                  {clearTargetType === 'bank' ? (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        انتخاب حساب بانکی مقصد:
                      </label>
                      <select
                        value={clearTargetId}
                        onChange={(e) => setClearTargetId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                      >
                        {bankAccounts.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.bankName} - {b.accountNumber} (موجودی: {formatCurrency(b.balance)} {currencySymbol})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        انتخاب صندوق مقصد:
                      </label>
                      <select
                        value={clearTargetId}
                        onChange={(e) => setClearTargetId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                      >
                        {cashboxes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} (موجودی: {formatCurrency(c.balance)} {currencySymbol})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {clearingCheck.type === 'payable' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    برداشت وجه از کدام حساب بانکی انجام شود؟
                  </label>
                  <select
                    value={clearTargetId}
                    onChange={(e) => setClearTargetId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bankName} - {b.accountNumber} (موجودی: {formatCurrency(b.balance)} {currencySymbol})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setClearingCheck(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCheckStatus(clearingCheck.id, 'cleared', clearTargetId, clearTargetType);
                    setClearingCheck(null);
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                >
                  <CheckCircle2 size={14} />
                  <span>تأیید وصول و صدور سند دوبل</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
