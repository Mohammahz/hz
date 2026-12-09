import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Plus, Trash2, Scale, 
  Coins, CheckCircle2, DollarSign, UserCheck, ShieldCheck,
  Printer, Layers, Sparkles, Gem, FileText, Search, ArrowDownCircle,
  AlertTriangle, Calculator, X, Flame, Landmark, UserPlus, CreditCard, Banknote, FileCheck as FileCheckIcon, Split, ArrowDownLeft
} from 'lucide-react';
import { 
  Contact, PurchaseInvoice, CashBox, BankAccount, 
  PurchaseItemCategory, PurchaseItem, Product, PaymentEntry,
  ProductCategory, GoldProductType
} from '../types';
import { convertTo750Weight } from '../services/purityService';
import { PurchaseInvoicePrintModal } from '../components/PurchaseInvoicePrintModal';
import { PaymentSplitDraft } from './SalesView';
import { sounds } from '../utils/soundEffects';
import { useCurrency } from '../utils/currencyHelper';

interface PurchasesViewProps {
  contacts: Contact[];
  cashboxes: CashBox[];
  bankAccounts: BankAccount[];
  goldRate18k: number;
  onSavePurchase: (purchase: PurchaseInvoice, newProducts?: Product[]) => void;
  onOpenScaleForField: (callback: (w: number) => void) => void;
  purchasesHistory?: PurchaseInvoice[];
  onDeletePurchase?: (purchaseId: string) => void;
}

