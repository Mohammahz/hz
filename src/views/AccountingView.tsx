import React, { useState } from 'react';
import { 
  BookOpen, Plus, Search, CheckCircle2, 
  FileText, Layers, TrendingUp, X, Scale,
  Edit3, Trash2, AlertTriangle, Check, ArrowLeftRight,
  Flame, Coins
} from 'lucide-react';
import { AccountingDocument, AccountingEntry, Contact, Product, BankAccount, CashBox } from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { WholesaleBarterTab } from '../components/wholesale/WholesaleBarterTab';
import { AssayMeltedGoldTab } from '../components/wholesale/AssayMeltedGoldTab';
import { StockGainLossTab } from '../components/wholesale/StockGainLossTab';

interface AccountingViewProps {
  documents: AccountingDocument[];
  contacts?: Contact[];
  products?: Product[];
  bankAccounts?: BankAccount[];
  cashboxes?: CashBox[];
  goldRate18k?: number;
  onSaveDocument: (doc: AccountingDocument) => void;
  onDeleteDocument?: (id: string) => void;
  onSaveContact?: (contact: Contact) => void;
}

export const AccountingView: React.FC<AccountingViewProps> = ({
  documents,
  contacts = [],
  products = [],
  bankAccounts = [],
  cashboxes = [],
  goldRate18k = 19000000,
  onSaveDocument,
  onDeleteDocument,
  onSaveContact = () => {},
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [activeTab, setActiveTab] = useState<'journal' | 'wholesale_barter' | 'assay_melted' | 'stock_gain_loss' | 'chart_of_accounts'>('journal');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingDoc, setEditingDoc] = useState<AccountingDocument | null>(null);
  const [docToDelete, setDocToDelete] = useState<AccountingDocument | null>(null);

  // Manual document creation / edit state
  const [docDescription, setDocDescription] = useState<string>('');
  const [entries, setEntries] = useState<AccountingEntry[]>([
    { id: '1', accountCode: '101', accountTitle: 'صندوق نقدی', debtor: 0, creditor: 0, description: '' },
    { id: '2', accountCode: '401', accountTitle: 'درآمد فروش طلا', debtor: 0, creditor: 0, description: '' },
  ]);

  const totalDebtor = entries.reduce((s, e) => s + Number(e.debtor || 0), 0);
  const totalCreditor = entries.reduce((s, e) => s + Number(e.creditor || 0), 0);
  const isBalanced = totalDebtor === totalCreditor && totalDebtor > 0;

  const openNewDocModal = () => {
    setEditingDoc(null);
    setDocDescription('');
    setEntries([
      { id: '1', accountCode: '101', accountTitle: 'صندوق نقدی', debtor: 0, creditor: 0, description: '' },
      { id: '2', accountCode: '401', accountTitle: 'درآمد فروش طلا', debtor: 0, creditor: 0, description: '' },
    ]);
    setIsModalOpen(true);
  };

  const openEditDocModal = (doc: AccountingDocument) => {
    setEditingDoc(doc);
    setDocDescription(doc.description);
    setEntries(doc.entries.map((e, idx) => ({ ...e, id: e.id || String(idx + 1) })));
    setIsModalOpen(true);
  };

  const handleAddEntryRow = () => {
    setEntries([
      ...entries,
      {
        id: Date.now().toString(),
        accountCode: '102',
        accountTitle: 'بانک و کارتخوان',
        debtor: 0,
        creditor: 0,
        description: '',
      },
    ]);
  };

  const handleRemoveEntryRow = (index: number) => {
    if (entries.length <= 2) return;
    setEntries(entries.filter((_, i) => i !== index));
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) {
      return;
    }

    const now = new Date();
    if (editingDoc) {
      const updated: AccountingDocument = {
        ...editingDoc,
        description: docDescription.trim() || 'سند دستی عمومی',
        entries,
        totalDebtor,
        totalCreditor,
        isBalanced: true,
      };
      onSaveDocument(updated);
    } else {
      const newDoc: AccountingDocument = {
        id: `doc-${Date.now()}`,
        documentNumber: `ACC-${Date.now().toString().slice(-4)}`,
        date: now.toLocaleDateString('fa-IR'),
        description: docDescription.trim() || 'سند دستی عمومی',
        entries,
        totalDebtor,
        totalCreditor,
        isBalanced: true,
        createdAt: now.toISOString(),
        creator: 'محمدمهدی حاجی‌زاده',
      };
      onSaveDocument(newDoc);
    }

    setIsModalOpen(false);
    setEditingDoc(null);
    setDocDescription('');
  };

  const filteredDocs = documents.filter(d => 
    String(d.documentNumber).toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="text-amber-400" size={20} />
            <span>حسابداری تخصصی، بنکداری و اسناد مالی طلا</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            مدیریت حساب دوگانه وزنی و ریالی بنکداران، طلای آب‌شده انگ‌دار و اسناد تراز مالی
          </p>
        </div>

        <button
          onClick={openNewDocModal}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
        >
          <Plus size={16} />
          <span>ثبت سند حسابداری دستی</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3 text-xs">
        <button
          onClick={() => setActiveTab('journal')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer ${
            activeTab === 'journal'
              ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <FileText size={15} />
          <span>دفتر روزنامه اسناد ({documents.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('wholesale_barter')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer ${
            activeTab === 'wholesale_barter'
              ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <ArrowLeftRight size={15} />
          <span>تهاتر و بنکداری طلا (وزنی و ریالی)</span>
        </button>

        <button
          onClick={() => setActiveTab('assay_melted')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer ${
            activeTab === 'assay_melted'
              ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Flame size={15} />
          <span>طلای آب‌شده و ری‌گیری (انگ‌دار)</span>
        </button>

        <button
          onClick={() => setActiveTab('stock_gain_loss')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer ${
            activeTab === 'stock_gain_loss'
              ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <TrendingUp size={15} />
          <span>سود/زیان نوسان مظنه طلا (تجدید ارزیابی)</span>
        </button>

        <button
          onClick={() => setActiveTab('chart_of_accounts')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer ${
            activeTab === 'chart_of_accounts'
              ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Layers size={15} />
          <span>سرفصل‌ها و کدینگ</span>
        </button>
      </div>

      {/* Tab 2: Wholesale Barter */}
      {activeTab === 'wholesale_barter' && (
        <WholesaleBarterTab
          contacts={contacts}
          bankAccounts={bankAccounts}
          cashboxes={cashboxes}
          goldRate18k={goldRate18k}
          onSaveContact={onSaveContact}
          onAddAccountingDoc={onSaveDocument}
        />
      )}

      {/* Tab 3: Assay Melted Gold */}
      {activeTab === 'assay_melted' && (
        <AssayMeltedGoldTab goldRate18k={goldRate18k} />
      )}

      {/* Tab 4: Stock Gain/Loss */}
      {activeTab === 'stock_gain_loss' && (
        <StockGainLossTab
          products={products}
          goldRate18k={goldRate18k}
          onSaveAccountingDoc={onSaveDocument}
        />
      )}

      {/* Tab 1: Journal */}
      {activeTab === 'journal' && (
        <div className="space-y-4">
          <div className="relative">
            <Search size={15} className="absolute right-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="جستجو در شماره سند یا شرح سند..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-4">
            {filteredDocs.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-xs">
                سندی با این مشخصات یافت نشد.
              </div>
            ) : (
              filteredDocs.map((doc) => (
                <div key={doc.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-400 text-xs bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                        {doc.documentNumber}
                      </span>
                      <span className="text-xs font-bold text-slate-200">{doc.description}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                      <span>تاریخ: {doc.date}</span>
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 size={13} />
                        تراز شده ({formatCurrency(doc.totalDebtor)} {currencySymbol})
                      </span>
                      <div className="flex items-center gap-1 border-r border-slate-800 pr-2 mr-1">
                        <button
                          onClick={() => openEditDocModal(doc)}
                          title="ویرایش سند"
                          className="p-1 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                        >
                          <Edit3 size={14} />
                        </button>
                        {onDeleteDocument && (
                          <button
                            onClick={() => setDocToDelete(doc)}
                            title="حذف سند حسابداری"
                            className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Entry Rows */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right border-collapse">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-800/40 text-[11px]">
                          <th className="pb-1.5 w-16">کد حساب</th>
                          <th className="pb-1.5">عنوان سرفصل</th>
                          <th className="pb-1.5">شرح آرتیکل</th>
                          <th className="pb-1.5 text-center">وزن طلا (گرم)</th>
                          <th className="pb-1.5 text-left text-rose-400">بدهکار ({currencyLabel})</th>
                          <th className="pb-1.5 text-left text-emerald-400">بستانکار ({currencyLabel})</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {doc.entries.map((entry, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/20">
                            <td className="py-1.5 font-mono text-slate-400">{entry.accountCode}</td>
                            <td className="py-1.5 font-medium text-slate-200">{entry.accountTitle}</td>
                            <td className="py-1.5 text-slate-400">{entry.description || '-'}</td>
                            <td className="py-1.5 text-center font-mono text-amber-400">
                              {entry.goldWeight ? `${entry.goldWeight.toFixed(3)}g` : '-'}
                            </td>
                            <td className="py-1.5 text-left font-mono font-bold text-slate-200">
                              {entry.debtor > 0 ? formatCurrency(entry.debtor) : '-'}
                            </td>
                            <td className="py-1.5 text-left font-mono font-bold text-slate-200">
                              {entry.creditor > 0 ? formatCurrency(entry.creditor) : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Chart of Accounts */}
      {activeTab === 'chart_of_accounts' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
            ساختار سرفصل‌های کل و معین زرگری
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="font-bold text-slate-200 border-b border-slate-800 pb-1.5 text-emerald-400">
                ۱. دارایی‌های جاری
              </div>
              <ul className="space-y-1.5 text-slate-400 font-mono">
                <li>۱۰۱ - صندوق‌های نقدی پیشخوان و گاوصندوق</li>
                <li>۱۰۲ - موجودی بانک‌ها و کارتخوان‌های پوز</li>
                <li>۱۰۳ - اسناد دریافتنی (چک‌های صیادی نزد صندوق)</li>
                <li>۱۰۴ - حساب‌های دریافتنی تجاری (بدهکاران طلا و ریال)</li>
                <li>۱۰۵ - موجودی کالای طلا و مسکوکات در ویترین</li>
                <li>۱۰۶ - موجودی طلای آب‌شده و شمش</li>
                <li>۱۰۷ - طلای امانی نزد کارگاه‌ها و مخراجی‌ها</li>
              </ul>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="font-bold text-slate-200 border-b border-slate-800 pb-1.5 text-blue-400">
                ۲. بدهی‌ها و حقوق صاحبان سهام
              </div>
              <ul className="space-y-1.5 text-slate-400 font-mono">
                <li>۲۰۱ - حساب‌های پرداختنی تجاری (طلبکاران و بنکداران)</li>
                <li>۲۰۲ - اسناد پرداختنی (چک‌های صادره)</li>
                <li>۲۰۳ - مالیات بر ارزش افزوده پرداختنی</li>
                <li>۳۰۱ - سرمایه اولیه فروشگاه و شرکا</li>
                <li>۴۰۱ - درآمد حاصل از فروش طلا و سود قانونی (۷٪)</li>
                <li>۴۰۲ - درآمد اجرت ساخت طلا</li>
                <li>۵۰۱ - هزینه‌های عمومی و اداری طلافروشی</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Manual Voucher Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-amber-400">
                {editingDoc ? 'ویرایش سند حسابداری' : 'ثبت سند حسابداری دستی دوبل'}
              </span>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveDoc} className="p-5 space-y-4 text-xs">
              <div>
                <label className="text-slate-400 mb-1 block">شرح کلی سند:</label>
                <input
                  type="text"
                  required
                  value={docDescription}
                  onChange={(e) => setDocDescription(e.target.value)}
                  placeholder="مثلا پرداخت هزینه اجاره فروشگاه یا برداشت شریک..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-bold">سطرهای سند (آرتیکل‌ها)</span>
                  <button
                    type="button"
                    onClick={handleAddEntryRow}
                    className="text-amber-400 hover:underline text-[11px] cursor-pointer"
                  >
                    + افزودن ردیف جدید
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {entries.map((entry, idx) => (
                    <div key={entry.id || idx} className="grid grid-cols-12 gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 items-center">
                      <div className="col-span-3">
                        <input
                          type="text"
                          placeholder="کد/عنوان حساب"
                          value={entry.accountTitle}
                          onChange={(e) => {
                            const copy = [...entries];
                            copy[idx].accountTitle = e.target.value;
                            setEntries(copy);
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-[11px] outline-none"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="text"
                          placeholder="شرح ردیف"
                          value={entry.description}
                          onChange={(e) => {
                            const copy = [...entries];
                            copy[idx].description = e.target.value;
                            setEntries(copy);
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-[11px] outline-none"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          placeholder="بدهکار"
                          value={entry.debtor || ''}
                          onChange={(e) => {
                            const copy = [...entries];
                            copy[idx].debtor = Number(e.target.value);
                            setEntries(copy);
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 font-mono text-slate-200 text-[11px] outline-none"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          placeholder="بستانکار"
                          value={entry.creditor || ''}
                          onChange={(e) => {
                            const copy = [...entries];
                            copy[idx].creditor = Number(e.target.value);
                            setEntries(copy);
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 font-mono text-slate-200 text-[11px] outline-none"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        {entries.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveEntryRow(idx)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Balance Verification */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-slate-400 font-sans">جمع بدهکار: </span>
                  <span className="text-slate-200 font-bold">{formatCurrency(totalDebtor)} {currencySymbol}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">جمع بستانکار: </span>
                  <span className="text-slate-200 font-bold">{formatCurrency(totalCreditor)} {currencySymbol}</span>
                </div>
                <div>
                  <span className={`font-bold font-sans ${isBalanced ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isBalanced ? '✓ تراز است' : '✕ سند تراز نیست'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={!isBalanced}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold rounded-xl shadow-md flex items-center gap-1"
                >
                  <Check size={14} />
                  <span>{editingDoc ? 'بروزرسانی سند' : 'ثبت قطعی سند'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Accounting Document Modal */}
      {docToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-rose-900/60 w-full max-w-sm rounded-2xl shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-800 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">تأیید حذف سند حسابداری</h3>
                <p className="text-[11px] text-slate-400">این عملیات قابل بازگشت نیست.</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
              <div>شماره سند: <strong className="text-amber-300">{docToDelete.documentNumber}</strong></div>
              <div>شرح سند: <span className="text-slate-300">{docToDelete.description}</span></div>
              <div>مبلغ تراز: <span className="font-mono text-amber-400 font-bold">{formatCurrency(docToDelete.totalDebtor)} {currencyLabel}</span></div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDocToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteDocument) onDeleteDocument(docToDelete.id);
                  setDocToDelete(null);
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
