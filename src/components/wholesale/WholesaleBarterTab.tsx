import React, { useState } from 'react';
import { 
  ArrowLeftRight, Plus, Search, Scale, Coins, 
  Building2, CheckCircle2, UserCheck, Receipt, 
  FileSpreadsheet, ArrowDownLeft, ArrowUpRight, Check, X
} from 'lucide-react';
import { Contact, WholesaleClearingRecord, BankAccount, CashBox } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';
import { sounds } from '../../utils/soundEffects';

interface WholesaleBarterTabProps {
  contacts: Contact[];
  bankAccounts: BankAccount[];
  cashboxes: CashBox[];
  goldRate18k: number;
  onSaveContact: (contact: Contact) => void;
  onAddAccountingDoc?: (doc: any) => void;
}

export const WholesaleBarterTab: React.FC<WholesaleBarterTabProps> = ({
  contacts,
  bankAccounts,
  cashboxes,
  goldRate18k,
  onSaveContact,
  onAddAccountingDoc,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedContactId, setSelectedContactId] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'gold_settle' | 'wage_settle'>('gold_settle');

  // Form states for settlement
  const [goldWeight, setGoldWeight] = useState<number>(0);
  const [goldPurity, setGoldPurity] = useState<number>(750);
  const [assayCode, setAssayCode] = useState<string>('');
  const [wageAmount, setWageAmount] = useState<number>(0);
  const [settleDestination, setSettleDestination] = useState<string>('');
  const [settleNotes, setSettleNotes] = useState<string>('');
  const [isSuccessFeedback, setIsSuccessFeedback] = useState<boolean>(false);

  // Filter wholesaler and partner contacts
  const wholesalers = contacts.filter(c => 
    c.type === 'wholesaler' || c.type === 'partner' || c.type === 'supplier' || c.type === 'workshop'
  );

  const filteredWholesalers = wholesalers.filter(c => 
    c.name.includes(searchQuery) || (c.phone && c.phone.includes(searchQuery)) || (c.companyName && c.companyName.includes(searchQuery))
  );

  const selectedWholesaler = contacts.find(c => c.id === selectedContactId) || null;

  // Open Modal
  const handleOpenModal = (contact: Contact, mode: 'gold_settle' | 'wage_settle') => {
    setSelectedContactId(contact.id);
    setModalMode(mode);
    setGoldWeight(0);
    setGoldPurity(750);
    setAssayCode('');
    setWageAmount(0);
    setSettleNotes('');
    setIsModalOpen(true);
  };

  // Submit Settlement
  const handleSubmitSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWholesaler) return;

    let updatedContact = { ...selectedWholesaler };
    const now = new Date();

    if (modalMode === 'gold_settle') {
      const equiv750 = Number(((goldWeight * goldPurity) / 750).toFixed(3));
      // Adjust gold balance
      updatedContact.goldBalance750 = Number((Number(updatedContact.goldBalance750 || 0) + equiv750).toFixed(3));
      updatedContact.totalGoldVolumeGrams = Number((Number(updatedContact.totalGoldVolumeGrams || 0) + equiv750).toFixed(3));
    } else {
      // Adjust rial wage balance
      updatedContact.rialBalance = Number((Number(updatedContact.rialBalance || 0) + Number(wageAmount)).toFixed(0));
    }

    onSaveContact(updatedContact);
    sounds.playSuccessChime();
    setIsSuccessFeedback(true);
    setTimeout(() => {
      setIsSuccessFeedback(false);
      setIsModalOpen(false);
    }, 600);
  };

  const totalGoldDebtSum = wholesalers.reduce((sum, w) => sum + (w.goldBalance750 < 0 ? Math.abs(w.goldBalance750) : 0), 0);
  const totalGoldCreditSum = wholesalers.reduce((sum, w) => sum + (w.goldBalance750 > 0 ? w.goldBalance750 : 0), 0);
  const totalRialDebtSum = wholesalers.reduce((sum, w) => sum + (w.rialBalance < 0 ? Math.abs(w.rialBalance) : 0), 0);
  const totalRialCreditSum = wholesalers.reduce((sum, w) => sum + (w.rialBalance > 0 ? w.rialBalance : 0), 0);

  return (
    <div className="space-y-5">
      {/* Top Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-xs text-amber-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Scale size={15} />
              <span>مجموع طلای بدهکار ما به بنکداران:</span>
            </span>
            <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded text-amber-300">عیار ۷۵۰</span>
          </div>
          <div className="font-mono text-xl font-black text-slate-100">
            {totalGoldDebtSum.toFixed(3)} <span className="text-xs font-bold text-amber-400">گرم</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            ارزش روز: {formatCurrency(totalGoldDebtSum * goldRate18k)} {currencySymbol}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Scale size={15} />
              <span>مجموع طلای طلب ما از بنکداران:</span>
            </span>
            <span className="text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-300">عیار ۷۵۰</span>
          </div>
          <div className="font-mono text-xl font-black text-slate-100">
            {totalGoldCreditSum.toFixed(3)} <span className="text-xs font-bold text-emerald-400">گرم</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            ارزش روز: {formatCurrency(totalGoldCreditSum * goldRate18k)} {currencySymbol}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-xs text-blue-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Coins size={15} />
              <span>مانده اجرت ریالی بدهکار ما:</span>
            </span>
          </div>
          <div className="font-mono text-xl font-black text-slate-100">
            {formatCurrency(totalRialDebtSum)} <span className="text-xs font-bold text-blue-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400">
            اجرت ساخت تسویه‌نشده بنکدار
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-xs text-purple-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Building2 size={15} />
              <span>تعداد بنکداران و همکاران فعال:</span>
            </span>
          </div>
          <div className="font-mono text-xl font-black text-slate-100">
            {wholesalers.length} <span className="text-xs font-bold text-purple-400">طرف‌حساب</span>
          </div>
          <div className="text-[11px] text-slate-400">
            پایش دوگانه وزنی طلا و ریالی
          </div>
        </div>
      </div>

      {/* Wholesaler Search and Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute right-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="جستجوی بنکدار، تامین‌کننده، نام کارگاه یا شماره تماس..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div className="text-xs text-slate-400">
            نمایش <strong className="text-amber-400">{filteredWholesalers.length}</strong> بنکدار و همکار
          </div>
        </div>

        {/* Table of Wholesale Barter Accounts */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
                <th className="py-3 px-3">نام بنکدار / شرکت</th>
                <th className="py-3 px-3">نقش / رسته</th>
                <th className="py-3 px-3 font-mono">مانده طلایی (گرم ۱۸ عیار)</th>
                <th className="py-3 px-3 font-mono">مانده اجرت و ریالی ({currencyLabel})</th>
                <th className="py-3 px-3 font-mono">ارزش کل حساب به نرخ روز</th>
                <th className="py-3 px-3 text-center">عملیات تهاتر و تسویه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredWholesalers.map((w) => {
                const totalValue = (w.goldBalance750 * goldRate18k) + w.rialBalance;
                const isGoldDebtor = w.goldBalance750 < 0;
                const isRialDebtor = w.rialBalance < 0;

                return (
                  <tr key={w.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-100">{w.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{w.phone || w.companyName || '---'}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {w.type === 'wholesaler' ? 'بنکدار طلا' : w.type === 'workshop' ? 'کارگاه طلاسازی' : 'تامین‌کننده / همکار'}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold">
                      <span className={isGoldDebtor ? 'text-amber-400' : w.goldBalance750 > 0 ? 'text-emerald-400' : 'text-slate-400'}>
                        {w.goldBalance750.toFixed(3)} گرم
                      </span>
                      <div className="text-[10px] text-slate-500 font-sans">
                        {isGoldDebtor ? 'بدهکاریم (باید طلا بدهیم)' : w.goldBalance750 > 0 ? 'طلبکاریم (باید طلا بگیریم)' : 'تراز صفر'}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold">
                      <span className={isRialDebtor ? 'text-rose-400' : w.rialBalance > 0 ? 'text-emerald-400' : 'text-slate-400'}>
                        {formatCurrency(w.rialBalance)} {currencySymbol}
                      </span>
                      <div className="text-[10px] text-slate-500 font-sans">
                        {isRialDebtor ? 'بدهی اجرت به بنکدار' : w.rialBalance > 0 ? 'طلب ریالی از بنکدار' : 'تراز صفر'}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono font-black text-slate-200">
                      {formatCurrency(totalValue)} {currencySymbol}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenModal(w, 'gold_settle')}
                          className="px-2.5 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                          title="پاس کردن یا تسویه حساب با طلای آب‌شده / شمش"
                        >
                          <Scale size={13} />
                          <span>تهاتر طلایی</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenModal(w, 'wage_settle')}
                          className="px-2.5 py-1.5 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/40 text-blue-300 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                          title="تسویه ریالی اجرت ساخت با کارتخوان یا حساب بانکی"
                        >
                          <Coins size={13} />
                          <span>تسویه اجرت</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Gold Barter or Wage Settlement */}
      {isModalOpen && selectedWholesaler && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-amber-500/30 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="text-sm font-bold text-amber-400 flex items-center gap-2">
                {modalMode === 'gold_settle' ? <Scale size={18} /> : <Coins size={18} />}
                <span>
                  {modalMode === 'gold_settle' ? 'ثبت تهاتر و تسویه وزنی طلا' : 'ثبت تسویه ریالی اجرت'} - {selectedWholesaler.name}
                </span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitSettlement} className="p-5 space-y-4">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">طرف‌حساب:</span>
                  <span className="font-bold text-slate-200">{selectedWholesaler.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">مانده طلایی فعلی:</span>
                  <span className="font-mono font-bold text-amber-400">{selectedWholesaler.goldBalance750.toFixed(3)} گرم</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">مانده ریالی فعلی:</span>
                  <span className="font-mono font-bold text-blue-400">{formatCurrency(selectedWholesaler.rialBalance)} {currencySymbol}</span>
                </div>
              </div>

              {modalMode === 'gold_settle' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">وزن طلای آب‌شده یا کهنه (گرم):</label>
                    <input
                      type="number"
                      step="0.001"
                      placeholder="مثلاً ۱۲.۴۵۰ گرم..."
                      value={goldWeight || ''}
                      onChange={(e) => setGoldWeight(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 text-sm font-mono text-amber-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">عیار طلا:</label>
                      <input
                        type="number"
                        placeholder="۷۵۰ یا عیار ری‌گیری..."
                        value={goldPurity}
                        onChange={(e) => setGoldPurity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">شماره انگ ری‌گیری (اختیاری):</label>
                      <input
                        type="text"
                        placeholder="کد انگ شمش..."
                        value={assayCode}
                        onChange={(e) => setAssayCode(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 text-xs flex justify-between font-mono">
                    <span className="text-slate-400">معادل استاندارد ۱۸ عیار (۷۵۰):</span>
                    <span className="font-bold text-amber-400">{((goldWeight * goldPurity) / 750).toFixed(3)} گرم</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">مبلغ تسویه اجرت ({currencyLabel}):</label>
                    <input
                      type="number"
                      placeholder={`مبلغ به ${currencyLabel}...`}
                      value={wageAmount || ''}
                      onChange={(e) => setWageAmount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 text-sm font-mono text-emerald-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">حساب بانکی یا صندوق پرداخت:</label>
                    <select
                      value={settleDestination}
                      onChange={(e) => setSettleDestination(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                    >
                      <option value="">انتخاب حساب بانکی...</option>
                      {bankAccounts.map(b => (
                        <option key={b.id} value={b.id}>{b.bankName} - {b.accountNumber}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">توضیحات و بابت سند:</label>
                <input
                  type="text"
                  placeholder="مثلاً تسویه فاکتور طلاسازی یا حواله آب‌شده..."
                  value={settleNotes}
                  onChange={(e) => setSettleNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
                >
                  <Check size={16} />
                  <span>ثبت قطعی در کاردکس بنکدار</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
