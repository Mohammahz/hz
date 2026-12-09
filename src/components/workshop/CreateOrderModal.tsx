import React, { useState, useEffect } from 'react';
import { 
  X, Plus, Hammer, User, Phone, Gem, 
  Scale, Calendar, DollarSign, Sparkles, Image, Tag
} from 'lucide-react';
import { WorkshopOrder, Contact } from '../../types';
import { convertTo750Weight } from '../../services/purityService';
import { useCurrency } from '../../utils/currencyHelper';

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (order: WorkshopOrder) => void;
  editingOrder: WorkshopOrder | null;
  contacts: Contact[];
  goldRate18k: number;
  initialWorkshopId?: string;
  initialWorkshopName?: string;
}

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingOrder,
  contacts,
  goldRate18k,
  initialWorkshopId,
  initialWorkshopName,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol, fromToman } = useCurrency();

  // Mode: customer order vs workshop stock order
  const [orderClientType, setOrderClientType] = useState<'customer' | 'workshop_internal'>('customer');

  // Customer order fields
  const [customerContactId, setCustomerContactId] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [jewelryCategory, setJewelryCategory] = useState<string>('ring');
  const [ringSize, setRingSize] = useState<string>('');
  const [estimatedFinalWeight, setEstimatedFinalWeight] = useState<number>(8.500);
  const [customerDepositCash, setCustomerDepositCash] = useState<number>(10000000);
  const [customerDepositGoldWeight, setCustomerDepositGoldWeight] = useState<number>(0);
  const [customerDepositGoldPurity, setCustomerDepositGoldPurity] = useState<number>(750);

  // Workshop fields
  const [workshopContactId, setWorkshopContactId] = useState<string>('');
  const [customWorkshopName, setCustomWorkshopName] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [orderType, setOrderType] = useState<'manufacturing' | 'setting' | 'repair_plating'>('manufacturing');
  const [initialRawGoldWeight, setInitialRawGoldWeight] = useState<number>(10.000);
  const [initialGoldPurity, setInitialGoldPurity] = useState<number>(750);
  const [sentStoneCount, setSentStoneCount] = useState<number>(0);
  const [sentStoneWeight, setSentStoneWeight] = useState<number>(0);
  const [wagePerGram, setWagePerGram] = useState<number>(350000);
  const [wageType, setWageType] = useState<'per_gram' | 'fixed_total'>('per_gram');
  const [expectedLossPercent, setExpectedLossPercent] = useState<number>(1.5);
  const [expectedDate, setExpectedDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [photoUrl, setPhotoUrl] = useState<string>('');

  const workshopContacts = contacts.filter(c => c.type === 'workshop' || c.type === 'partner');
  const customerContacts = contacts.filter(c => c.type === 'customer');

  useEffect(() => {
    if (editingOrder) {
      setOrderClientType(editingOrder.clientType || (editingOrder.customerName ? 'customer' : 'workshop_internal'));
      setCustomerContactId(editingOrder.customerContactId || '');
      setCustomerName(editingOrder.customerName || '');
      setCustomerPhone(editingOrder.customerPhone || '');
      setJewelryCategory(editingOrder.jewelryCategory || 'ring');
      setRingSize(editingOrder.ringSize || '');
      setEstimatedFinalWeight(editingOrder.estimatedFinalWeight || editingOrder.initialRawGoldWeight || 0);
      setCustomerDepositCash(editingOrder.customerDepositCash || 0);
      setCustomerDepositGoldWeight(editingOrder.customerDepositGoldWeight || 0);
      setCustomerDepositGoldPurity(editingOrder.customerDepositGoldPurity || 750);

      setWorkshopContactId(editingOrder.workshopId || '');
      setCustomWorkshopName(editingOrder.workshopName || '');
      setTitle(editingOrder.title);
      setOrderType(editingOrder.orderType || 'manufacturing');
      setInitialRawGoldWeight(editingOrder.initialRawGoldWeight);
      setInitialGoldPurity(editingOrder.initialGoldPurity || 750);
      setSentStoneCount(editingOrder.sentStoneCount || 0);
      setSentStoneWeight(editingOrder.sentStoneWeight || 0);
      setWagePerGram(editingOrder.wagePerGram || 350000);
      setWageType(editingOrder.wageType || 'per_gram');
      setExpectedLossPercent(editingOrder.expectedLossPercent || 1.5);
      setExpectedDate(editingOrder.expectedDeliveryDate);
      setNotes(editingOrder.notes || '');
      setPhotoUrl(editingOrder.photoUrl || '');
    } else {
      // Default reset
      setOrderClientType('customer');
      setCustomerContactId('');
      setCustomerName('');
      setCustomerPhone('');
      setJewelryCategory('ring');
      setRingSize('');
      setEstimatedFinalWeight(8.500);
      setCustomerDepositCash(0);
      setCustomerDepositGoldWeight(0);
      setCustomerDepositGoldPurity(750);

      setWorkshopContactId(initialWorkshopId || (workshopContacts.length > 0 ? workshopContacts[0].id : ''));
      setCustomWorkshopName(initialWorkshopName || '');
      setTitle('سفارش ساخت انگشتر تک‌تخمه');
      setOrderType('manufacturing');
      setInitialRawGoldWeight(10.000);
      setInitialGoldPurity(750);
      setSentStoneCount(0);
      setSentStoneWeight(0);
      setWagePerGram(350000);
      setWageType('per_gram');
      setExpectedLossPercent(1.5);
      const now = new Date();
      setExpectedDate(new Date(now.setDate(now.getDate() + 7)).toLocaleDateString('fa-IR'));
      setNotes('');
      setPhotoUrl('');
    }
  }, [editingOrder, isOpen, initialWorkshopId, initialWorkshopName]);

  if (!isOpen) return null;

  const handleCustomerSelect = (contactId: string) => {
    setCustomerContactId(contactId);
    const c = customerContacts.find(cust => cust.id === contactId);
    if (c) {
      setCustomerName(c.name);
      setCustomerPhone(c.phone || '');
    }
  };

  const handleWorkshopSelect = (wId: string) => {
    setWorkshopContactId(wId);
    const w = workshopContacts.find(ws => ws.id === wId);
    if (w) {
      setCustomWorkshopName(w.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let wsName = customWorkshopName.trim();
    if (workshopContactId) {
      const c = contacts.find(co => co.id === workshopContactId);
      if (c) wsName = c.name;
    }
    if (!wsName) wsName = 'کارگاه تخصصی طلا و جواهر';

    const eq750 = convertTo750Weight(initialRawGoldWeight, initialGoldPurity);
    const nowStr = new Date().toLocaleDateString('fa-IR');

    const totalWageEst = wageType === 'per_gram'
      ? (estimatedFinalWeight || initialRawGoldWeight) * wagePerGram
      : wagePerGram;

    const orderData: WorkshopOrder = {
      id: editingOrder ? editingOrder.id : `ord-${Date.now()}`,
      orderNumber: editingOrder ? editingOrder.orderNumber : `ORD-${Date.now().toString().slice(-5)}`,
      barcode: editingOrder?.barcode || `ORD${Date.now().toString().slice(-6)}`,
      clientType: orderClientType,
      customerContactId: customerContactId || undefined,
      customerName: orderClientType === 'customer' ? customerName.trim() : undefined,
      customerPhone: orderClientType === 'customer' ? customerPhone.trim() : undefined,
      customerDepositCash: orderClientType === 'customer' ? customerDepositCash : 0,
      customerDepositGoldWeight: orderClientType === 'customer' ? customerDepositGoldWeight : 0,
      customerDepositGoldPurity: orderClientType === 'customer' ? customerDepositGoldPurity : 750,
      estimatedFinalWeight: estimatedFinalWeight || initialRawGoldWeight,
      ringSize: ringSize.trim() || undefined,
      jewelryCategory,
      workflowStage: editingOrder?.workflowStage || 'registered',
      photoUrl: photoUrl.trim() || undefined,
      workshopId: workshopContactId || 'temp',
      workshopName: wsName,
      title: title.trim(),
      orderType,
      initialRawGoldWeight: initialRawGoldWeight || estimatedFinalWeight || 1,
      initialGoldPurity: initialGoldPurity || 750,
      equivalent750Sent: eq750,
      sentStoneCount,
      sentStoneWeight,
      wagePerGram,
      wageType,
      totalWage: editingOrder?.totalWage || totalWageEst,
      paidWageAmount: editingOrder?.paidWageAmount || 0,
      expectedLossPercent,
      status: editingOrder ? editingOrder.status : 'in_progress',
      orderDate: editingOrder ? editingOrder.orderDate : nowStr,
      expectedDeliveryDate: expectedDate || nowStr,
      finishedGoldWeight: editingOrder?.finishedGoldWeight || 0,
      finishedStoneWeight: editingOrder?.finishedStoneWeight || 0,
      goldLossWeight: editingOrder?.goldLossWeight || 0,
      isAddedToInventory: editingOrder?.isAddedToInventory || false,
      notes: notes.trim(),
    };

    onSave(orderData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 my-auto flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber-400" size={20} />
            <span className="text-sm font-bold text-slate-100">
              {editingOrder ? `ویرایش سفارش #${editingOrder.orderNumber}` : 'ثبت سفارش جدید ساخت و کارگاهی'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selection: Customer Order vs Internal Stock Order */}
        <div className="bg-slate-950/50 p-2 border-b border-slate-800 flex gap-2">
          <button
            type="button"
            onClick={() => setOrderClientType('customer')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              orderClientType === 'customer'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <User size={15} />
            <span>سفارش ساخت اختصاصی مشتری</span>
          </button>

          <button
            type="button"
            onClick={() => setOrderClientType('workshop_internal')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              orderClientType === 'workshop_internal'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Hammer size={15} />
            <span>سفارش تولید ویترین و بنکداری</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto">
          
          {/* Customer Section (if customer order) */}
          {orderClientType === 'customer' && (
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                <User size={14} />
                <span>مشخصات خریدار و سفارش‌دهنده:</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 mb-1 block">انتخاب از مشتریان:</label>
                  <select
                    value={customerContactId}
                    onChange={(e) => handleCustomerSelect(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  >
                    <option value="">+ مشتری جدید (تایپ دستی)</option>
                    {customerContacts.map(c => (
                      <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 mb-1 block">نام و نام خانوادگی مشتری:</label>
                  <input
                    type="text"
                    required={orderClientType === 'customer'}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثلا سرکار خانم سلیمانی"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-slate-400 mb-1 block">شماره همراه مشتری:</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="۰۹۱۲..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
                  />
                </div>
              </div>

              {/* Advances: Cash deposit & scrap gold deposit */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800/80">
                <div>
                  <label className="text-slate-400 mb-1 block">پیش‌دریافت بیعانه نقدی ({currencyLabel}):</label>
                  <input
                    type="number"
                    value={customerDepositCash || ''}
                    onChange={(e) => setCustomerDepositCash(Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-emerald-400 font-bold"
                  />
                </div>

                <div>
                  <label className="text-slate-400 mb-1 block">پیش‌دریافت طلای کهنه (گرم):</label>
                  <input
                    type="number"
                    step="0.001"
                    value={customerDepositGoldWeight || ''}
                    onChange={(e) => setCustomerDepositGoldWeight(Number(e.target.value))}
                    placeholder="0.000"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-amber-300 font-bold"
                  />
                </div>

                <div>
                  <label className="text-slate-400 mb-1 block">عیار طلای کهنه بیعانه:</label>
                  <input
                    type="number"
                    value={customerDepositGoldPurity}
                    onChange={(e) => setCustomerDepositGoldPurity(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                  />
                </div>
              </div>
            </div>
          )}

          {/* General Model & Specification */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
            <span className="font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Sparkles size={14} className="text-amber-400" />
              <span>مشخصات طرح، مدل و سایز زیورآلات:</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-slate-400 mb-1 block">عنوان و مدل سفارش:</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلا ساخت انگشتر سولیتر برلیان با چنگک ۶ تایی"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">دسته‌بندی کالا:</label>
                <select
                  value={jewelryCategory}
                  onChange={(e) => setJewelryCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  <option value="ring">انگشتر</option>
                  <option value="bracelet">دستبند</option>
                  <option value="necklace">گردنبند</option>
                  <option value="bangle">النگو</option>
                  <option value="earring">گوشواره</option>
                  <option value="set">سرویس و نیم‌ست</option>
                  <option value="pendant">مدال و پلاک</option>
                  <option value="coin_frame">قاب سکه</option>
                  <option value="jewelry">جواهر سنگ‌دار</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 mb-1 block">سایز انگشتر / طول زنجیر:</label>
                <input
                  type="text"
                  value={ringSize}
                  onChange={(e) => setRingSize(e.target.value)}
                  placeholder="مثلا سایز ۵۴ یا ۱۸ سانتی‌متر"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">وزن تقریبی محصول نهایی (گرم):</label>
                <input
                  type="number"
                  step="0.001"
                  value={estimatedFinalWeight || ''}
                  onChange={(e) => setEstimatedFinalWeight(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-amber-300 font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">موعد تحویل توافقی:</label>
                <input
                  type="text"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  placeholder="1403/12/25"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Workshop Assignment & Gold Dispatch */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
            <span className="font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Hammer size={14} className="text-amber-400" />
              <span>ارجاع به کارگاه و تخصیص طلای خام:</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 mb-1 block">کارگاه / استادکار مجری:</label>
                <select
                  value={workshopContactId}
                  onChange={(e) => handleWorkshopSelect(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  {workshopContacts.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  <option value="">+ کارگاه متفرقه (تایپ دستی)</option>
                </select>
              </div>

              {!workshopContactId && (
                <div>
                  <label className="text-slate-400 mb-1 block">نام کارگاه همکار:</label>
                  <input
                    type="text"
                    required
                    value={customWorkshopName}
                    onChange={(e) => setCustomWorkshopName(e.target.value)}
                    placeholder="مثلا کارگاه برادران حسینی"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
              )}

              <div>
                <label className="text-slate-400 mb-1 block">نوع عملیات کارگاهی:</label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  <option value="manufacturing">طلاسازی و ساخت زیورآلات</option>
                  <option value="setting">مخراجی و سوار کردن سنگ و برلیان</option>
                  <option value="repair_plating">تعمیرات و آبکاری طلا</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 mb-1 block">طلای خام تحویلی به کارگاه (گرم):</label>
                <input
                  type="number"
                  step="0.001"
                  value={initialRawGoldWeight || ''}
                  onChange={(e) => setInitialRawGoldWeight(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-amber-300 font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">عیار طلای ارسالی:</label>
                <input
                  type="number"
                  value={initialGoldPurity}
                  onChange={(e) => setInitialGoldPurity(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">اجرت هر گرم ({currencyLabel}):</label>
                <input
                  type="number"
                  value={wagePerGram || ''}
                  onChange={(e) => setWagePerGram(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
            </div>

            {/* Stone Setting specifications */}
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
              <div className="font-bold text-blue-400 flex items-center gap-1.5">
                <Gem size={14} />
                <span>مشخصات نگین و برلیان (در صورت وجود):</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-500 mb-1 block">وزن سنگ‌ها (گرم):</label>
                  <input
                    type="number"
                    step="0.001"
                    value={sentStoneWeight || ''}
                    onChange={(e) => setSentStoneWeight(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 font-mono text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-slate-500 mb-1 block">تعداد سنگ/نگین:</label>
                  <input
                    type="number"
                    value={sentStoneCount || ''}
                    onChange={(e) => setSentStoneCount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 font-mono text-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Notes & Specs */}
          <div>
            <label className="text-slate-400 mb-1 block">دستور ساخت و توضیحات تکمیلی:</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="نوع تراش، چنگ‌ها، رادیوم سفید یا زرد، درخواست حکاکی نام..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition-colors"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all active:scale-95"
            >
              <Plus size={16} />
              <span>{editingOrder ? 'ذخیره تغییرات سفارش' : 'ثبت قطعی سفارش'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
