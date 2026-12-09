import React, { useState } from 'react';
import { 
  Building2, CreditCard, Wallet, Plus, ArrowRightLeft, 
  CheckCircle2, DollarSign, ArrowUpRight, ArrowDownLeft, 
  Trash2, Edit3, Activity, ShieldCheck, RefreshCw, AlertTriangle, X, Check, Landmark
} from 'lucide-react';
import { BankAccount, PosTerminal, CashBox } from '../types';
import { useCurrency } from '../utils/currencyHelper';

interface AccountsViewProps {
  bankAccounts: BankAccount[];
  posTerminals: PosTerminal[];
  cashboxes: CashBox[];
  onAddBankAccount: (account: BankAccount) => void;
  onUpdateBankAccount: (account: BankAccount) => void;
  onDeleteBankAccount: (id: string) => void;
  onAddPosTerminal: (pos: PosTerminal) => void;
  onUpdatePosTerminal: (pos: PosTerminal) => void;
  onDeletePosTerminal: (id: string) => void;
  onAddCashBox: (cashbox: CashBox) => void;
  onUpdateCashBox: (cashbox: CashBox) => void;
  onDeleteCashBox?: (id: string) => void;
  onTransferFunds: (fromType: 'bank' | 'cash', fromId: string, toType: 'bank' | 'cash', toId: string, amount: number, desc?: string) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  bankAccounts = [],
  posTerminals = [],
  cashboxes = [],
  onAddBankAccount,
  onUpdateBankAccount,
  onDeleteBankAccount,
  onAddPosTerminal,
  onUpdatePosTerminal,
  onDeletePosTerminal,
  onAddCashBox,
  onUpdateCashBox,
  onDeleteCashBox,
  onTransferFunds,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [activeTab, setActiveTab] = useState<'banks' | 'pos' | 'cashbox' | 'transfer'>('banks');

  // Modals & Edit States
  const [showAddBankModal, setShowAddBankModal] = useState<boolean>(false);
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
  const [bankToDelete, setBankToDelete] = useState<BankAccount | null>(null);

  const [showAddPosModal, setShowAddPosModal] = useState<boolean>(false);
  const [editingPos, setEditingPos] = useState<PosTerminal | null>(null);
  const [posToDelete, setPosToDelete] = useState<PosTerminal | null>(null);

  const [showAddCashModal, setShowAddCashModal] = useState<boolean>(false);
  const [editingCashbox, setEditingCashbox] = useState<CashBox | null>(null);
  const [cashboxToDelete, setCashboxToDelete] = useState<CashBox | null>(null);

  // Transfer Form State
  const [transferFromType, setTransferFromType] = useState<'bank' | 'cash'>('bank');
  const [transferFromId, setTransferFromId] = useState<string>(bankAccounts[0]?.id || '');
  const [transferToType, setTransferToType] = useState<'bank' | 'cash'>('bank');
  const [transferToId, setTransferToId] = useState<string>(bankAccounts[1]?.id || bankAccounts[0]?.id || '');
  const [transferAmount, setTransferAmount] = useState<number>(0);
  const [transferDesc, setTransferDesc] = useState<string>('');

  // Bank Form State
  const [bankName, setBankName] = useState<string>('بانک ملی ایران');
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [shebaNumber, setShebaNumber] = useState<string>('');
  const [accountHolder, setAccountHolder] = useState<string>('محمدمهدی حاجی‌زاده');
  const [bankBalance, setBankBalance] = useState<number>(0);
  const [branch, setBranch] = useState<string>('شعبه بازار تهران');

  // POS Form State
  const [posTitle, setPosTitle] = useState<string>('پوز بی‌سیم پیشخوان');
  const [terminalId, setTerminalId] = useState<string>('');
  const [merchantId, setMerchantId] = useState<string>('');
  const [provider, setProvider] = useState<string>('به‌پرداخت ملت (Mellat)');
  const [posBankId, setPosBankId] = useState<string>(bankAccounts[0]?.id || '');
  const [posModel, setPosModel] = useState<string>('PAX S910');

  // Cashbox Form State
  const [cashboxName, setCashboxName] = useState<string>('صندوق دخل پیشخوان');
  const [cashboxBalance, setCashboxBalance] = useState<number>(0);

