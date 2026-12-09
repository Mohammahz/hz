import React, { useState, useEffect } from 'react';
import { 
  X, User, Phone, MapPin, CreditCard, ShieldCheck, Building2, 
  Tag, Calendar, Coins, Sparkles, Scale, Info, Check, Save 
} from 'lucide-react';
import { Contact, ContactType, ContactCreditStatus } from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { numberToPersianWords } from '../utils/numberToPersianWords';

interface ContactFormModalProps {
  isOpen: boolean;
  contact: Contact | null;
  onClose: () => void;
  onSave: (contact: Contact) => void;
}

export const ContactFormModal: React.FC<ContactFormModalProps> = ({
  isOpen,
  contact,
  onClose,
  onSave,
}) => {
  const { currencyLabel } = useCurrency();

  const [activeTab, setActiveTab] = useState<'basic' | 'banking' | 'credit' | 'initial_balance'>('basic');
  const [formData, setFormData] = useState<Partial<Contact>>({
    name: '',
    companyName: '',
    code: '',
    type: 'customer',
    roleTitle: '',
    phone: '',
    nationalCode: '',
    economicCode: '',
    city: '',
    address: '',
    bankName: '',
    cardOrIbanNumber: '',
    creditStatus: 'normal',
    creditLimitRial: 50000000,
    creditLimitGold750: 20.000,
    paymentDeadlineDays: 30,
    rialBalance: 0,
    goldBalance750: 0,
    birthDate: '',
    tags: [],
    notes: '',
  });

  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (contact) {
      setFormData({ ...contact });
    } else {
      setFormData({
        id: `cont-${Date.now()}`,
        code: `CUST-${Math.floor(100 + Math.random() * 900)}`,
        name: '',
        companyName: '',
        type: 'customer',
        roleTitle: '',
        phone: '',
        nationalCode: '',
        economicCode: '',
        city: 'تهران',
        address: '',
        bankName: '',
        cardOrIbanNumber: '',
        creditStatus: 'normal',
        creditLimitRial: 50000000,
        creditLimitGold750: 20.000,
        paymentDeadlineDays: 30,
        rialBalance: 0,
        goldBalance750: 0,
        totalPurchases: 0,
        totalSales: 0,
        birthDate: '',
        tags: ['مشتری جدید'],
        notes: '',
        createdAt: new Date().toLocaleDateString('fa-IR'),
      });
    }
  }, [contact, isOpen]);

  if (!isOpen) return null;

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const currentTags = formData.tags || [];
    if (!currentTags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...currentTags, tagInput.trim()] });
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: (formData.tags || []).filter(t => t !== tagToRemove),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    const contactToSave: Contact = {
      id: formData.id || `cont-${Date.now()}`,
      code: formData.code || `CUST-${Date.now().toString().slice(-4)}`,
      name: formData.name.trim(),
      companyName: formData.companyName?.trim() || undefined,
      type: formData.type || 'customer',
      roleTitle: formData.roleTitle?.trim() || undefined,
      phone: formData.phone?.trim() || '',
      nationalCode: formData.nationalCode?.trim() || undefined,
      economicCode: formData.economicCode?.trim() || undefined,
      city: formData.city?.trim() || undefined,
      address: formData.address?.trim() || undefined,
      bankName: formData.bankName?.trim() || undefined,
      cardOrIbanNumber: formData.cardOrIbanNumber?.trim() || undefined,
      creditStatus: formData.creditStatus || 'normal',
      creditLimitRial: Number(formData.creditLimitRial) || 0,
      creditLimitGold750: Number(formData.creditLimitGold750) || 0,
      paymentDeadlineDays: Number(formData.paymentDeadlineDays) || 30,
      rialBalance: Number(formData.rialBalance) || 0,
      goldBalance750: Number(formData.goldBalance750) || 0,
      totalPurchases: Number(formData.totalPurchases) || 0,
      totalSales: Number(formData.totalSales) || 0,
      birthDate: formData.birthDate || undefined,
      tags: formData.tags || [],
      notes: formData.notes?.trim() || undefined,
      createdAt: formData.createdAt || new Date().toLocaleDateString('fa-IR'),
      updatedAt: new Date().toLocaleDateString('fa-IR'),
    };

    onSave(contactToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-5 select-none">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <User size={18} />
            <span>{contact ? `ویرایش اطلاعات طرف‌حساب: ${contact.name}` : 'تعریف شخص / همکار / مشتری جدید'}</span>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex items-center px-6 bg-slate-950/60 border-b border-slate-800 gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('basic')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'basic' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <User size={14} />
            <span>مشخصات هویتی و اصناف</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('banking')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'banking' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <CreditCard size={14} />
            <span>مشخصات بانکی و تماس</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('credit')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'credit' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck size={14} />
            <span>سقف اعتبار و رتبه ریسک</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('initial_balance')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'initial_balance' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Coins size={14} />
            <span>مانده اول دوره و یادداشت</span>
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
            
            {/* TAB 1: BASIC INFORMATION */}
            {activeTab === 'basic' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">
                      نام و نام خانوادگی طرف‌حساب <span className="text-rose-500">*</span>:
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="مثال: حاج محمد رضایی / دکتر علیرضا افشار"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">نام فروشگاه / بنکداری / شرکت:</label>
                    <input
                      type="text"
                      value={formData.companyName || ''}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      placeholder="مثال: بازرگانی طلای مظفری (اختیاری)"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">نقش و رسته صنفی:</label>
                    <select
                      value={formData.type || 'customer'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as ContactType })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-bold focus:outline-none focus:border-amber-500"
                    >
                      <option value="customer">مشتری خریدار طلا و جواهر</option>
                      <option value="partner">همکار / بنکدار بازار</option>
                      <option value="supplier">تأمین‌کننده شمش و طلای آبشده</option>
                      <option value="workshop">کارگاه طلاسازی و ریخته‌گری</option>
                      <option value="wholesaler">کیفی / ویزیتور طلا</option>
                      <option value="staff">پرسنل و کادر فروشگاه</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">عنوان یا سمت تخصصی:</label>
                    <input
                      type="text"
                      value={formData.roleTitle || ''}
                      onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
                      placeholder="مثال: بنکدار النگو / مخراجکار / مشتری VIP"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">کد اختصاصی حسابداری:</label>
                    <input
                      type="text"
                      value={formData.code || ''}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      placeholder="CUST-101"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500 text-left dir-ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">کد ملی / شناسه ملی:</label>
                    <input
                      type="text"
                      value={formData.nationalCode || ''}
                      onChange={(e) => setFormData({ ...formData, nationalCode: e.target.value })}
                      placeholder="۰۰۷۸۴۵۶۱۲۳"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500 text-left dir-ltr"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">کد اقتصادی (اختیاری):</label>
                    <input
                      type="text"
                      value={formData.economicCode || ''}
                      onChange={(e) => setFormData({ ...formData, economicCode: e.target.value })}
                      placeholder="۴۱۱۳۵۴۸۹۷۱۲۳"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500 text-left dir-ltr"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BANKING & CONTACT INFO */}
            {activeTab === 'banking' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">
                      شماره همراه / واتساپ <span className="text-rose-500">*</span>:
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="۰۹۱۲۱۱۱۲۲۳۳"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500 text-left dir-ltr"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">شهر / استان:</label>
                    <input
                      type="text"
                      value={formData.city || ''}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="مثال: تهران / یزد / اصفهان / مشهد"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">شماره کارت بانکی یا شبا (IBAN):</label>
                    <input
                      type="text"
                      value={formData.cardOrIbanNumber || ''}
                      onChange={(e) => setFormData({ ...formData, cardOrIbanNumber: e.target.value })}
                      placeholder="۶۰۳۷۹۹۷۱۸۸۹۹۲۲۱۱ یا IR..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500 text-left dir-ltr"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">نام بانک:</label>
                    <input
                      type="text"
                      value={formData.bankName || ''}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      placeholder="مثال: بانک ملت / صادرات بازار"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">آدرس پستی کامل و محل فعالیت:</label>
                  <textarea
                    rows={2}
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="تهران، سبزه میدان، سرای فردوس، پلاک..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-amber-500 resize-none"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: CREDIT LIMITS & RISK */}
            {activeTab === 'credit' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">سقف اعتبار ریالی ({currencyLabel}):</label>
                    <input
                      type="number"
                      step={1000000}
                      value={formData.creditLimitRial || ''}
                      onChange={(e) => setFormData({ ...formData, creditLimitRial: Number(e.target.value) })}
                      placeholder="۵۰,۰۰۰,۰۰۰"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                    {formData.creditLimitRial ? (
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {numberToPersianWords(formData.creditLimitRial)} {currencyLabel}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">سقف اعتبار وزنی طلا (گرم ۱۸ عیار):</label>
                    <input
                      type="number"
                      step={0.1}
                      value={formData.creditLimitGold750 || ''}
                      onChange={(e) => setFormData({ ...formData, creditLimitGold750: Number(e.target.value) })}
                      placeholder="۲۰.۰۰۰"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">رتبه و وضعیت اعتباری:</label>
                    <select
                      value={formData.creditStatus || 'normal'}
                      onChange={(e) => setFormData({ ...formData, creditStatus: e.target.value as ContactCreditStatus })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-bold focus:outline-none focus:border-amber-500"
                    >
                      <option value="gold_verified">اعتبار طلایی ویژه (VIP) - بدون محدودیت</option>
                      <option value="trusted">بسیار خوش‌حساب و مطمئن</option>
                      <option value="normal">عادی و استاندارد</option>
                      <option value="caution">نیازمند بررسی و احتیاط در اعطای نسیه</option>
                      <option value="blocked">مسدود و ممنوع‌المعامله اعتباری</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">مهلت تسویه بدهی (روز):</label>
                    <input
                      type="number"
                      value={formData.paymentDeadlineDays || 30}
                      onChange={(e) => setFormData({ ...formData, paymentDeadlineDays: Number(e.target.value) })}
                      placeholder="۳۰"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: INITIAL BALANCE & TAGS */}
            {activeTab === 'initial_balance' && (
              <div className="space-y-4">
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-2.5 text-amber-300 text-xs">
                  <Info size={16} className="shrink-0 mt-0.5" />
                  <span>
                    مانده اول دوره را فقط در زمان انتقال حساب‌ها یا شروع کار ثبت کنید. (عدد مثبت به معنای طلبکار بودن شخص از شما و عدد منفی به معنای بدهکار بودن شخص به شماست).
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">
                      مانده ریالی اول دوره ({currencyLabel}):
                    </label>
                    <input
                      type="number"
                      value={formData.rialBalance || 0}
                      onChange={(e) => setFormData({ ...formData, rialBalance: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                    <div className="text-[10px] text-slate-400 mt-1">
                      {formData.rialBalance && formData.rialBalance < 0
                        ? `بدهکار: ${Math.abs(formData.rialBalance).toLocaleString()} تومان`
                        : formData.rialBalance && formData.rialBalance > 0
                        ? `طلبکار: ${formData.rialBalance.toLocaleString()} تومان`
                        : 'بی‌حساب / تسویه'}
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">
                      مانده طلایی اول دوره (گرم ۷۵۰):
                    </label>
                    <input
                      type="number"
                      step={0.001}
                      value={formData.goldBalance750 || 0}
                      onChange={(e) => setFormData({ ...formData, goldBalance750: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                    <div className="text-[10px] text-slate-400 mt-1">
                      {formData.goldBalance750 && formData.goldBalance750 < 0
                        ? `بدهکار طلا: ${Math.abs(formData.goldBalance750)} گرم`
                        : formData.goldBalance750 && formData.goldBalance750 > 0
                        ? `طلبکار طلا: ${formData.goldBalance750} گرم`
                        : 'بی‌حساب طلایی'}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">برچسب‌ها و دسته‌بندی‌های سریع:</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="برچسب جدید بنویسید و اینتر بزنید..."
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-colors"
                    >
                      افزودن برچسب
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {(formData.tags || []).map((tag, idx) => (
                      <span key={idx} className="bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-amber-400 text-xs flex items-center gap-1">
                        <span>{tag}</span>
                        <button type="button" onClick={() => handleRemoveTag(tag)} className="text-slate-500 hover:text-rose-400">
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">یادداشت و توضیحات پرونده:</label>
                  <textarea
                    rows={3}
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="توضیحات تکمیلی، شرایط تسویه توافقی، معرفی‌کننده و..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-amber-500 resize-none"
                  />
                </div>
              </div>
            )}

          </div>

          {/* Footer Controls */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
            <div className="text-[11px] text-slate-500">
              * فیلدهای ستاره‌دار الزامی هستند.
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold transition-colors cursor-pointer"
              >
                انصراف
              </button>

              <button
                type="submit"
                className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Save size={16} />
                <span>{contact ? 'ذخیره تغییرات' : 'ثبت نهایی شخص'}</span>
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};