export const PurchasesView: React.FC<PurchasesViewProps> = ({
  contacts,
  cashboxes,
  bankAccounts,
  goldRate18k,
  onSavePurchase,
  onOpenScaleForField,
  purchasesHistory = [],
  onDeletePurchase,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  // Top Active Tab for Category
  const [activeCategory, setActiveCategory] = useState<PurchaseItemCategory>('melted');
  const [activeTab, setActiveTab] = useState<'new_invoice' | 'history'>('new_invoice');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Notifications
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Deletion Modal
  const [deleteConfirmInvoice, setDeleteConfirmInvoice] = useState<PurchaseInvoice | null>(null);

  // Seller Details
  const [supplierId, setSupplierId] = useState<string>('');
  const [supplierNameManual, setSupplierNameManual] = useState<string>('');
  const [supplierPhoneManual, setSupplierPhoneManual] = useState<string>('');

  // Universal Form Fields
  const [title, setTitle] = useState<string>('طلای آب‌شده انگ‌دار');
  const [weight, setWeight] = useState<number>(10.000);
  const [purity, setPurity] = useState<number>(750);
  const [unitRate, setUnitRate] = useState<number>(goldRate18k);
  const [location, setLocation] = useState<string>('گاوصندوق مرکزی');

  // Melted Gold Mazaneh Helper
  const [rateInputMode, setRateInputMode] = useState<'gram' | 'mazaneh'>('gram');
  const [mazanehPrice, setMazanehPrice] = useState<number>(Math.round(goldRate18k * 4.3318));

  // Specific Category Fields
  const [assayCode, setAssayCode] = useState<string>(''); // کد انگ
  const [laboratoryName, setLaboratoryName] = useState<string>('ری‌گیری زرین'); // آزمایشگاه
  const [brand, setBrand] = useState<string>(''); // برند شمش یا سازنده
  const [serialNumber, setSerialNumber] = useState<string>(''); // شماره سریال
  const [stoneType, setStoneType] = useState<string>(''); // نوع سنگ
  const [caratWeight, setCaratWeight] = useState<number>(0); // قیراط
  const [certificateNumber, setCertificateNumber] = useState<string>(''); // سرتیفیکیت
  const [quantity, setQuantity] = useState<number>(1); // تعداد (سکه/ارز)
  const [currencyType, setCurrencyType] = useState<string>('USD - دلار آمریکا'); // ارز
  const [exchangeRate, setExchangeRate] = useState<number>(185000); // نرخ ارز

  // Added Items in current draft invoice
  const [items, setItems] = useState<PurchaseItem[]>([]);

  // Payments Splits
  const [paymentSplits, setPaymentSplits] = useState<PaymentSplitDraft[]>([
    {
      id: `purch-split-${Date.now()}`,
      type: 'pos',
      amount: 0,
      destinationType: 'bank_account',
      bankAccountId: bankAccounts[0]?.id || '',
      referenceId: '',
    }
  ]);
  const [notes, setNotes] = useState<string>('');

  const handleAddPaymentSplit = (type: 'cash' | 'pos' | 'check', destinationType: 'pos_terminal' | 'bank_account' | 'cashbox' | 'custom_account') => {
    setPaymentSplits(prev => [
      ...prev,
      {
        id: `purch-split-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        type,
        amount: 0,
        destinationType,
        posTerminalId: '',
        bankAccountId: bankAccounts[0]?.id || '',
        cashBoxId: cashboxes[0]?.id || '',
        customAccountName: '',
        customAccountPhone: '',
        customAccountNumber: '',
        referenceId: '',
      }
    ]);
  };

  const [fillFeedbackId, setFillFeedbackId] = useState<string | null>(null);

  const handleUpdatePaymentSplit = (id: string, updates: Partial<PaymentSplitDraft>) => {
    setPaymentSplits(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const handleDeletePaymentSplit = (id: string) => {
    if (paymentSplits.length <= 1) {
      setPaymentSplits([{
        id: `purch-split-${Date.now()}`,
        type: 'pos',
        amount: 0,
        destinationType: 'bank_account',
        bankAccountId: bankAccounts[0]?.id || '',
        referenceId: '',
      }]);
      return;
    }
    setPaymentSplits(prev => prev.filter(s => s.id !== id));
  };

  // Auto-sync initial single split amount when purchase items change
  const currentTotalAmount = items.reduce((sum, i) => sum + i.totalAmount, 0);
  const prevTotalRef = React.useRef<number>(currentTotalAmount);
  useEffect(() => {
    if (paymentSplits.length === 1) {
      const currentAmt = Number(paymentSplits[0].amount) || 0;
      if (currentAmt === 0 || currentAmt === prevTotalRef.current) {
        if (currentTotalAmount > 0) {
          setPaymentSplits([{
            ...paymentSplits[0],
            amount: currentTotalAmount,
          }]);
        }
      }
    }
    prevTotalRef.current = currentTotalAmount;
  }, [currentTotalAmount]);

  const handleFillRemainingForSplit = (splitId: string) => {
    const currentSumOther = paymentSplits.filter(s => s.id !== splitId).reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    const invoiceTotal = items.reduce((sum, i) => sum + i.totalAmount, 0);
    const fallbackItemTotal = (weight > 0 && unitRate > 0) ? (weight * unitRate) : 0;
    const targetTotal = invoiceTotal > 0 ? invoiceTotal : fallbackItemTotal;
    const needed = Math.max(0, targetTotal - currentSumOther);
    handleUpdatePaymentSplit(splitId, { amount: needed });
    sounds.playCashBeep();
    setFillFeedbackId(splitId);
    setTimeout(() => setFillFeedbackId(null), 1500);
  };

  // Modal Print State
  const [selectedInvoiceToPrint, setSelectedInvoiceToPrint] = useState<PurchaseInvoice | null>(null);

  // Category Configuration List for Top Navigation Bar
  const categoryConfigs: { id: PurchaseItemCategory; title: string; defaultTitle: string; defaultPurity: number; icon: any }[] = [
    { id: 'melted', title: 'طلای آب‌شده', defaultTitle: 'طلای آب‌شده انگ‌دار', defaultPurity: 750, icon: Flame },
    { id: 'manufactured', title: 'طلای ساخته شده', defaultTitle: 'طلای ساخته‌شده کارکرده / نو', defaultPurity: 750, icon: Sparkles },
    { id: 'scrap', title: 'طلای دسته دوم (کهنه)', defaultTitle: 'طلای متفرقه و شکسته', defaultPurity: 740, icon: Layers },
    { id: 'currency', title: 'ارز', defaultTitle: 'اسکناس دلار آمریکا', defaultPurity: 0, icon: DollarSign },
    { id: 'gemstone', title: 'سنگ و جواهر', defaultTitle: 'تکه سنگ جواهر برلیان', defaultPurity: 0, icon: Gem },
    { id: 'bullion', title: 'شمش طلا', defaultTitle: 'شمش استاندارد ۲۴ عیار', defaultPurity: 999.9, icon: ShieldCheck },
    { id: 'coin', title: 'سکه و مسکوکات', defaultTitle: 'سکه تمام بهار آزادی طرح جدید', defaultPurity: 900, icon: Coins },
    { id: 'silver', title: 'نقره', defaultTitle: 'زیورآلات / ساچمه نقره', defaultPurity: 925, icon: Coins },
  ];

  const handleSelectCategory = (cat: PurchaseItemCategory) => {
    setActiveCategory(cat);
    const cfg = categoryConfigs.find(c => c.id === cat);
    if (cfg) {
      setTitle(cfg.defaultTitle);
      setPurity(cfg.defaultPurity);
      if (cat === 'bullion') {
        setUnitRate(Math.round(goldRate18k * (999.9 / 750)));
      } else if (cat === 'scrap') {
        setUnitRate(Math.round(goldRate18k * 0.99));
      } else if (cat === 'silver') {
        setUnitRate(185000); // 185k per gram silver
      } else if (cat === 'gemstone') {
        setUnitRate(15000000);
      } else if (cat === 'currency') {
        setUnitRate(185000);
      } else {
        setUnitRate(goldRate18k);
      }
    }
    setFormError(null);
  };

  const handleMazanehChange = (val: number) => {
    setMazanehPrice(val);
    if (val > 0) {
      const calculatedGramRate = Math.round(val / 4.3318);
      setUnitRate(calculatedGramRate);
    }
  };

  const handleAddItem = () => {
    setFormError(null);
    if (activeCategory === 'currency') {
      if (quantity <= 0) {
        setFormError('لطفاً تعداد یا مبلغ ارز ورودی را مشخص کنید.');
        return;
      }
      const totalAmount = quantity * exchangeRate;
      const newItem: PurchaseItem = {
        category: 'currency',
        title: title || `ارز ${currencyType}`,
        weight: 0,
        purity: 0,
        equivalent750Weight: 0,
        unitPricePerGram: exchangeRate,
        totalAmount,
        currencyType,
        exchangeRate,
        quantity,
        serialNumber: serialNumber.trim() || undefined,
        location,
      };
      setItems([...items, newItem]);
      resetItemFields();
      setFormSuccess('قلم ارزی با موفقیت به پیش‌نویس اضافه شد.');
      setTimeout(() => setFormSuccess(null), 3000);
      return;
    }

    if (activeCategory === 'gemstone') {
      if (caratWeight <= 0) {
        setFormError('لطفاً وزن سنگ به قیراط را وارد کنید.');
        return;
      }
      const totalAmount = unitRate * (caratWeight > 0 ? caratWeight : 1);
      const newItem: PurchaseItem = {
        category: 'gemstone',
        title: title || 'سنگ و جواهر',
        weight: caratWeight * 0.2, // 1 carat = 0.2 gram
        purity: 0,
        equivalent750Weight: 0,
        unitPricePerGram: unitRate,
        totalAmount,
        stoneType: stoneType.trim() || 'الماس / برلیان',
        caratWeight,
        certificateNumber: certificateNumber.trim() || undefined,
        location,
      };
      setItems([...items, newItem]);
      resetItemFields();
      setFormSuccess('سنگ و گوهر به پیش‌نویس اضافه شد.');
      setTimeout(() => setFormSuccess(null), 3000);
      return;
    }

    if (activeCategory === 'coin') {
      if (quantity <= 0) {
        setFormError('لطفاً تعداد سکه را مشخص کنید.');
        return;
      }
      const totalWeight = weight > 0 ? weight : (quantity * 8.133);
      const totalAmount = unitRate * quantity;
      const newItem: PurchaseItem = {
        category: 'coin',
        title: title || 'سکه بهار آزادی',
        weight: totalWeight,
        purity: purity || 900,
        equivalent750Weight: convertTo750Weight(totalWeight, purity || 900),
        unitPricePerGram: unitRate,
        totalAmount,
        quantity,
        brand: brand.trim() || undefined,
        location,
      };
      setItems([...items, newItem]);
      resetItemFields();
      setFormSuccess('مسکوکات به پیش‌نویس اضافه شد.');
      setTimeout(() => setFormSuccess(null), 3000);
      return;
    }

    // Gold / Silver calculation
    if (weight <= 0) {
      setFormError('لطفاً وزن کالا به گرم را وارد کرده یا از دکمه ترازو استفاده کنید.');
      return;
    }

    let equiv750 = 0;
    let totalAmt = 0;

    if (activeCategory === 'silver') {
      equiv750 = 0;
      totalAmt = Math.round(weight * unitRate);
    } else {
      equiv750 = convertTo750Weight(weight, purity);
      totalAmt = Math.round(equiv750 * unitRate);
    }

    const newItem: PurchaseItem = {
      category: activeCategory,
      title: title || 'کالای طلا',
      weight,
      purity,
      equivalent750Weight: equiv750,
      unitPricePerGram: unitRate,
      totalAmount: totalAmt,
      assayCode: assayCode.trim() || undefined,
      laboratoryName: laboratoryName.trim() || undefined,
      brand: brand.trim() || undefined,
      serialNumber: serialNumber.trim() || undefined,
      location,
    };

    setItems([...items, newItem]);
    resetItemFields();
    setFormSuccess('قلم طلا با موفقیت به پیش‌نویس اضافه شد.');
    setTimeout(() => setFormSuccess(null), 3000);
  };

  const resetItemFields = () => {
    setWeight(0);
    setAssayCode('');
    setSerialNumber('');
    setCaratWeight(0);
    setCertificateNumber('');
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalWeight = items.reduce((sum, i) => sum + i.weight, 0);
  const totalEquivalent750 = items.reduce((sum, i) => sum + i.equivalent750Weight, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.totalAmount, 0);
  const totalPaid = paymentSplits.reduce((sum, s) => sum + (s.amount || 0), 0);
  const remaining = Math.max(0, totalAmount - totalPaid);

  const handleSubmit = () => {
    setFormError(null);
    if (items.length === 0) {
      setFormError('لطفاً حداقل یک قلم کالا به جدول فاکتور خرید اضافه کنید.');
      return;
    }

    let finalSupplierName = supplierNameManual.trim() || 'فروشنده متفرقه';
    let finalSupplierPhone = supplierPhoneManual.trim() || '';
    if (supplierId) {
      const c = contacts.find(co => co.id === supplierId);
      if (c) {
        finalSupplierName = c.name;
        finalSupplierPhone = c.phone || '';
      }
    }

    const now = new Date();
    const invoiceId = `purch-${Date.now()}`;
    const invoiceNumber = `PUR-${Date.now().toString().slice(-6)}`;

    const payments: PaymentEntry[] = [];
    paymentSplits.forEach((split, idx) => {
      const amt = Number(split.amount) || 0;
      if (amt <= 0) return;

      if (split.type === 'cash' || split.destinationType === 'cashbox') {
        const box = cashboxes.find(c => c.id === split.cashBoxId) || cashboxes[0];
        payments.push({
          id: `p-cash-${Date.now()}-${idx}`,
          type: 'cash',
          amount: amt,
          paymentDestinationType: 'cashbox',
          cashBoxId: box ? box.id : undefined,
          cashBoxTitle: box ? (box.title || (box as any).name || 'صندوق دخل') : 'صندوق اصلی',
        });
      } else if (split.type === 'check') {
        payments.push({
          id: `p-chk-${Date.now()}-${idx}`,
          type: 'check',
          amount: amt,
          paymentDestinationType: 'bank_account',
          checkNumber: split.checkNumber?.trim() || `CHK-${Date.now().toString().slice(-6)}`,
          checkDueDate: split.checkDueDate?.trim() || new Date().toLocaleDateString('fa-IR'),
        });
      } else if (split.destinationType === 'custom_account') {
        payments.push({
          id: `p-cust-${Date.now()}-${idx}`,
          type: 'pos',
          amount: amt,
          paymentDestinationType: 'custom_account',
          customAccountName: split.customAccountName?.trim() || 'حساب آزاد شخص',
          customAccountPhone: split.customAccountPhone?.trim(),
          customAccountNumber: split.customAccountNumber?.trim() || 'نامشخص',
          referenceId: split.referenceId?.trim(),
        });
      } else if (split.destinationType === 'bank_account' || split.destinationType === 'direct_bank') {
        const bank = bankAccounts.find(b => b.id === split.bankAccountId) || bankAccounts[0];
        payments.push({
          id: `p-bnk-${Date.now()}-${idx}`,
          type: 'pos',
          amount: amt,
          paymentDestinationType: 'bank_account',
          bankAccountId: bank ? bank.id : undefined,
          bankAccountTitle: bank ? `${bank.bankName} - ${bank.accountNumber}` : 'حساب بانکی',
          referenceId: split.referenceId?.trim() || `TRF-${Date.now().toString().slice(-6)}`,
        });
      } else {
        const bank = bankAccounts.find(b => b.id === split.bankAccountId) || bankAccounts[0];
        payments.push({
          id: `p-pos-${Date.now()}-${idx}`,
          type: 'pos',
          amount: amt,
          paymentDestinationType: 'pos_terminal',
          bankAccountId: bank ? bank.id : undefined,
          bankAccountTitle: bank ? `${bank.bankName} - ${bank.accountNumber}` : 'پایانه کارت‌خوان',
          referenceId: split.referenceId?.trim() || `POS-${Date.now().toString().slice(-6)}`,
        });
      }
    });

    const newPurchaseInvoice: PurchaseInvoice = {
      id: invoiceId,
      invoiceNumber,
      supplierId: supplierId || 'temp',
      supplierName: finalSupplierName,
      supplierPhone: finalSupplierPhone,
      issueDate: now.toLocaleDateString('fa-IR'),
      issueTime: now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      goldRate18k,
      type: items[0]?.category || 'scrap',
      items,
      totalWeight,
      totalEquivalent750,
      totalAmount,
      payments,
      paidAmount: totalPaid,
      remainingAmount: remaining,
      operatorName: 'محمدمهدی حاجی‌زاده',
      notes,
      createdAt: now.toISOString(),
    };

    // Auto-create Product inventory entries for added items
    const generatedProducts: Product[] = items.map((it, idx) => {
      let cat: ProductCategory = 'melted_gold';
      let goldType: GoldProductType = 'melted';

      if (it.category === 'manufactured') {
        cat = 'necklace';
        goldType = 'manufactured';
      } else if (it.category === 'scrap') {
        cat = 'melted_gold';
        goldType = 'scrap';
      } else if (it.category === 'bullion') {
        cat = 'bullion';
        goldType = 'bullion';
      } else if (it.category === 'coin') {
        cat = 'coin';
        goldType = 'coin';
      } else if (it.category === 'currency') {
        cat = 'currency';
        goldType = 'currency';
      } else if (it.category === 'gemstone') {
        cat = 'gemstone';
        goldType = 'gemstone';
      } else if (it.category === 'silver') {
        cat = 'silver';
        goldType = 'silver';
      }

      const isCurrency = it.category === 'currency';
      const isGemstone = it.category === 'gemstone';
      const isCoin = it.category === 'coin';
      const isMelted = it.category === 'melted';
      const isBullion = it.category === 'bullion';
      const isSilver = it.category === 'silver';

      return {
        id: `prod-purch-${Date.now()}-${idx}`,
        sku: `INP-${Date.now().toString().slice(-4)}-${idx + 1}`,
        barcode: `626${Date.now().toString().slice(-7)}${idx}`,
        name: it.title || (isCurrency ? `اسکناس ${it.currencyType || 'دلار'}` : 'کالای ورودی خرید'),
        category: cat,
        goldType,
        weight: isCurrency ? 0 : (isGemstone ? (it.caratWeight ? it.caratWeight * 0.2 : 0) : (it.weight || 0)),
        netGoldWeight: (isCurrency || isGemstone) ? 0 : (it.equivalent750Weight || it.weight || 0),
        stoneWeight: isGemstone ? (it.caratWeight ? it.caratWeight * 0.2 : 0) : 0,
        purity: (isCurrency || isGemstone) ? undefined : (it.purity || (isSilver ? 925 : isBullion ? 999.9 : isCoin ? 900 : 750)),
        equivalent750Weight: (isCurrency || isGemstone || isSilver) ? 0 : (it.equivalent750Weight || 0),
        
        // Quantity & Unit
        quantity: isCurrency ? (it.quantity || 100) : isCoin ? (it.quantity || 1) : 1,
        unit: isCurrency ? (it.currencyType || 'واحد') : isGemstone ? 'قیراط' : isCoin ? 'قطعه' : 'گرم',

        // Specific Currency fields
        currencyType: it.currencyType,
        exchangeRate: it.exchangeRate,

        // Specific Gemstone fields
        stoneDetails: isGemstone ? {
          stoneType: it.stoneType || 'برلیان',
          caratWeight: it.caratWeight || 0,
          certificateNumber: it.certificateNumber,
        } : undefined,

        // Specific Assay & Laboratory fields
        assayCode: it.assayCode,
        laboratoryName: it.laboratoryName,

        // Specific Bullion & Coin fields
        brand: it.brand,
        serialNumber: it.serialNumber,
        coinType: isCoin ? (it.title || 'سکه بهار آزادی') : undefined,

        makingFee: 0,
        makingFeeType: 'percent',
        profitPercent: isCurrency ? 1 : 7,
        taxPercent: isCurrency ? 0 : 10,
        purchasePrice: it.totalAmount,
        salePrice: isCurrency ? Math.round(it.totalAmount * 1.01) : Math.round(it.totalAmount * 1.07),
        status: 'available',
        location: it.location || (isCurrency ? 'گاوصندوق ارزی' : isMelted ? 'گاوصندوق آب‌شده' : 'انبار و ویترین'),
        supplierId: supplierId || undefined,
        supplierName: finalSupplierName,
        purchaseInvoiceId: invoiceId,
        createdAt: now.toLocaleDateString('fa-IR'),
        updatedAt: now.toLocaleDateString('fa-IR'),
      };
    });

    onSavePurchase(newPurchaseInvoice, generatedProducts);

    // Show printable modal
    setSelectedInvoiceToPrint(newPurchaseInvoice);

    // Clear form
    setItems([]);
    setSupplierNameManual('');
    setSupplierPhoneManual('');
    setSupplierId('');
    setPaymentSplits([{
      id: `purch-split-${Date.now()}`,
      type: 'pos',
      amount: 0,
      destinationType: 'bank_account',
      bankAccountId: bankAccounts[0]?.id || '',
      referenceId: '',
    }]);
    setNotes('');
  };

  const filteredHistory = (purchasesHistory || []).filter(p => 
    p.invoiceNumber.includes(searchTerm) || 
    p.supplierName.includes(searchTerm) ||
    p.items.some(i => i.title.includes(searchTerm))
  );

  return (
    <div className="space-y-6">
      {/* Top Notification Alerts */}
      {formError && (
        <div className="p-3 bg-rose-950/80 border border-rose-800 text-rose-200 rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-400 shrink-0" />
            <span>{formError}</span>
          </div>
          <button onClick={() => setFormError(null)} className="text-rose-400 hover:text-rose-200">
            <X size={14} />
          </button>
        </div>
      )}

      {formSuccess && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-200 rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span>{formSuccess}</span>
          </div>
          <button onClick={() => setFormSuccess(null)} className="text-emerald-400 hover:text-emerald-200">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Top Header & Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShoppingBag size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              ثبت و مدیریت خریدها
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center">
            <button
              onClick={() => setActiveTab('new_invoice')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'new_invoice'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ثبت فاکتور خرید جدید
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'history'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText size={14} />
              <span>سوابق خریدهای ثبت‌شده ({purchasesHistory.length})</span>
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'new_invoice' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Purchase Entry Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Requested Top Navigation Bar for 8 Categories */}
            <div className="bg-slate-900 border border-slate-800 p-2 rounded-2xl shadow-sm">
              <div className="text-[11px] font-bold text-slate-400 px-2 py-1 mb-1">
                انتخاب دسته‌بندی کالای ورودی خرید:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 xl:grid-cols-8 gap-1.5">
                {categoryConfigs.map(cat => {
                  const Icon = cat.icon;
                  const isSelected = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-gradient-to-b from-amber-500/25 to-amber-600/15 border-amber-500/60 text-amber-300 shadow-sm scale-102'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <Icon size={18} className={isSelected ? 'text-amber-400 mb-1' : 'text-slate-500 mb-1'} />
                      <span className="text-[11px] text-center leading-tight">{cat.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Specific Dynamic Input Fields for Selected Category */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                  <h3 className="font-bold text-slate-200 text-sm">
                    مشخصات کالای ورودی ({categoryConfigs.find(c => c.id === activeCategory)?.title})
                  </h3>
                </div>
                <span className="text-xs text-amber-400 font-mono">
                  مظنه ۱۸ عیار پایه: {formatCurrency(goldRate18k)} {currencySymbol}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {/* Universal Title */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    عنوان و شرح کالا
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-amber-500 outline-none"
                    placeholder="مثال: طلای آب‌شده انگ زرین، دستبند تنیسی، سکه امامی..."
                  />
                </div>

                {/* Location in Safe */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    محل نگهداری / انبار
                  </label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-amber-500 outline-none"
                  >
                    <option value="گاوصندوق مرکزی خزانه‌داری">گاوصندوق مرکزی خزانه‌داری</option>
                    <option value="صندوق پیشخوان دخل">صندوق پیشخوان دخل</option>
                    <option value="ویترین جواهرات">ویترین جواهرات</option>
                    <option value="کشو مسکوکات و سکه">کشو مسکوکات و سکه</option>
                    <option value="انبار تحویلی کارگاه">انبار تحویلی کارگاه</option>
                  </select>
                </div>

                {/* Specific Fields: Melted Gold */}
                {activeCategory === 'melted' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-amber-300 mb-1.5">
                        کد انگ (Assay Code) *
                      </label>
                      <input
                        type="text"
                        value={assayCode}
                        onChange={(e) => setAssayCode(e.target.value)}
                        className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-xs text-amber-200 font-mono outline-none"
                        placeholder="ENG-12345"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        آزمایشگاه ری‌گیری
                      </label>
                      <input
                        type="text"
                        value={laboratoryName}
                        onChange={(e) => setLaboratoryName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                        placeholder="ری‌گیری زرین، عیار سنج تهران..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        عیار سنجیده‌شده
                      </label>
                      <input
                        type="number"
                        value={purity}
                        onChange={(e) => setPurity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                        placeholder="۷۵۰"
                      />
                    </div>
                  </>
                )}

                {/* Specific Fields: Bullion */}
                {activeCategory === 'bullion' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        برند / کارخانه سازنده شمش
                      </label>
                      <input
                        type="text"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                        placeholder="پمپ سوئیس PAMP، زرفام، ون گلد..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-amber-300 mb-1.5">
                        شماره سریال حک‌شده روی شمش
                      </label>
                      <input
                        type="text"
                        value={serialNumber}
                        onChange={(e) => setSerialNumber(e.target.value)}
                        className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-xs text-amber-200 font-mono outline-none"
                        placeholder="CH-994108"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        عیار استاندارد شمش
                      </label>
                      <input
                        type="number"
                        value={purity}
                        onChange={(e) => setPurity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                        placeholder="999.9"
                      />
                    </div>
                  </>
                )}

                {/* Specific Fields: Currency */}
                {activeCategory === 'currency' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        نوع ارز
                      </label>
                      <select
                        value={currencyType}
                        onChange={(e) => setCurrencyType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                      >
                        <option value="USD - دلار آمریکا">USD - دلار آمریکا</option>
                        <option value="EUR - یورو اروپا">EUR - یورو اروپا</option>
                        <option value="AED - درهم امارات">AED - درهم امارات</option>
                        <option value="TRY - لیر ترکیه">TRY - لیر ترکیه</option>
                        <option value="IQD - دینار عراق">IQD - دینار عراق</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        تعداد / مقدار ارز
                      </label>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-amber-300 mb-1.5">
                        نرخ تبدیل هر واحد ({currencyLabel})
                      </label>
                      <input
                        type="number"
                        value={exchangeRate}
                        onChange={(e) => setExchangeRate(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-xs text-amber-200 font-mono outline-none"
                      />
                    </div>
                  </>
                )}

                {/* Specific Fields: Gemstones */}
                {activeCategory === 'gemstone' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        نوع سنگ / نگین
                      </label>
                      <input
                        type="text"
                        value={stoneType}
                        onChange={(e) => setStoneType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                        placeholder="الماس برلیان، یاقوت، زمرد، فیروزه..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-amber-300 mb-1.5">
                        وزن به قیراط (ct)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={caratWeight}
                        onChange={(e) => setCaratWeight(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-xs text-amber-200 font-mono outline-none"
                        placeholder="1.25"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        شماره شناسنامه / سرتیفیکیت
                      </label>
                      <input
                        type="text"
                        value={certificateNumber}
                        onChange={(e) => setCertificateNumber(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                        placeholder="GIA-5849201"
                      />
                    </div>
                  </>
                )}

                {/* Specific Fields: Coin */}
                {activeCategory === 'coin' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        تعداد سکه
                      </label>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        پلمپ / صرافی معتبر
                      </label>
                      <input
                        type="text"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                        placeholder="وکیوم صرافی ملت، بانکی..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        عیار سکه
                      </label>
                      <input
                        type="number"
                        value={purity}
                        onChange={(e) => setPurity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                        placeholder="900"
                      />
                    </div>
                  </>
                )}

                {/* Weights & Rates for Gold / Silver / Manufactured / Scrap */}
                {activeCategory !== 'currency' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-amber-300">
                        وزن ترازو (گرم) *
                      </label>
                      <button
                        type="button"
                        onClick={() => onOpenScaleForField(w => setWeight(w))}
                        className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
                      >
                        <Scale size={12} />
                        خواندن از ترازو
                      </button>
                    </div>
                    <input
                      type="number"
                      step="0.001"
                      value={weight || ''}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-xs text-amber-200 font-mono font-bold outline-none"
                      placeholder="0.000"
                    />
                  </div>
                )}

                {/* Pricing / Rate Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      {activeCategory === 'gemstone' ? `قیمت هر قیراط (${currencyLabel})` : activeCategory === 'currency' ? `نرخ برابری (${currencyLabel})` : activeCategory === 'silver' ? `نرخ هر گرم نقره (${currencyLabel})` : `نرخ هر گرم طلا ۱۸ (${currencyLabel})`}
                    </label>
                    {['melted', 'manufactured', 'scrap'].includes(activeCategory) && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextMode = rateInputMode === 'gram' ? 'mazaneh' : 'gram';
                          setRateInputMode(nextMode);
                          if (nextMode === 'mazaneh') {
                            setMazanehPrice(Math.round(unitRate * 4.3318));
                          }
                        }}
                        className="text-[10px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                      >
                        <Calculator size={12} />
                        <span>{rateInputMode === 'gram' ? 'تبدیل به مظنه مثقال' : 'تبدیل به نرخ گرم ۱۸'}</span>
                      </button>
                    )}
                  </div>

                  {rateInputMode === 'mazaneh' && ['melted', 'manufactured', 'scrap'].includes(activeCategory) ? (
                    <div className="space-y-1">
                      <input
                        type="number"
                        value={mazanehPrice || ''}
                        onChange={(e) => handleMazanehChange(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono outline-none"
                        placeholder="مظنه مثقال طلا..."
                      />
                      <span className="text-[10px] text-slate-400 block">
                        معادل نرخ هر گرم ۱۸: <span className="font-mono text-amber-400 font-bold">{formatCurrency(unitRate)}</span> {currencyLabel}
                      </span>
                    </div>
                  ) : (
                    <input
                      type="number"
                      value={unitRate || ''}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setUnitRate(val);
                        setMazanehPrice(Math.round(val * 4.3318));
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                    />
                  )}
                </div>
              </div>

              {/* Real-time Calculation Breakdown Preview for Gold & Melted */}
              {activeCategory !== 'currency' && (
                <div className="p-3.5 bg-slate-950/80 border border-amber-500/20 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-400">وزن فیزیکی:</span>
                      <div className="font-mono font-bold text-slate-200">
                        {activeCategory === 'gemstone' ? `${(caratWeight || 0).toFixed(2)} قیراط` : `${(weight || 0).toFixed(3)} گرم`}
                      </div>
                    </div>

                    {['melted', 'manufactured', 'scrap', 'bullion', 'coin'].includes(activeCategory) && (
                      <>
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-slate-400">عیار:</span>
                          <div className="font-mono font-bold text-slate-200">{purity || 750}</div>
                        </div>

                        <div className="space-y-0.5">
                          <span className="text-[10px] text-amber-400">معادل ۷۵۰ (خالص ۱۸):</span>
                          <div className="font-mono font-bold text-amber-300">
                            {(purity && weight ? convertTo750Weight(weight, purity) : weight || 0).toFixed(3)} گرم
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="text-left font-mono">
                    <span className="text-[10px] text-slate-400 block">ارزش تخمینی این قلم:</span>
                    <span className="text-sm font-black text-emerald-400">
                      {formatCurrency(
                        activeCategory === 'gemstone'
                          ? unitRate * (caratWeight || 0)
                          : activeCategory === 'coin'
                          ? unitRate * (quantity || 1)
                          : activeCategory === 'silver'
                          ? Math.round((weight || 0) * unitRate)
                          : Math.round(convertTo750Weight(weight || 0, purity || 750) * unitRate)
                      )} {currencyLabel}
                    </span>
                  </div>
                </div>
              )}

              {/* Add Item Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
                >
                  <Plus size={16} />
                  <span>افزودن این قلم به جدول فاکتور خرید</span>
                </button>
              </div>
            </div>

            {/* 3. Items Table in Draft Purchase Invoice */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="font-bold text-slate-200 text-sm">
                  اقلام موجود در این فاکتور خرید ({items.length} قلم)
                </h3>
                <span className="text-xs text-slate-400">
                  پس از ثبت، همه اقلام به انبار دارایی اضافه می‌شوند.
                </span>
              </div>

              {items.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
                  هنوز قلمی به این فاکتور خرید اضافه نشده است.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-2.5">ردیف</th>
                        <th className="p-2.5">دسته</th>
                        <th className="p-2.5">عنوان کالا</th>
                        <th className="p-2.5 text-center">کد انگ / مشخصه</th>
                        <th className="p-2.5 text-center">وزن</th>
                        <th className="p-2.5 text-center">عیار</th>
                        <th className="p-2.5 text-center">معادل ۷۵۰</th>
                        <th className="p-2.5 text-left">مبلغ کل ({currencyLabel})</th>
                        <th className="p-2.5 text-center">حذف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {items.map((it, idx) => (
                        <tr key={idx} className="hover:bg-slate-850">
                          <td className="p-2.5 font-mono text-slate-400">{idx + 1}</td>
                          <td className="p-2.5 text-amber-400 font-semibold">{categoryConfigs.find(c => c.id === it.category)?.title}</td>
                          <td className="p-2.5 font-medium text-slate-200">{it.title}</td>
                          <td className="p-2.5 text-center font-mono text-slate-400">{it.assayCode || it.serialNumber || it.certificateNumber || '—'}</td>
                          <td className="p-2.5 text-center font-mono font-bold text-slate-200">
                            {it.weight > 0 ? `${it.weight.toFixed(3)} گرم` : it.quantity ? `${it.quantity} عدد` : '—'}
                          </td>
                          <td className="p-2.5 text-center font-mono text-slate-300">{it.purity || '—'}</td>
                          <td className="p-2.5 text-center font-mono font-bold text-amber-300">
                            {it.equivalent750Weight > 0 ? `${it.equivalent750Weight.toFixed(3)} گرم` : '—'}
                          </td>
                          <td className="p-2.5 text-left font-mono font-bold text-emerald-400">
                            {formatCurrency(it.totalAmount)}
                          </td>
                          <td className="p-2.5 text-center">
                            <button
                              onClick={() => handleRemoveItem(idx)}
                              className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Column: Supplier, Totals & Payment */}
          <div className="lg:col-span-4 space-y-6">
            {/* Supplier Information */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-slate-200 font-bold text-sm">
                <UserCheck size={16} className="text-amber-400" />
                <span>اطلاعات فروشنده / تحویل‌دهنده</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  انتخاب از لیست طرف‌های حساب
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                >
                  <option value="">-- فروشنده متفرقه / آزاد --</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.type === 'partner' ? 'همکار/بنکدار' : c.type === 'customer' ? 'مشتری' : 'کارگاه'})
                    </option>
                  ))}
                </select>
              </div>

              {!supplierId && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      نام فروشنده آزاد
                    </label>
                    <input
                      type="text"
                      value={supplierNameManual}
                      onChange={(e) => setSupplierNameManual(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                      placeholder="نام و نام خانوادگی"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      شماره تماس همراه
                    </label>
                    <input
                      type="text"
                      value={supplierPhoneManual}
                      onChange={(e) => setSupplierPhoneManual(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
                      placeholder="0912..."
                    />
                  </div>
                </>
              )}
            </div>

            {/* Financial Summary & Payment */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-slate-200 font-bold text-sm">
                <DollarSign size={16} className="text-amber-400" />
                <span>تسویه مالی و ثبت نهایی</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>مجموع وزن کل:</span>
                  <span className="font-mono font-bold text-slate-200">{totalWeight.toFixed(3)} گرم</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>مجموع معادل ۷۵۰:</span>
                  <span className="font-mono font-bold text-amber-300">{totalEquivalent750.toFixed(3)} گرم</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-100 pt-2 border-t border-slate-800">
                  <span>مبلغ کل فاکتور خرید:</span>
                  <span className="font-mono text-amber-400">{formatCurrency(totalAmount)} {currencySymbol}</span>
                </div>
              </div>

              {/* Payment Methods - Dynamic Multi-Payment Splits */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <Split size={13} className="text-amber-400" />
                    <span>روش‌های پرداخت و تسویه:</span>
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAddPaymentSplit('pos', 'bank_account')}
                    className="px-2 py-1 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                  >
                    <Landmark size={11} />
                    <span>+ واریز بانکی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddPaymentSplit('pos', 'custom_account')}
                    className="px-2 py-1 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                  >
                    <UserPlus size={11} />
                    <span>+ حساب آزاد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddPaymentSplit('cash', 'cashbox')}
                    className="px-2 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                  >
                    <Banknote size={11} />
                    <span>+ نقدی دخل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddPaymentSplit('check', 'bank_account')}
                    className="px-2 py-1 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                  >
                    <FileCheckIcon size={11} />
                    <span>+ چک</span>
                  </button>
                </div>

                {/* Splits list */}
                <div className="space-y-2.5">
                  {paymentSplits.map((split, index) => {
                    const isCash = split.type === 'cash' || split.destinationType === 'cashbox';
                    const isCheck = split.type === 'check';
                    const isCustomAccount = split.destinationType === 'custom_account';
                    const isDirectBank = split.destinationType === 'bank_account' || split.destinationType === 'direct_bank' || split.destinationType === 'pos_terminal';

                    return (
                      <div key={split.id} className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 space-y-2">
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                          <div className="flex items-center gap-1 text-[10px]">
                            <span className="w-4 h-4 rounded-full bg-slate-800 text-slate-300 text-[9px] font-mono flex items-center justify-center font-bold">
                              {index + 1}
                            </span>
                            <span className="font-bold text-slate-300">
                              {isCash ? 'پرداخت نقدی' : isCheck ? 'چک پرداختی' : isCustomAccount ? 'واریز به حساب آزاد' : 'واریز از حساب بانکی'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleFillRemainingForSplit(split.id);
                              }}
                              className={`text-[9px] px-2 py-0.5 rounded font-bold border transition-all flex items-center gap-0.5 cursor-pointer active:scale-95 ${
                                fillFeedbackId === split.id
                                  ? 'bg-emerald-600 text-white border-emerald-400 shadow-md ring-2 ring-emerald-500/50'
                                  : 'bg-amber-950/70 hover:bg-amber-900 text-amber-300 border-amber-800/70 hover:border-amber-500'
                              }`}
                              title="تکمیل خودکار با مبلغ باقیمانده فاکتور"
                            >
                              <ArrowDownLeft size={10} className={fillFeedbackId === split.id ? 'animate-bounce text-white' : 'text-amber-400'} />
                              <span>{fillFeedbackId === split.id ? 'ثبت شد ✓' : 'باقیمانده'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePaymentSplit(split.id)}
                              className="p-1 text-slate-500 hover:text-rose-400"
                              title="حذف ردیف"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>

                        {/* Amount - Permanently Large, Fixed Size, Zero Shrink */}
                        <div className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-3 space-y-2 shadow-inner">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs text-amber-400 font-black">مبلغ پرداختی این ردیف:</label>
                            {Number(split.amount) > 0 && (
                              <span className="text-xs text-amber-300/90 font-mono font-bold">
                                {formatCurrency(Number(split.amount))} {currencySymbol}
                              </span>
                            )}
                          </div>
                          <div className="relative w-full">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={split.amount || ''}
                              onChange={(e) => {
                                const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                                handleUpdatePaymentSplit(split.id, { amount: val });
                              }}
                              className="w-full min-h-[54px] h-14 bg-slate-900 border-2 border-slate-700 hover:border-slate-500 focus:border-amber-400 rounded-xl px-4 pl-20 text-xl sm:text-2xl text-amber-300 font-black font-mono outline-none focus:ring-4 focus:ring-amber-500/20 shadow-inner block"
                              placeholder={`مبلغ به ${currencyLabel}...`}
                            />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                              <span className="text-xs font-black text-amber-300 bg-slate-800/95 px-2.5 py-1 rounded-lg border border-amber-500/40 shadow-sm font-sans">
                                {currencyLabel}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs px-2.5 py-1 font-mono text-slate-400 bg-slate-900/60 rounded-lg border border-slate-800/80">
                            <span className="text-slate-400 text-[11px] font-sans">معادل خوانا:</span>
                            <span className="text-amber-300 font-black text-xs sm:text-sm">
                              {Number(split.amount) > 0 ? `${Number(split.amount).toLocaleString('fa-IR')} ${currencyLabel}` : `۰ ${currencyLabel}`}
                            </span>
                          </div>
                        </div>

                        {/* Destination specifics */}
                        {isCash && (
                          <div>
                            <label className="block text-[9px] text-slate-400 mb-0.5">صندوق دخل مبدأ:</label>
                            <select
                              value={split.cashBoxId || ''}
                              onChange={(e) => handleUpdatePaymentSplit(split.id, { cashBoxId: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-slate-200 outline-none"
                            >
                              {cashboxes.map(c => (
                                <option key={c.id} value={c.id}>
                                  {c.name || (c as any).title} (موجودی: {formatCurrency(c.balance || 0)} {currencySymbol})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {isDirectBank && !isCustomAccount && (
                          <div>
                            <label className="block text-[9px] text-slate-400 mb-0.5">حساب بانکی مبدأ پرداخت:</label>
                            <select
                              value={split.bankAccountId || ''}
                              onChange={(e) => handleUpdatePaymentSplit(split.id, { bankAccountId: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-slate-200 outline-none"
                            >
                              {bankAccounts.map(b => (
                                <option key={b.id} value={b.id}>
                                  {b.bankName} - {b.accountNumber}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {isCustomAccount && (
                          <div className="space-y-1.5 bg-purple-950/20 border border-purple-800/40 p-2 rounded-lg text-[10px]">
                            <input
                              type="text"
                              placeholder="نام صاحب حساب فروشنده..."
                              value={split.customAccountName || ''}
                              onChange={(e) => handleUpdatePaymentSplit(split.id, { customAccountName: e.target.value })}
                              className="w-full bg-slate-900 border border-purple-700/50 rounded px-2 py-1 text-slate-200 text-[10px]"
                            />
                            <div className="grid grid-cols-2 gap-1.5">
                              <input
                                type="text"
                                placeholder="شماره تماس..."
                                value={split.customAccountPhone || ''}
                                onChange={(e) => handleUpdatePaymentSplit(split.id, { customAccountPhone: e.target.value })}
                                className="w-full bg-slate-900 border border-purple-700/50 rounded px-2 py-1 text-slate-200 text-[10px] font-mono"
                              />
                              <input
                                type="text"
                                placeholder="شماره کارت/حساب..."
                                value={split.customAccountNumber || ''}
                                onChange={(e) => handleUpdatePaymentSplit(split.id, { customAccountNumber: e.target.value })}
                                className="w-full bg-slate-900 border border-purple-700/50 rounded px-2 py-1 text-slate-200 text-[10px] font-mono"
                              />
                            </div>
                          </div>
                        )}

                        {isCheck && (
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              placeholder="شماره صیاد..."
                              value={split.checkNumber || ''}
                              onChange={(e) => handleUpdatePaymentSplit(split.id, { checkNumber: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-[10px] font-mono"
                            />
                            <input
                              type="text"
                              placeholder="تاریخ سررسید..."
                              value={split.checkDueDate || ''}
                              onChange={(e) => handleUpdatePaymentSplit(split.id, { checkDueDate: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-[10px] font-mono"
                            />
                          </div>
                        )}

                        {isDirectBank && !isCustomAccount && (
                          <div>
                            <input
                              type="text"
                              placeholder="شماره پیگیری / ارجاع واریز (اختیاری)..."
                              value={split.referenceId || ''}
                              onChange={(e) => handleUpdatePaymentSplit(split.id, { referenceId: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-[10px] font-mono"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {remaining > 0 && (
                  <div className="p-2.5 bg-rose-950/40 border border-rose-800/60 rounded-xl text-[11px] text-rose-300 flex justify-between">
                    <span>مانده طلب فروشنده (بستانکاری):</span>
                    <span className="font-mono font-bold">{formatCurrency(remaining)} {currencySymbol}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    توضیحات فاکتور خرید:
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none resize-none"
                    placeholder="توضیحات و توافقات خرید..."
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-500/20 transition-all active:scale-95"
                >
                  <CheckCircle2 size={18} />
                  <span>ثبت فاکتور و ورود به انبار</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* History of Purchase Invoices */
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <h3 className="font-bold text-slate-200 text-sm">
              سوابق فاکتورهای خرید طلا، مسکوکات و ارز ({purchasesHistory.length} فاکتور)
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute right-3 top-2.5 text-slate-500" size={15} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="جستجوی شماره فاکتور یا فروشنده..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pr-9 pl-3 py-1.5 text-xs text-slate-200 outline-none"
              />
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              هیچ فاکتور خریدی یافت نشد.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <th className="p-3">شماره فاکتور</th>
                    <th className="p-3">تاریخ و ساعت</th>
                    <th className="p-3">فروشنده / تحویل‌دهنده</th>
                    <th className="p-3 text-center">تعداد اقلام</th>
                    <th className="p-3 text-center">وزن فیزیکی</th>
                    <th className="p-3 text-center">معادل ۷۵۰</th>
                    <th className="p-3 text-left">مبلغ کل ({currencyLabel})</th>
                    <th className="p-3 text-left">پرداخت‌شده ({currencyLabel})</th>
                    <th className="p-3 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredHistory.map((pur) => (
                    <tr key={pur.id} className="hover:bg-slate-850">
                      <td className="p-3 font-mono font-bold text-amber-400">{pur.invoiceNumber}</td>
                      <td className="p-3 text-slate-400">{pur.issueDate} {pur.issueTime}</td>
                      <td className="p-3 font-medium text-slate-200">{pur.supplierName}</td>
                      <td className="p-3 text-center font-mono text-slate-400">{pur.items.length}</td>
                      <td className="p-3 text-center font-mono font-bold text-slate-200">{pur.totalWeight?.toFixed(3)} گرم</td>
                      <td className="p-3 text-center font-mono font-bold text-amber-300">{pur.totalEquivalent750?.toFixed(3)} گرم</td>
                      <td className="p-3 text-left font-mono font-bold text-emerald-400">{formatCurrency(pur.totalAmount)}</td>
                      <td className="p-3 text-left font-mono text-slate-300">{formatCurrency(pur.paidAmount || 0)}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedInvoiceToPrint(pur)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors"
                            title="چاپ فاکتور رسمی خرید"
                          >
                            <Printer size={13} />
                            <span>چاپ</span>
                          </button>

                          {onDeletePurchase && (
                            <button
                              onClick={() => setDeleteConfirmInvoice(pur)}
                              className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                              title="ابطال و حذف فاکتور خرید"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Printable Purchase Invoice Modal */}
      {selectedInvoiceToPrint && (
        <PurchaseInvoicePrintModal
          invoice={selectedInvoiceToPrint}
          onClose={() => setSelectedInvoiceToPrint(null)}
        />
      )}

      {/* Safe In-App Delete Confirmation Modal */}
      {deleteConfirmInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-800/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400 pb-3 border-b border-slate-800">
              <div className="p-2.5 bg-rose-950 border border-rose-800 rounded-xl">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">ابطال و حذف فاکتور خرید</h3>
                <p className="text-xs text-rose-300">شماره: {deleteConfirmInvoice.invoiceNumber}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-400">فروشنده:</span>
                <span className="font-bold text-slate-200">{deleteConfirmInvoice.supplierName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">مجموع ارزش فاکتور:</span>
                <span className="font-bold font-mono text-emerald-400">
                  {formatCurrency(deleteConfirmInvoice.totalAmount)} {currencyLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">وزن اقلام:</span>
                <span className="font-bold font-mono text-amber-300">
                  {deleteConfirmInvoice.totalWeight?.toFixed(3)} گرم
                </span>
              </div>
            </div>

            <div className="p-3 bg-rose-950/30 border border-rose-800/40 rounded-xl text-[11px] text-rose-300 leading-relaxed">
              ⚠️ با تأیید حذف، تمامی اقلام ورودی این فاکتور از انبار حذف شده، مبالغ پرداختی به صندوق یا بانک بازگردانده شده و مانده بستانکاری ثبت‌شده باطل می‌گردد.
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmInvoice(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeletePurchase && deleteConfirmInvoice) {
                    onDeletePurchase(deleteConfirmInvoice.id);
                    setDeleteConfirmInvoice(null);
                    setFormSuccess('فاکتور خرید با موفقیت ابطال و تأثیرات انبار و مالی بازگردانی شد.');
                    setTimeout(() => setFormSuccess(null), 3000);
                  }
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-600/30 transition-all"
              >
                تأیید ابطال و حذف قطعی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