  // Totals
  const totalBankBalance = bankAccounts.reduce((sum, b) => sum + (b.balance || 0), 0);
  const totalCashBalance = cashboxes.reduce((sum, c) => sum + (c.balance || 0), 0);
  const totalPosTodayVolume = posTerminals.reduce((sum, p) => sum + (p.dailyTransactionVolume || 0), 0);
  const totalLiquidAssets = totalBankBalance + totalCashBalance;

  // --- Bank Handlers ---
  const openNewBankModal = () => {
    setEditingBank(null);
    setBankName('بانک ملی ایران');
    setAccountNumber('');
    setCardNumber('');
    setShebaNumber('');
    setAccountHolder('محمدمهدی حاجی‌زاده');
    setBranch('شعبه بازار تهران');
    setBankBalance(0);
    setShowAddBankModal(true);
  };

  const openEditBankModal = (bank: BankAccount) => {
    setEditingBank(bank);
    setBankName(bank.bankName);
    setAccountNumber(bank.accountNumber);
    setCardNumber(bank.cardNumber || '');
    setShebaNumber(bank.shebaNumber || '');
    setAccountHolder(bank.accountHolder || '');
    setBranch(bank.branch || '');
    setBankBalance(bank.balance || 0);
    setShowAddBankModal(true);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName || !accountNumber) {
      return;
    }

    if (editingBank) {
      const updated: BankAccount = {
        ...editingBank,
        bankName,
        accountNumber,
        cardNumber: cardNumber.trim() || undefined,
        shebaNumber: shebaNumber.trim() || undefined,
        accountHolder: accountHolder.trim() || 'طلافروشی حاجی‌زاده',
        branch: branch.trim() || 'مرکزی',
        balance: bankBalance,
      };
      onUpdateBankAccount(updated);
    } else {
      const newBank: BankAccount = {
        id: `bank-${Date.now()}`,
        bankName,
        accountNumber,
        cardNumber: cardNumber.trim() || undefined,
        shebaNumber: shebaNumber.trim() || undefined,
        accountHolder: accountHolder.trim() || 'طلافروشی حاجی‌زاده',
        branch: branch.trim() || 'مرکزی',
        balance: bankBalance,
        status: 'active',
        createdAt: new Date().toLocaleDateString('fa-IR'),
      };
      onAddBankAccount(newBank);
    }

    setShowAddBankModal(false);
    setEditingBank(null);
  };

  // --- POS Handlers ---
  const openNewPosModal = () => {
    setEditingPos(null);
    setPosTitle('پوز بی‌سیم پیشخوان');
    setTerminalId('');
    setMerchantId('');
    setProvider('به‌پرداخت ملت (Mellat)');
    setPosBankId(bankAccounts[0]?.id || '');
    setPosModel('PAX S910');
    setShowAddPosModal(true);
  };

  const openEditPosModal = (pos: PosTerminal) => {
    setEditingPos(pos);
    setPosTitle(pos.title);
    setTerminalId(pos.terminalId);
    setMerchantId(pos.merchantId || '');
    setProvider(pos.provider);
    setPosBankId(pos.bankAccountId || bankAccounts[0]?.id || '');
    setPosModel(pos.model || '');
    setShowAddPosModal(true);
  };

  const handleSavePos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalId || !posTitle) {
      return;
    }
    const selectedBank = bankAccounts.find(b => b.id === posBankId);

    if (editingPos) {
      const updated: PosTerminal = {
        ...editingPos,
        title: posTitle,
        terminalId,
        merchantId: merchantId.trim() || `MER-${Date.now().toString().slice(-6)}`,
        provider,
        bankAccountId: posBankId || bankAccounts[0]?.id || 'bank-1',
        bankName: selectedBank ? `${selectedBank.bankName} (${selectedBank.accountNumber})` : 'بانک ملی',
        model: posModel,
      };
      onUpdatePosTerminal(updated);
    } else {
      const newPos: PosTerminal = {
        id: `pos-${Date.now()}`,
        title: posTitle,
        terminalId,
        merchantId: merchantId.trim() || `MER-${Date.now().toString().slice(-6)}`,
        provider,
        bankAccountId: posBankId || bankAccounts[0]?.id || 'bank-1',
        bankName: selectedBank ? `${selectedBank.bankName} (${selectedBank.accountNumber})` : 'بانک ملی',
        model: posModel,
        status: 'active',
        dailyTransactionVolume: 0,
        createdAt: new Date().toLocaleDateString('fa-IR'),
      };
      onAddPosTerminal(newPos);
    }

    setShowAddPosModal(false);
    setEditingPos(null);
  };

  // --- Cashbox Handlers ---
  const openNewCashboxModal = () => {
    setEditingCashbox(null);
    setCashboxName('صندوق دخل پیشخوان');
    setCashboxBalance(0);
    setShowAddCashModal(true);
  };

  const openEditCashboxModal = (box: CashBox) => {
    setEditingCashbox(box);
    setCashboxName(box.name);
    setCashboxBalance(box.balance || 0);
    setShowAddCashModal(true);
  };

  const handleSaveCashbox = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashboxName) return;

    if (editingCashbox) {
      const updated: CashBox = {
        ...editingCashbox,
        name: cashboxName.trim(),
        balance: cashboxBalance,
      };
      onUpdateCashBox(updated);
    } else {
      const newBox: CashBox = {
        id: `cash-${Date.now()}`,
        name: cashboxName.trim(),
        balance: cashboxBalance,
      };
      onAddCashBox(newBox);
    }

    setShowAddCashModal(false);
    setEditingCashbox(null);
  };

  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferAmount || transferAmount <= 0) return;
    if (transferFromType === transferToType && transferFromId === transferToId) return;

    onTransferFunds(
      transferFromType,
      transferFromId,
      transferToType,
      transferToId,
      transferAmount,
      transferDesc.trim() || undefined
    );
    setTransferAmount(0);
    setTransferDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Building2 size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              حساب‌ها، کارتخوان‌ها و صندوق‌ها
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('banks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'banks'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 size={14} />
            <span>حساب‌های بانکی ({bankAccounts.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('pos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'pos'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CreditCard size={14} />
            <span>کارتخوان‌ها ({posTerminals.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('cashbox')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'cashbox'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wallet size={14} />
            <span>صندوق نقد ({cashboxes.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('transfer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'transfer'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowRightLeft size={14} />
            <span>انتقال داخلی وجه</span>
          </button>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>موجودی کل حساب‌های بانکی</span>
            <Building2 size={16} className="text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-400 font-mono">
            {formatCurrency(totalBankBalance)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {bankAccounts.length} حساب بانکی فعال
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>موجودی صندوق‌های نقد (دخل)</span>
            <Wallet size={16} className="text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400 font-mono">
            {formatCurrency(totalCashBalance)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {cashboxes.length} صندوق فعال
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>گردش امروز دستگاه‌های کارتخوان</span>
            <CreditCard size={16} className="text-blue-400" />
          </div>
          <div className="text-xl font-black text-blue-400 font-mono">
            {formatCurrency(totalPosTodayVolume)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {posTerminals.length} دستگاه متصل
          </div>
        </div>

        <div className="bg-slate-900 border border-amber-500/30 p-4 rounded-2xl bg-gradient-to-b from-amber-500/10 to-transparent">
          <div className="flex items-center justify-between text-amber-300 text-xs mb-1.5">
            <span>مجموع نقدینگی ریالی در دسترس</span>
            <DollarSign size={16} className="text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-400 font-mono">
            {formatCurrency(totalLiquidAssets)} <span className="text-xs font-normal text-amber-300/80">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            مجموع حساب‌ها + صندوق‌های نقد
          </div>
        </div>
      </div>

      {/* Tab: Bank Accounts */}
      {activeTab === 'banks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">
              لیست حساب‌های بانکی متصل به فروشگاه
            </h3>
            <button
              onClick={openNewBankModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Plus size={15} />
              <span>افزودن حساب بانکی جدید</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bankAccounts.map(b => (
              <div key={b.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-3 relative overflow-hidden">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shadow-inner">
                      <Landmark size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-100 text-xs">{b.bankName}</div>
                      <div className="text-[10px] text-slate-500">{b.branch}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    فعال
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>شماره حساب:</span>
                    <span className="font-mono text-slate-200 font-bold">{b.accountNumber}</span>
                  </div>
                  {b.cardNumber && (
                    <div className="flex justify-between text-slate-400">
                      <span>شماره کارت:</span>
                      <span className="font-mono text-amber-300 tracking-wider">{b.cardNumber}</span>
                    </div>
                  )}
                  {b.shebaNumber && (
                    <div className="flex justify-between text-slate-400">
                      <span>شماره شبا:</span>
                      <span className="font-mono text-[11px] text-slate-300">{b.shebaNumber}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>صاحب حساب:</span>
                    <span className="text-slate-300">{b.accountHolder}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500">موجودی فعلی حساب:</div>
                    <div className="text-base font-black text-amber-400 font-mono">
                      {formatCurrency(b.balance)} <span className="text-[10px] font-normal text-slate-400">{currencySymbol}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditBankModal(b)}
                      title="ویرایش حساب بانکی"
                      className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      onClick={() => setBankToDelete(b)}
                      title="حذف حساب بانکی"
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: POS Terminals */}
      {activeTab === 'pos' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">
              لیست دستگاه‌های کارتخوان و درگاه‌های POS
            </h3>
            <button
              onClick={openNewPosModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Plus size={15} />
              <span>افزودن دستگاه کارتخوان جدید</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {posTerminals.map(pos => (
              <div key={pos.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <CreditCard size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-100 text-xs">{pos.title}</div>
                      <div className="text-[10px] text-slate-500">{pos.model || 'مدل بیسیم'}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    متصل
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>شماره ترمینال (Terminal ID):</span>
                    <span className="font-mono text-slate-200 font-bold">{pos.terminalId}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>کد پذیرنده (Merchant ID):</span>
                    <span className="font-mono text-slate-300">{pos.merchantId}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>شرکت ارائه‌دهنده (PSP):</span>
                    <span className="text-amber-300 font-semibold">{pos.provider}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>حساب متصل برای واریز:</span>
                    <span className="text-slate-300 font-mono text-[11px]">{pos.bankName || 'بانک اصلی'}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500">حجم تراکنش ثبت‌شده:</div>
                    <div className="text-base font-black text-blue-400 font-mono">
                      {formatCurrency(pos.dailyTransactionVolume || 0)} <span className="text-[10px] font-normal text-slate-400">{currencyLabel}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditPosModal(pos)}
                      title="ویرایش کارتخوان"
                      className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      onClick={() => setPosToDelete(pos)}
                      title="حذف دستگاه کارتخوان"
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Cash Boxes */}
      {activeTab === 'cashbox' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">
              صندوق‌های دخل نقدی و گاوصندوق ریالی
            </h3>
            <button
              onClick={openNewCashboxModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Plus size={15} />
              <span>افزودن صندوق نقد جدید</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cashboxes.map(c => (
              <div key={c.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Wallet size={18} />
                    </div>
                    <div className="font-bold text-slate-100 text-xs">{c.name}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    فعال
                  </span>
                </div>

                <div className="text-xs text-slate-400">
                  موجودی اسکناس و نقدینگی در دخل فروشگاه
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500">موجودی فعلی نقد:</div>
                    <div className="text-lg font-black text-emerald-400 font-mono">
                      {formatCurrency(c.balance)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditCashboxModal(c)}
                      title="ویرایش صندوق نقد"
                      className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit3 size={15} />
                    </button>
                    {onDeleteCashBox && cashboxes.length > 1 && (
                      <button
                        onClick={() => setCashboxToDelete(c)}
                        title="حذف صندوق نقد"
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Internal Funds Transfer */}
      {activeTab === 'transfer' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-2xl mx-auto shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-slate-200 font-bold text-sm">
            <ArrowRightLeft className="text-amber-400" size={18} />
            <span>انتقال داخلی وجه بین حساب‌های بانکی و صندوق‌های نقد</span>
          </div>

          <form onSubmit={handleExecuteTransfer} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Source (From) */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="font-bold text-rose-400 flex items-center gap-1">
                  <ArrowUpRight size={14} />
                  <span>مبدأ انتقال (کسر وجه)</span>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">نوع حساب مبدأ:</label>
                  <select
                    value={transferFromType}
                    onChange={(e) => setTransferFromType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none"
                  >
                    <option value="bank">حساب بانکی</option>
                    <option value="cash">صندوق نقد / دخل</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">انتخاب حساب:</label>
                  <select
                    value={transferFromId}
                    onChange={(e) => setTransferFromId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none"
                  >
                    {transferFromType === 'bank'
                      ? bankAccounts.map(b => (
                          <option key={b.id} value={b.id}>{b.bankName} ({formatCurrency(b.balance)} {currencySymbol})</option>
                        ))
                      : cashboxes.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({formatCurrency(c.balance)} {currencySymbol})</option>
                        ))}
                  </select>
                </div>
              </div>

              {/* Destination (To) */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="font-bold text-emerald-400 flex items-center gap-1">
                  <ArrowDownLeft size={14} />
                  <span>مقصد انتقال (افزایش وجه)</span>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">نوع حساب مقصد:</label>
                  <select
                    value={transferToType}
                    onChange={(e) => setTransferToType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none"
                  >
                    <option value="bank">حساب بانکی</option>
                    <option value="cash">صندوق نقد / دخل</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">انتخاب حساب:</label>
                  <select
                    value={transferToId}
                    onChange={(e) => setTransferToId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none"
                  >
                    {transferToType === 'bank'
                      ? bankAccounts.map(b => (
                          <option key={b.id} value={b.id}>{b.bankName} ({formatCurrency(b.balance)} {currencySymbol})</option>
                        ))
                      : cashboxes.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({formatCurrency(c.balance)} {currencySymbol})</option>
                        ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                مبلغ انتقال ({currencyLabel}) *
              </label>
              <input
                type="number"
                value={transferAmount || ''}
                onChange={(e) => setTransferAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-amber-200 font-mono font-bold text-sm outline-none"
                placeholder={`مثال: ۵۰,۰۰۰,۰۰۰ ${currencyLabel}`}
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                شرح و بابت انتقال
              </label>
              <input
                type="text"
                value={transferDesc}
                onChange={(e) => setTransferDesc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none"
                placeholder="تغذیه دخل نقدی از حساب بانک ملی، تسویه کارتخوان..."
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md transition-all active:scale-95 text-xs cursor-pointer"
            >
              ثبت و اعمال انتقال وجه در حساب‌ها
            </button>
          </form>
        </div>
      )}

      {/* Modal: Add/Edit Bank */}
      {showAddBankModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4 text-xs animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Building2 size={18} className="text-amber-400" />
                <span>{editingBank ? 'ویرایش مشخصات حساب بانکی' : 'تعریف حساب بانکی جدید'}</span>
              </h3>
              <button onClick={() => setShowAddBankModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveBank} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">نام بانک</label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  >
                    <option value="بانک ملی ایران">بانک ملی ایران</option>
                    <option value="بانک ملت">بانک ملت</option>
                    <option value="بانک صادرات">بانک صادرات</option>
                    <option value="بانک تجارت">بانک تجارت</option>
                    <option value="بانک سپه">بانک سپه</option>
                    <option value="بانک سامان">بانک سامان</option>
                    <option value="بانک پاسارگاد">بانک پاسارگاد</option>
                    <option value="بانک آینده">بانک آینده</option>
                    <option value="بانک پارسیان">بانک پارسیان</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">نام شعبه</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                    placeholder="شعبه بازار تهران"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">شماره حساب *</label>
                  <input
                    type="text"
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    placeholder="010..."
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">شماره ۱۶ رقمی کارت</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    placeholder="6037-99..."
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">شماره شبا (IR)</label>
                  <input
                    type="text"
                    value={shebaNumber}
                    onChange={(e) => setShebaNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    placeholder="IR1201700000000..."
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">صاحب حساب</label>
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">موجودی حساب ({currencyLabel})</label>
                  <input
                    type="number"
                    value={bankBalance || ''}
                    onChange={(e) => setBankBalance(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddBankModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center gap-1"
                >
                  <Check size={14} />
                  <span>{editingBank ? 'بروزرسانی حساب' : 'ذخیره حساب بانکی'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit POS */}
      {showAddPosModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4 text-xs animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <CreditCard size={18} className="text-amber-400" />
                <span>{editingPos ? 'ویرایش دستگاه کارتخوان' : 'تعریف دستگاه کارتخوان جدید (POS)'}</span>
              </h3>
              <button onClick={() => setShowAddPosModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePos} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">عنوان کارتخوان *</label>
                  <input
                    type="text"
                    required
                    value={posTitle}
                    onChange={(e) => setPosTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                    placeholder="کارتخوان پیشخوان ۱، پوز سیار ویترین..."
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">شماره ترمینال (Terminal ID) *</label>
                  <input
                    type="text"
                    required
                    value={terminalId}
                    onChange={(e) => setTerminalId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    placeholder="98231045"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">کد پذیرنده (Merchant ID)</label>
                  <input
                    type="text"
                    value={merchantId}
                    onChange={(e) => setMerchantId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    placeholder="MER-884102"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">شرکت ارائه‌دهنده (PSP)</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  >
                    <option value="به‌پرداخت ملت (Mellat)">به‌پرداخت ملت (Mellat)</option>
                    <option value="آپ / آسان پرداخت (AsanPardakht)">آپ / آسان پرداخت (AsanPardakht)</option>
                    <option value="سامان کیش (SEP)">سامان کیش (SEP)</option>
                    <option value="سپهر صادرات (Sepehr)">سپهر صادرات (Sepehr)</option>
                    <option value="پاسارگاد (PEP)">پاسارگاد (PEP)</option>
                    <option value="ایران کیش (IKC)">ایران کیش (IKC)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">حساب بانکی متصل جهت واریز</label>
                  <select
                    value={posBankId}
                    onChange={(e) => setPosBankId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  >
                    {bankAccounts.map(b => (
                      <option key={b.id} value={b.id}>{b.bankName} - {b.accountNumber}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddPosModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center gap-1"
                >
                  <Check size={14} />
                  <span>{editingPos ? 'بروزرسانی کارتخوان' : 'ذخیره دستگاه کارتخوان'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Cashbox */}
      {showAddCashModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4 text-xs animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Wallet size={18} className="text-emerald-400" />
                <span>{editingCashbox ? 'ویرایش صندوق نقد' : 'تعریف صندوق نقد جدید'}</span>
              </h3>
              <button onClick={() => setShowAddCashModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCashbox} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">نام صندوق دخل *</label>
                <input
                  type="text"
                  required
                  value={cashboxName}
                  onChange={(e) => setCashboxName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  placeholder="صندوق دخل پیشخوان ۲، صندوق گاوصندوق اصلی..."
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">موجودی نقد ({currencyLabel})</label>
                <input
                  type="number"
                  value={cashboxBalance || ''}
                  onChange={(e) => setCashboxBalance(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                  placeholder="0"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddCashModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md flex items-center gap-1"
                >
                  <Check size={14} />
                  <span>{editingCashbox ? 'بروزرسانی صندوق' : 'ذخیره صندوق نقد'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Bank Account Modal */}
      {bankToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-rose-900/60 w-full max-w-sm rounded-2xl shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-800 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">تأیید حذف حساب بانکی</h3>
                <p className="text-[11px] text-slate-400">این عملیات قابل بازگشت نیست.</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
              <div>نام بانک: <strong className="text-amber-300">{bankToDelete.bankName}</strong></div>
              <div>شماره حساب: <span className="font-mono text-slate-300">{bankToDelete.accountNumber}</span></div>
              <div>موجودی: <span className="font-mono text-amber-400 font-bold">{formatCurrency(bankToDelete.balance)} {currencyLabel}</span></div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setBankToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteBankAccount(bankToDelete.id);
                  setBankToDelete(null);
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

      {/* Delete POS Terminal Modal */}
      {posToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-rose-900/60 w-full max-w-sm rounded-2xl shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-800 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">تأیید حذف دستگاه کارتخوان</h3>
                <p className="text-[11px] text-slate-400">این عملیات قابل بازگشت نیست.</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
              <div>عنوان دستگاه: <strong className="text-amber-300">{posToDelete.title}</strong></div>
              <div>شماره ترمینال: <span className="font-mono text-slate-300">{posToDelete.terminalId}</span></div>
              <div>شرکت ارائه‌دهنده: <span className="text-slate-400">{posToDelete.provider}</span></div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPosToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePosTerminal(posToDelete.id);
                  setPosToDelete(null);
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

      {/* Delete CashBox Modal */}
      {cashboxToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-rose-900/60 w-full max-w-sm rounded-2xl shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-800 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">تأیید حذف صندوق نقد</h3>
                <p className="text-[11px] text-slate-400">این عملیات قابل بازگشت نیست.</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
              <div>نام صندوق: <strong className="text-amber-300">{cashboxToDelete.name}</strong></div>
              <div>موجودی فعلی: <span className="font-mono text-emerald-400 font-bold">{formatCurrency(cashboxToDelete.balance)} {currencyLabel}</span></div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCashboxToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteCashBox) onDeleteCashBox(cashboxToDelete.id);
                  setCashboxToDelete(null);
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
    </div>
  );
};
