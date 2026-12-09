import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Plus, Trash2, Scale, User, 
  CreditCard, Banknote, FileCheck, CheckCircle2, 
  Printer, ArrowLeftRight, Search, Sparkles, AlertCircle,
  Building2, Landmark, Receipt, Wallet, ChevronDown, Check,
  Phone, UserPlus, ArrowDownLeft, Send, Split, RefreshCw, Coins,
  Terminal, Zap
} from 'lucide-react';
import { 
  Product, Contact, SaleInvoice, SaleItem, 
  TradeInItem, PaymentEntry, BankAccount, CashBox, PosTerminal, PosTransactionResult 
} from '../types';
import { calculateGoldItemPrice, calculateScrapOrTradeInGold } from '../services/goldCalculatorService';
import { convertTo750Weight } from '../services/purityService';
import { sounds } from '../utils/soundEffects';
import { useCurrency } from '../utils/currencyHelper';
import { PcPosModal } from '../components/PcPosModal';

interface SalesViewProps {
  products: Product[];
  contacts: Contact[];
  cashboxes: CashBox[];
  bankAccounts: BankAccount[];
  posTerminals?: PosTerminal[];
  goldRate18k: number;
  onIssueInvoice: (invoice: SaleInvoice) => void;
  onOpenScaleForField: (callback: (w: number) => void) => void;
  onPrintInvoice: (invoice: SaleInvoice) => void;
}

// Payment split item structure for multiple transfers/cash/pos/custom accounts
export interface PaymentSplitDraft {
  id: string;
  type: 'cash' | 'pos' | 'check';
  amount: number;
  destinationType: 'cashbox' | 'pos_terminal' | 'bank_account' | 'custom_account' | 'direct_bank';
  cashBoxId?: string;
  posTerminalId?: string;
  bankAccountId?: string;
  customAccountName?: string;
  customAccountPhone?: string;
  customAccountNumber?: string;
  referenceId?: string;
  checkNumber?: string;
  checkDueDate?: string;
}

export const SalesView: React.FC<SalesViewProps> = ({
  products,
  contacts,
  cashboxes,
  bankAccounts,
  posTerminals = [],
  goldRate18k,
  onIssueInvoice,
  onOpenScaleForField,
  onPrintInvoice,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  // Selected Customer
  const [selectedContactId, setSelectedContactId] = useState<string>('');
  const [newCustomerName, setNewCustomerName] = useState<string>('');
  const [newCustomerPhone, setNewCustomerPhone] = useState<string>('');

  // Cart Items
  const [cartItems, setCartItems] = useState<SaleItem[]>([]);
  
  // Custom manual item inputs
  const [manualTitle, setManualTitle] = useState<string>('انگشتر طلا سفارشی');
  const [manualWeight, setManualWeight] = useState<number>(4.500);
  const [manualPurity, setManualPurity] = useState<number>(750);
  const [manualMakingFee, setManualMakingFee] = useState<number>(12);
  const [manualMakingFeeType, setManualMakingFeeType] = useState<'percent' | 'fixed_rial'>('percent');
  const [manualProfitPercent, setManualProfitPercent] = useState<number>(7);
  const [manualTaxPercent, setManualTaxPercent] = useState<number>(10);

  // Trade-In Gold (طلای کهنه تعویضی / آب‌شده)
  const [tradeIns, setTradeIns] = useState<TradeInItem[]>([]);
  const [tradeCategory, setTradeCategory] = useState<'scrap' | 'melted' | 'coin' | 'bullion'>('scrap');
  const [tradeDesc, setTradeDesc] = useState<string>('طلای متفرقه کارکرده');
  const [tradeAssayCode, setTradeAssayCode] = useState<string>('');
  const [tradeWeight, setTradeWeight] = useState<number>(0);
  const [tradePurity, setTradePurity] = useState<number>(745);
  const [tradeMeltDeduction, setTradeMeltDeduction] = useState<number>(0);

  // Financial adjustments & Multi-Payment
  const [discount, setDiscount] = useState<number>(0);
  const [fillFeedbackId, setFillFeedbackId] = useState<string | null>(null);

  // Debt & Credit Terms
  const [debtType, setDebtType] = useState<'rial' | 'gold_weight'>('gold_weight');
  const [debtDueDate, setDebtDueDate] = useState<string>('1404/02/15');

  // Multi-Payment Splits List
  const [paymentSplits, setPaymentSplits] = useState<PaymentSplitDraft[]>([
    {
      id: 'split-init-pos',
      type: 'pos',
      amount: 0,
      destinationType: 'pos_terminal',
      posTerminalId: posTerminals[0]?.id || '',
      bankAccountId: bankAccounts[0]?.id || '',
      referenceId: '',
    }
  ]);

  const [notes, setNotes] = useState<string>('');
  const [searchProductQuery, setSearchProductQuery] = useState<string>('');

  // PC-POS State
  const [isPcPosModalOpen, setIsPcPosModalOpen] = useState<boolean>(false);
  const [targetSplitForPos, setTargetSplitForPos] = useState<PaymentSplitDraft | null>(null);

  const handleOpenPcPosForSplit = (split: PaymentSplitDraft) => {
    setTargetSplitForPos(split);
    setIsPcPosModalOpen(true);
  };

  const handlePosTransactionSuccess = (result: PosTransactionResult, terminal: PosTerminal) => {
    if (targetSplitForPos) {
      handleUpdatePaymentSplit(targetSplitForPos.id, {
        referenceId: result.traceNo || result.referenceNo,
        posTerminalId: terminal.id,
      });
    }
  };

  // Add existing product from inventory
  const handleAddProduct = (prod: Product) => {
    const calc = calculateGoldItemPrice({
      netGoldWeight: prod.netGoldWeight,
      purity: prod.purity,
      goldRate18k,
      makingFee: prod.makingFee,
      makingFeeType: prod.makingFeeType,
      profitPercent: prod.profitPercent,
      taxPercent: prod.taxPercent,
      discount: 0,
    });

    const newItem: SaleItem = {
      productId: prod.id,
      productName: prod.name,
      barcode: prod.barcode,
      category: prod.category,
      weight: prod.weight,
      stoneWeight: prod.stoneWeight,
      netGoldWeight: prod.netGoldWeight,
      purity: prod.purity,
      equivalent750Weight: calc.equivalent750Weight,
      goldBasePrice: calc.goldBasePrice,
      makingFeeAmount: calc.makingFeeAmount,
      profitAmount: calc.profitAmount,
      taxAmount: calc.taxAmount,
      totalPrice: calc.finalPrice,
      makingFeeRate: prod.makingFee,
      makingFeeType: prod.makingFeeType,
    };

    setCartItems([...cartItems, newItem]);
    sounds.playBarcodeBeep();
  };

  // Add custom manual item
  const handleAddManualItem = () => {
    if (manualWeight <= 0) return;
    const calc = calculateGoldItemPrice({
      netGoldWeight: manualWeight,
      purity: manualPurity,
      goldRate18k,
      makingFee: manualMakingFee,
      makingFeeType: manualMakingFeeType,
      profitPercent: manualProfitPercent,
      taxPercent: manualTaxPercent,
      discount: 0,
    });

    const newItem: SaleItem = {
      productId: `custom-${Date.now()}`,
      productName: manualTitle,
      barcode: `MAN-${Date.now().toString().slice(-4)}`,
      category: 'ring',
      weight: manualWeight,
      stoneWeight: 0,
      netGoldWeight: manualWeight,
      purity: manualPurity,
      equivalent750Weight: calc.equivalent750Weight,
      goldBasePrice: calc.goldBasePrice,
      makingFeeAmount: calc.makingFeeAmount,
      profitAmount: calc.profitAmount,
      taxAmount: calc.taxAmount,
      totalPrice: calc.finalPrice,
      makingFeeRate: manualMakingFee,
      makingFeeType: manualMakingFeeType,
    };

    setCartItems([...cartItems, newItem]);
    sounds.playBarcodeBeep();
  };

  // Add trade-in gold (طلای تعویضی / آب‌شده / سکه)
  const handleAddTradeIn = () => {
    if (tradeWeight <= 0) return;
    
    // کسر ذوب یا ناخالصی
    const effectiveWeight = tradeMeltDeduction > 0 
      ? tradeWeight * (1 - tradeMeltDeduction / 100) 
      : tradeWeight;
      
    const res = calculateScrapOrTradeInGold(effectiveWeight, tradePurity, goldRate18k);
    
    const categoryLabels: Record<string, string> = {
      scrap: 'طلای متفرقه/کهنه',
      melted: 'طلای آب‌شده (انگ‌دار)',
      coin: 'سکه/مسکوکات',
      bullion: 'شمش طلا',
    };

    const displayTitle = tradeDesc.trim() || categoryLabels[tradeCategory] || 'طلای کهنه';

    const newTrade: TradeInItem = {
      id: `trd-${Date.now()}`,
      category: tradeCategory,
      description: tradeAssayCode ? `${displayTitle} (کد انگ: ${tradeAssayCode})` : displayTitle,
      assayCode: tradeAssayCode.trim() || undefined,
      weight: tradeWeight,
      purity: tradePurity,
      equivalent750Weight: res.equivalent750Weight,
      ratePerGram750: goldRate18k,
      totalValue: res.totalValue,
      meltDeductionPercent: tradeMeltDeduction > 0 ? tradeMeltDeduction : undefined,
    };
    setTradeIns([...tradeIns, newTrade]);
    setTradeWeight(0);
    setTradeAssayCode('');
  };

  // Financial totals
  const totalRawGoldPrice = cartItems.reduce((sum, it) => sum + it.goldBasePrice, 0);
  const totalMakingFee = cartItems.reduce((sum, it) => sum + it.makingFeeAmount, 0);
  const totalProfit = cartItems.reduce((sum, it) => sum + it.profitAmount, 0);
  const totalTax = cartItems.reduce((sum, it) => sum + it.taxAmount, 0);
  const totalItemsPrice = cartItems.reduce((sum, it) => sum + it.totalPrice, 0);
  const totalTradeInValue = tradeIns.reduce((sum, trd) => sum + trd.totalValue, 0);
  const finalPayable = Math.max(0, totalItemsPrice - totalTradeInValue - discount);

  // Sum of all payment splits
  const totalPaid = paymentSplits.reduce((sum, split) => sum + (Number(split.amount) || 0), 0);
  const remainingBalance = Math.max(0, finalPayable - totalPaid);
  const remainingGoldWeightEquivalent = goldRate18k > 0 ? Number((remainingBalance / goldRate18k).toFixed(3)) : 0;

  // Breakdown by channel for visual progress bar
  const posSplitsTotal = paymentSplits
    .filter(s => (s.type === 'pos' && s.destinationType === 'pos_terminal') || (!s.type && s.destinationType === 'pos_terminal'))
    .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);

  const bankSplitsTotal = paymentSplits
    .filter(s => s.type === 'pos' && (s.destinationType === 'bank_account' || s.destinationType === 'direct_bank'))
    .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);

  const customSplitsTotal = paymentSplits
    .filter(s => s.type === 'pos' && s.destinationType === 'custom_account')
    .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);

  const cashSplitsTotal = paymentSplits
    .filter(s => s.type === 'cash' || s.destinationType === 'cashbox')
    .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);

  const checkSplitsTotal = paymentSplits
    .filter(s => s.type === 'check')
    .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);

  // Helper to apply smart payment presets
  const handleApplySplitPreset = (
    preset: '50_50' | '33_33_33' | 'shaparak_200m' | 'shaparak_100m' | 'cash_pos' | 'check_pos'
  ) => {
    if (finalPayable <= 0) return;

    if (preset === '50_50') {
      const half1 = Math.floor(finalPayable / 2);
      const half2 = finalPayable - half1;
      setPaymentSplits([
        {
          id: `split-50-1-${Date.now()}`,
          type: 'pos',
          amount: half1,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[0]?.id || '',
          bankAccountId: bankAccounts[0]?.id || '',
        },
        {
          id: `split-50-2-${Date.now()}`,
          type: 'pos',
          amount: half2,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[1]?.id || posTerminals[0]?.id || '',
          bankAccountId: bankAccounts[1]?.id || bankAccounts[0]?.id || '',
        }
      ]);
    } else if (preset === '33_33_33') {
      const p1 = Math.floor(finalPayable / 3);
      const p2 = Math.floor(finalPayable / 3);
      const p3 = finalPayable - (p1 + p2);
      setPaymentSplits([
        {
          id: `split-33-1-${Date.now()}`,
          type: 'pos',
          amount: p1,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[0]?.id || '',
          bankAccountId: bankAccounts[0]?.id || '',
        },
        {
          id: `split-33-2-${Date.now()}`,
          type: 'pos',
          amount: p2,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[1]?.id || posTerminals[0]?.id || '',
          bankAccountId: bankAccounts[1]?.id || bankAccounts[0]?.id || '',
        },
        {
          id: `split-33-3-${Date.now()}`,
          type: 'pos',
          amount: p3,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[2]?.id || posTerminals[0]?.id || '',
          bankAccountId: bankAccounts[2]?.id || bankAccounts[0]?.id || '',
        }
      ]);
    } else if (preset === 'shaparak_200m') {
      const limit = 200000000; // 200 Million Toman limit
      const chunks: PaymentSplitDraft[] = [];
      let rem = finalPayable;
      let idx = 0;
      while (rem > 0) {
        const chunkAmt = Math.min(rem, limit);
        chunks.push({
          id: `split-sh200-${idx}-${Date.now()}`,
          type: 'pos',
          amount: chunkAmt,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[idx % (posTerminals.length || 1)]?.id || '',
          bankAccountId: bankAccounts[idx % (bankAccounts.length || 1)]?.id || '',
          referenceId: '',
        });
        rem -= chunkAmt;
        idx++;
      }
      setPaymentSplits(chunks.length > 0 ? chunks : paymentSplits);
    } else if (preset === 'shaparak_100m') {
      const limit = 100000000; // 100 Million Toman limit
      const chunks: PaymentSplitDraft[] = [];
      let rem = finalPayable;
      let idx = 0;
      while (rem > 0) {
        const chunkAmt = Math.min(rem, limit);
        chunks.push({
          id: `split-sh100-${idx}-${Date.now()}`,
          type: 'pos',
          amount: chunkAmt,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[idx % (posTerminals.length || 1)]?.id || '',
          bankAccountId: bankAccounts[idx % (bankAccounts.length || 1)]?.id || '',
          referenceId: '',
        });
        rem -= chunkAmt;
        idx++;
      }
      setPaymentSplits(chunks.length > 0 ? chunks : paymentSplits);
    } else if (preset === 'cash_pos') {
      const cashAmt = Math.min(finalPayable, 20000000); // 20 million default cash
      const posAmt = Math.max(0, finalPayable - cashAmt);
      setPaymentSplits([
        {
          id: `split-cash-${Date.now()}`,
          type: 'cash',
          amount: cashAmt,
          destinationType: 'cashbox',
          cashBoxId: cashboxes[0]?.id || '',
        },
        {
          id: `split-pos-${Date.now()}`,
          type: 'pos',
          amount: posAmt,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[0]?.id || '',
          bankAccountId: bankAccounts[0]?.id || '',
        }
      ]);
    } else if (preset === 'check_pos') {
      const checkAmt = Math.floor(finalPayable * 0.6); // 60% check
      const posAmt = finalPayable - checkAmt;
      setPaymentSplits([
        {
          id: `split-chk-${Date.now()}`,
          type: 'check',
          amount: checkAmt,
          destinationType: 'bank_account',
          checkNumber: '',
          checkDueDate: '1404/02/15',
        },
        {
          id: `split-pos-${Date.now()}`,
          type: 'pos',
          amount: posAmt,
          destinationType: 'pos_terminal',
          posTerminalId: posTerminals[0]?.id || '',
          bankAccountId: bankAccounts[0]?.id || '',
        }
      ]);
    }
    sounds.playCashBeep();
  };

  // Helper to add a new payment split row
  const handleAddPaymentSplit = (defaultType: 'pos' | 'cash' | 'check' = 'pos', destType: 'pos_terminal' | 'bank_account' | 'custom_account' | 'cashbox' = 'pos_terminal') => {
    const unallocated = Math.max(0, finalPayable - totalPaid);
    const newSplit: PaymentSplitDraft = {
      id: `split-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type: defaultType,
      amount: unallocated,
      destinationType: destType,
      cashBoxId: cashboxes[0]?.id || '',
      posTerminalId: posTerminals[0]?.id || '',
      bankAccountId: bankAccounts[0]?.id || '',
      customAccountName: '',
      customAccountPhone: '',
      customAccountNumber: '',
      referenceId: '',
      checkNumber: '',
      checkDueDate: '1404/02/15',
    };
    setPaymentSplits([...paymentSplits, newSplit]);
  };

  // Helper to update a split row
  const handleUpdatePaymentSplit = (id: string, updates: Partial<PaymentSplitDraft>) => {
    setPaymentSplits(paymentSplits.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  // Helper to delete a split row
  const handleDeletePaymentSplit = (id: string) => {
    if (paymentSplits.length <= 1) {
      setPaymentSplits([{
        id: `split-${Date.now()}`,
        type: 'pos',
        amount: 0,
        destinationType: 'pos_terminal',
        posTerminalId: posTerminals[0]?.id || '',
        bankAccountId: bankAccounts[0]?.id || '',
      }]);
      return;
    }
    setPaymentSplits(paymentSplits.filter(s => s.id !== id));
  };

  // Auto-sync initial single split amount when cart items or discount change
  const prevPayableRef = React.useRef<number>(finalPayable);
  useEffect(() => {
    if (paymentSplits.length === 1) {
      const currentAmt = Number(paymentSplits[0].amount) || 0;
      if (currentAmt === 0 || currentAmt === prevPayableRef.current) {
        setPaymentSplits([{
          ...paymentSplits[0],
          amount: finalPayable,
        }]);
      }
    }
    prevPayableRef.current = finalPayable;
  }, [finalPayable]);

  // Auto-fill full balance into a specific split row
  const handleFillRemainingForSplit = (id: string) => {
    const otherSplitsTotal = paymentSplits
      .filter(s => s.id !== id)
      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    const needed = Math.max(0, finalPayable - otherSplitsTotal);
    handleUpdatePaymentSplit(id, { amount: needed });
    sounds.playCashBeep();
    setFillFeedbackId(id);
    setTimeout(() => setFillFeedbackId(null), 1500);
  };

  // Issue Invoice
  const handleSubmitInvoice = () => {
    if (cartItems.length === 0) {
      alert('لطفاً حداقل یک قلم کالا به فاکتور اضافه کنید.');
      return;
    }

    let customerName = 'مشتری آزاد';
    let customerPhone = '';
    let customerId = selectedContactId;

    if (selectedContactId) {
      const contact = contacts.find(c => c.id === selectedContactId);
      if (contact) {
        customerName = contact.name;
        customerPhone = contact.phone;
      }
    } else if (newCustomerName.trim()) {
      customerName = newCustomerName.trim();
      customerPhone = newCustomerPhone.trim();
    }

    const payments: PaymentEntry[] = [];

    // Map all active payment splits
    paymentSplits.forEach((split, idx) => {
      const amt = Number(split.amount) || 0;
      if (amt <= 0) return;

      if (split.type === 'cash' || split.destinationType === 'cashbox') {
        const targetBox = cashboxes.find(c => c.id === split.cashBoxId) || cashboxes[0];
        payments.push({
          id: `p-cash-${Date.now()}-${idx}`,
          type: 'cash',
          amount: amt,
          cashBoxId: targetBox ? targetBox.id : undefined,
          cashBoxTitle: targetBox ? (targetBox.title || (targetBox as any).name || 'صندوق اصلی') : 'صندوق اصلی',
        });
      } else if (split.type === 'check') {
        payments.push({
          id: `p-chk-${Date.now()}-${idx}`,
          type: 'check',
          amount: amt,
          checkNumber: split.checkNumber || '',
          checkDueDate: split.checkDueDate || '1404/02/15',
        });
      } else if (split.destinationType === 'custom_account') {
        payments.push({
          id: `p-custom-${Date.now()}-${idx}`,
          type: 'pos',
          amount: amt,
          paymentDestinationType: 'custom_account',
          customAccountName: split.customAccountName?.trim() || 'حساب آزاد',
          customAccountPhone: split.customAccountPhone?.trim() || '',
          customAccountNumber: split.customAccountNumber?.trim() || '',
          referenceId: split.referenceId?.trim() || `TRF-${Date.now().toString().slice(-6)}`,
          bankAccountTitle: `حساب آزاد: ${split.customAccountName || 'شخص'}`
        });
      } else if (split.destinationType === 'direct_bank' || split.destinationType === 'bank_account') {
        const bank = bankAccounts.find(b => b.id === split.bankAccountId) || bankAccounts[0];
        payments.push({
          id: `p-bank-${Date.now()}-${idx}`,
          type: 'pos',
          amount: amt,
          paymentDestinationType: 'bank_account',
          bankAccountId: bank ? bank.id : undefined,
          bankAccountTitle: bank ? `${bank.bankName} (${bank.accountTitle || bank.cardHolderName || bank.accountNumber})` : 'حساب بانکی',
          referenceId: split.referenceId?.trim() || `TRF-${Date.now().toString().slice(-6)}`,
        });
      } else {
        // POS terminal
        const terminal = posTerminals.find(t => t.id === split.posTerminalId) || posTerminals[0];
        const linkedBank = terminal ? bankAccounts.find(b => b.id === terminal.bankAccountId) : undefined;
        payments.push({
          id: `p-pos-${Date.now()}-${idx}`,
          type: 'pos',
          amount: amt,
          paymentDestinationType: 'pos_terminal',
          posTerminalId: terminal ? terminal.id : undefined,
          posTerminalTitle: terminal ? (terminal.name || terminal.title || `پایانه ${terminal.terminalNumber}`) : 'کارت‌خوان',
          bankAccountId: linkedBank ? linkedBank.id : terminal?.bankAccountId,
          bankAccountTitle: linkedBank ? linkedBank.bankName : (terminal ? terminal.bankName : 'بانک'),
          referenceId: split.referenceId?.trim() || `POS-${Date.now().toString().slice(-6)}`,
        });
      }
    });

    if (totalTradeInValue > 0) {
      const tradeWeightTotal = tradeIns.reduce((sum, t) => sum + t.equivalent750Weight, 0);
      payments.push({
        id: `p-trd-${Date.now()}`,
        type: 'gold_trade_in',
        amount: totalTradeInValue,
        goldWeight: tradeWeightTotal,
      });
    }

    const now = new Date();
    const invoiceNumber = `HZ-${Date.now().toString().slice(-6)}`;
    const newInvoice: SaleInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      contactId: customerId,
      contactName: customerName,
      contactPhone: customerPhone,
      issueDate: now.toLocaleDateString('fa-IR'),
      issueTime: now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      goldRate18k,
      items: cartItems,
      tradeIns,
      payments,
      totalRawGoldPrice,
      totalMakingFee,
      totalProfit,
      totalTax,
      totalItemsPrice,
      totalTradeInValue,
      discount,
      finalPayable,
      paidAmount: totalPaid,
      remainingBalance,
      remainingBalanceGoldWeight: remainingBalance > 0 ? remainingGoldWeightEquivalent : 0,
      debtType: remainingBalance > 0 ? debtType : undefined,
      debtDueDate: remainingBalance > 0 ? debtDueDate : undefined,
      status: 'completed',
      operatorName: 'محمدمهدی حاجی‌زاده',
      notes,
      createdAt: now.toISOString(),
    };

    onIssueInvoice(newInvoice);
    onPrintInvoice(newInvoice);
    sounds.playSuccessChime();

    // Reset Form
    setCartItems([]);
    setTradeIns([]);
    setDiscount(0);
    setPaymentSplits([{
      id: `split-${Date.now()}`,
      type: 'pos',
      amount: 0,
      destinationType: 'pos_terminal',
      posTerminalId: posTerminals[0]?.id || '',
      bankAccountId: bankAccounts[0]?.id || '',
      referenceId: '',
    }]);
    setNotes('');
  };

  const filteredProducts = products
    .filter(p => p.status === 'available')
    .filter(p => p.name.includes(searchProductQuery) || p.barcode.includes(searchProductQuery) || p.sku.includes(searchProductQuery));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: Cart & Calculations & Multi-Payment (7 cols) */}
      <div className="lg:col-span-7 space-y-5">
        {/* Customer Header Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-3">
            <span className="flex items-center gap-1.5 text-amber-400">
              <User size={16} />
              <span>مشخصات مشتری و خریدار</span>
            </span>
            <span className="text-[11px] text-slate-400">مظنه طلای ۱۸ عیار لحظه‌ای: <b className="text-amber-300 font-mono">{formatCurrency(goldRate18k)}</b> {currencySymbol}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={selectedContactId}
              onChange={(e) => setSelectedContactId(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
            >
              <option value="">-- مشتری آزاد یا جدید --</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone || 'بدون تلفن'}) {c.rialBalance < 0 ? `[بدهکار ${formatCurrency(Math.abs(c.rialBalance))} ${currencySymbol}]` : ''}
                </option>
              ))}
            </select>

            {!selectedContactId && (
              <>
                <input
                  type="text"
                  placeholder="نام و نام خانوادگی مشتری..."
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  placeholder="شماره موبایل..."
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 font-mono"
                />
              </>
            )}
          </div>
        </div>

        {/* Cart Items Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-3">
            <span className="flex items-center gap-1.5 text-amber-400">
              <ShoppingCart size={16} />
              <span>اقلام فاکتور فروش ({cartItems.length} قلم)</span>
            </span>
            <span className="text-[11px] text-slate-400">
              مجموع وزن: <b className="font-mono text-amber-300">{(cartItems.reduce((s, i) => s + (i.netGoldWeight || i.weight || 0), 0) || 0).toFixed(3)}</b> گرم
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium">
                  <th className="pb-2">شرح طلا</th>
                  <th className="pb-2 text-center">وزن (g)</th>
                  <th className="pb-2 text-center">اجرت</th>
                  <th className="pb-2 text-center">سود + مالیات</th>
                  <th className="pb-2 text-left">قیمت کل ({currencyLabel})</th>
                  <th className="pb-2 w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {cartItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30">
                    <td className="py-2.5">
                      <div className="font-bold text-slate-200">{item.productName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">کد: {item.barcode} - عیار {item.purity}</div>
                    </td>
                    <td className="py-2.5 text-center font-mono font-bold text-amber-400">{(item.netGoldWeight || item.weight || 0).toFixed(3)}</td>
                    <td className="py-2.5 text-center font-mono text-slate-300">
                      {formatCurrency(item.makingFeeAmount)}
                      <span className="text-[10px] block text-slate-500">{item.makingFeeRate}%</span>
                    </td>
                    <td className="py-2.5 text-center font-mono text-slate-400">
                      {formatCurrency(item.profitAmount + item.taxAmount)}
                    </td>
                    <td className="py-2.5 text-left font-mono font-black text-amber-300">
                      {formatCurrency(item.totalPrice)}
                    </td>
                    <td className="py-2.5 text-center">
                      <button
                        onClick={() => setCartItems(cartItems.filter((_, i) => i !== idx))}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}

                {cartItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      سبد فروش خالی است. از لیست کالاها در ستون چپ انتخاب کنید یا کالای سفارشی ثبت نمایید.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Trade-In Gold Section (طلای کهنه تعویضی / آب‌شده / مسکوکات) */}
        <div className="bg-slate-900 border border-emerald-950/80 rounded-2xl p-4 shadow-sm bg-gradient-to-br from-slate-900 to-emerald-950/20 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
            <span className="flex items-center gap-1.5">
              <ArrowLeftRight size={16} />
              <span>طلای کهنه / آب‌شده / تعویضی دریافتی از مشتری</span>
            </span>
            <span className="text-[11px] text-emerald-300 font-mono font-bold bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800/60">
              کسر از فاکتور: {formatCurrency(totalTradeInValue)} {currencyLabel}
            </span>
          </div>

          {/* Trade Category Selector */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/70 p-1.5 rounded-xl border border-emerald-900/30 text-[11px]">
            <span className="text-slate-400 text-[10px] ml-1">نوع طلا:</span>
            {[
              { id: 'scrap', label: 'طلای متفرقه / کهنه' },
              { id: 'melted', label: 'طلای آب‌شده (انگ‌دار)' },
              { id: 'coin', label: 'سکه / مسکوکات' },
              { id: 'bullion', label: 'شمش طلا' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setTradeCategory(cat.id as any);
                  if (cat.id === 'scrap') setTradeDesc('طلای متفرقه کارکرده');
                  else if (cat.id === 'melted') setTradeDesc('طلای آب‌شده');
                  else if (cat.id === 'coin') setTradeDesc('سکه طلا');
                  else if (cat.id === 'bullion') setTradeDesc('شمش طلا ۲۴ عیار');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  tradeCategory === cat.id
                    ? 'bg-emerald-600 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
            <div className="sm:col-span-2">
              <input
                type="text"
                placeholder="شرح طلا..."
                value={tradeDesc}
                onChange={(e) => setTradeDesc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
              />
            </div>
            {tradeCategory === 'melted' && (
              <div className="sm:col-span-1">
                <input
                  type="text"
                  placeholder="کد انگ آزمایشگاه..."
                  value={tradeAssayCode}
                  onChange={(e) => setTradeAssayCode(e.target.value)}
                  className="w-full bg-slate-950 border border-emerald-600/50 text-xs text-emerald-300 rounded-xl px-2.5 py-2 font-mono focus:outline-none focus:border-emerald-400 text-center"
                />
              </div>
            )}
            <div className={`flex gap-1 ${tradeCategory === 'melted' ? 'sm:col-span-1' : 'sm:col-span-2'}`}>
              <input
                type="number"
                step="0.001"
                placeholder="وزن (g)..."
                value={tradeWeight || ''}
                onChange={(e) => setTradeWeight(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 font-mono focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => onOpenScaleForField((w) => setTradeWeight(w))}
                title="خواندن مستقیم از ترازو"
                className="px-2.5 bg-slate-800 hover:bg-emerald-600 hover:text-slate-950 text-emerald-400 rounded-xl text-xs flex items-center justify-center transition-colors"
              >
                <Scale size={14} />
              </button>
            </div>
            <div className="sm:col-span-1">
              <input
                type="number"
                placeholder="عیار (۷۴۵)..."
                value={tradePurity || ''}
                onChange={(e) => setTradePurity(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-2.5 py-2 font-mono focus:outline-none focus:border-emerald-500 text-center"
              />
            </div>
            <div className="sm:col-span-1">
              <button
                type="button"
                onClick={handleAddTradeIn}
                disabled={tradeWeight <= 0}
                className="w-full h-full min-h-[38px] px-3 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-slate-950 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1"
              >
                <Plus size={14} />
                <span>افزودن</span>
              </button>
            </div>
          </div>

          {tradeIns.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-emerald-900/40">
              {tradeIns.map((t, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs bg-slate-950/70 p-2 rounded-lg border border-emerald-900/40">
                  <span className="text-slate-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>{t.description} ({t.weight}g عیار {t.purity} = {t.equivalent750Weight}g ۷۵۰)</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-emerald-400">{formatCurrency(t.totalValue)} {currencyLabel}</span>
                    <button onClick={() => setTradeIns(tradeIns.filter((_, i) => i !== idx))} className="text-slate-500 hover:text-rose-400 p-1">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Multi-Payment & Summary Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <CreditCard size={16} className="text-amber-400" />
              <span>تسویه حساب چندگانه و ترکیبی فاکتور</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">
              پرداخت شده: <strong className="text-amber-400">{formatCurrency(totalPaid)}</strong> / قابل پرداخت: <strong className="text-slate-200">{formatCurrency(finalPayable)}</strong> {currencyLabel}
            </span>
          </div>

          {/* Visual Multi-Segment Payment Distribution Progress Bar */}
          {finalPayable > 0 && (
            <div className="space-y-1.5 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-bold">توزیع سهم‌های پرداختی:</span>
                <span className="font-mono font-bold text-slate-300">
                  {Math.min(100, Math.round((totalPaid / finalPayable) * 100))}% تکمیل شده
                </span>
              </div>
              <div className="w-full h-3.5 bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
                {posSplitsTotal > 0 && (
                  <div 
                    style={{ width: `${Math.min(100, (posSplitsTotal / finalPayable) * 100)}%` }} 
                    className="bg-blue-500 h-full transition-all"
                    title={`کارتخوان: ${formatCurrency(posSplitsTotal)} ${currencyLabel}`}
                  />
                )}
                {bankSplitsTotal > 0 && (
                  <div 
                    style={{ width: `${Math.min(100, (bankSplitsTotal / finalPayable) * 100)}%` }} 
                    className="bg-indigo-500 h-full transition-all"
                    title={`حساب بانکی: ${formatCurrency(bankSplitsTotal)} ${currencyLabel}`}
                  />
                )}
                {customSplitsTotal > 0 && (
                  <div 
                    style={{ width: `${Math.min(100, (customSplitsTotal / finalPayable) * 100)}%` }} 
                    className="bg-purple-500 h-full transition-all"
                    title={`حساب آزاد: ${formatCurrency(customSplitsTotal)} ${currencyLabel}`}
                  />
                )}
                {cashSplitsTotal > 0 && (
                  <div 
                    style={{ width: `${Math.min(100, (cashSplitsTotal / finalPayable) * 100)}%` }} 
                    className="bg-emerald-500 h-full transition-all"
                    title={`نقدی: ${formatCurrency(cashSplitsTotal)} ${currencyLabel}`}
                  />
                )}
                {checkSplitsTotal > 0 && (
                  <div 
                    style={{ width: `${Math.min(100, (checkSplitsTotal / finalPayable) * 100)}%` }} 
                    className="bg-amber-500 h-full transition-all"
                    title={`چک صیادی: ${formatCurrency(checkSplitsTotal)} ${currencyLabel}`}
                  />
                )}
                {remainingBalance > 0 && (
                  <div 
                    style={{ width: `${Math.min(100, (remainingBalance / finalPayable) * 100)}%` }} 
                    className="bg-rose-600/60 h-full transition-all"
                    title={`مانده نسیه: ${formatCurrency(remainingBalance)} ${currencyLabel}`}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] text-slate-400">
                {posSplitsTotal > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> کارتخوان: {formatCurrency(posSplitsTotal)}</span>}
                {bankSplitsTotal > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500"></span> واریز بانکی: {formatCurrency(bankSplitsTotal)}</span>}
                {customSplitsTotal > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500"></span> حساب آزاد: {formatCurrency(customSplitsTotal)}</span>}
                {cashSplitsTotal > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> نقدی: {formatCurrency(cashSplitsTotal)}</span>}
                {checkSplitsTotal > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> چک: {formatCurrency(checkSplitsTotal)}</span>}
                {remainingBalance > 0 && <span className="flex items-center gap-1 text-rose-400"><span className="w-2 h-2 rounded-full bg-rose-500"></span> مانده نسیه: {formatCurrency(remainingBalance)}</span>}
              </div>
            </div>
          )}

          {/* Smart Split Presets Bar */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-amber-400 font-bold flex items-center gap-1.5">
                <Zap size={14} className="text-amber-400" />
                <span>الگوهای هوشمند تقسیم سریع مبلغ (Smart Split Presets):</span>
              </span>
              <span className="text-slate-500 text-[10px]">یک کلیک برای تقسیم خودکار</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleApplySplitPreset('50_50')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-amber-500/50 rounded-lg text-[11px] font-bold transition-all"
                title="تقسیم مساوی ۵۰٪ به ۵۰٪ بین دو کارتخوان"
              >
                ⚖️ ۵۰٪ / ۵۰٪ دو کارته
              </button>
              <button
                type="button"
                onClick={() => handleApplySplitPreset('33_33_33')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-amber-500/50 rounded-lg text-[11px] font-bold transition-all"
                title="تقسیم مساوی به ۳ بخش بین سه کارتخوان"
              >
                ⚡ ۳۳٪ سه کارته
              </button>
              <button
                type="button"
                onClick={() => handleApplySplitPreset('shaparak_200m')}
                className="px-2.5 py-1 bg-blue-950/80 hover:bg-blue-900 text-blue-300 border border-blue-700/60 rounded-lg text-[11px] font-bold transition-all"
                title="شکستن خودکار مبالغ بالا به پارت‌های حداکثر ۲۰۰ میلیون تومانی سقف شاپراک"
              >
                💳 سقف ۲۰۰ میلیون شاپراک
              </button>
              <button
                type="button"
                onClick={() => handleApplySplitPreset('shaparak_100m')}
                className="px-2.5 py-1 bg-blue-950/80 hover:bg-blue-900 text-blue-300 border border-blue-700/60 rounded-lg text-[11px] font-bold transition-all"
                title="شکستن خودکار به پارت‌های ۱۰۰ میلیون تومانی"
              >
                💳 سقف ۱۰۰ میلیون شاپراک
              </button>
              <button
                type="button"
                onClick={() => handleApplySplitPreset('cash_pos')}
                className="px-2.5 py-1 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 rounded-lg text-[11px] font-bold transition-all"
                title="تسویه بخشی نقدی و الباقی روی کارتخوان"
              >
                💵 نقد + کارتخوان
              </button>
              <button
                type="button"
                onClick={() => handleApplySplitPreset('check_pos')}
                className="px-2.5 py-1 bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-700/60 rounded-lg text-[11px] font-bold transition-all"
                title="تسویه بخشی با چک صیادی و الباقی کارتخوان"
              >
                📜 چک صیادی + کارتخوان
              </button>
            </div>
          </div>

          {/* Breakdown summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono">
            <div>
              <span className="text-[10px] text-slate-500 block font-sans">طلای خام:</span>
              <span className="text-slate-200 font-bold">{formatCurrency(totalRawGoldPrice)} {currencySymbol}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block font-sans">اجرت ساخت:</span>
              <span className="text-slate-200 font-bold">{formatCurrency(totalMakingFee)} {currencySymbol}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block font-sans">سود و مالیات:</span>
              <span className="text-slate-200 font-bold">{formatCurrency(totalProfit + totalTax)} {currencySymbol}</span>
            </div>
            <div className="border-r border-slate-800 pr-3">
              <span className="text-[10px] text-amber-400 block font-sans font-bold">مبلغ نهایی قابل پرداخت:</span>
              <span className="text-amber-400 font-black text-sm">{formatCurrency(finalPayable)} {currencySymbol}</span>
            </div>
          </div>

          {/* Multi-Payment Splits List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <Split size={14} className="text-amber-400" />
                <span>اقلام تسویه حساب (امکان پرداخت ترکیبی و چندبخشی به حساب‌های مختلف):</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAddPaymentSplit('pos', 'pos_terminal')}
                  className="px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
                >
                  <CreditCard size={12} />
                  <span>+ کارتخوان (POS)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddPaymentSplit('pos', 'bank_account')}
                  className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
                >
                  <Landmark size={12} />
                  <span>+ واریز بانکی</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddPaymentSplit('pos', 'custom_account')}
                  className="px-2.5 py-1 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
                >
                  <UserPlus size={12} />
                  <span>+ حساب آزاد (شخصی)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddPaymentSplit('cash', 'cashbox')}
                  className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
                >
                  <Banknote size={12} />
                  <span>+ نقدی</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddPaymentSplit('check', 'bank_account')}
                  className="px-2.5 py-1 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
                >
                  <FileCheck size={12} />
                  <span>+ چک صیادی</span>
                </button>
              </div>
            </div>

            {/* Split Rows */}
            <div className="space-y-2.5">
              {paymentSplits.map((split, index) => {
                const isCash = split.type === 'cash' || split.destinationType === 'cashbox';
                const isCheck = split.type === 'check';
                const isCustomAccount = split.destinationType === 'custom_account';
                const isDirectBank = split.destinationType === 'bank_account' || split.destinationType === 'direct_bank';
                const isPos = split.destinationType === 'pos_terminal' && !isCash && !isCheck;

                return (
                  <div 
                    key={split.id} 
                    className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5 space-y-3 transition-all hover:border-slate-700 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono font-bold flex items-center justify-center">
                          {index + 1}
                        </span>
                        
                        {/* Channel Switcher Buttons */}
                        <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px]">
                          <button
                            type="button"
                            onClick={() => handleUpdatePaymentSplit(split.id, { type: 'pos', destinationType: 'pos_terminal' })}
                            className={`px-2 py-1 rounded-md font-bold transition-all flex items-center gap-1 ${
                              isPos ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <CreditCard size={11} />
                            <span>کارتخوان (POS)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleUpdatePaymentSplit(split.id, { type: 'pos', destinationType: 'bank_account' })}
                            className={`px-2 py-1 rounded-md font-bold transition-all flex items-center gap-1 ${
                              isDirectBank ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <Landmark size={11} />
                            <span>واریز به حساب</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleUpdatePaymentSplit(split.id, { type: 'pos', destinationType: 'custom_account' })}
                            className={`px-2 py-1 rounded-md font-bold transition-all flex items-center gap-1 ${
                              isCustomAccount ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <UserPlus size={11} />
                            <span>حساب آزاد</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleUpdatePaymentSplit(split.id, { type: 'cash', destinationType: 'cashbox' })}
                            className={`px-2 py-1 rounded-md font-bold transition-all flex items-center gap-1 ${
                              isCash ? 'bg-emerald-600 text-slate-950 font-black shadow-sm' : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <Banknote size={11} />
                            <span>نقدی</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleUpdatePaymentSplit(split.id, { type: 'check', destinationType: 'bank_account' })}
                            className={`px-2 py-1 rounded-md font-bold transition-all flex items-center gap-1 ${
                              isCheck ? 'bg-amber-600 text-slate-950 font-black shadow-sm' : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <FileCheck size={11} />
                            <span>چک</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleFillRemainingForSplit(split.id);
                          }}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition-all flex items-center gap-1 cursor-pointer active:scale-95 ${
                            fillFeedbackId === split.id
                              ? 'bg-emerald-600 text-white border-emerald-400 shadow-md ring-2 ring-emerald-500/50'
                              : 'bg-amber-950/70 hover:bg-amber-900/90 text-amber-300 border-amber-800/70 hover:border-amber-500 shadow-sm'
                          }`}
                          title="تکمیل خودکار مبلغ باقیمانده فاکتور در این ردیف"
                        >
                          <ArrowDownLeft size={11} className={fillFeedbackId === split.id ? 'animate-bounce text-white' : 'text-amber-400'} />
                          <span>{fillFeedbackId === split.id ? 'ثبت شد ✓' : 'تکمیل با باقیمانده'}</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => handleDeletePaymentSplit(split.id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                          title="حذف این ردیف پرداخت"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Amount & Destination Fields - Rock-Solid, Permanently Large, Never-Shrinking Layout */}
                    <div className="space-y-3.5 pt-1">
                      {/* Primary Amount Card - Fixed Large Height, Prominent Font, Non-Shrinking */}
                      <div className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-3.5 space-y-2 shadow-inner">
                        <div className="flex items-center justify-between">
                          <label className="text-xs sm:text-sm text-amber-400 font-black flex items-center gap-1.5">
                            <Coins size={16} className="text-amber-400" />
                            <span>مبلغ پرداختی این ردیف:</span>
                          </label>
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
                            placeholder={`مبلغ به ${currencyLabel}...`}
                            value={split.amount || ''}
                            onChange={(e) => {
                              const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                              handleUpdatePaymentSplit(split.id, { amount: val });
                            }}
                            className="w-full min-h-[54px] h-14 bg-slate-900 border-2 border-slate-700 hover:border-slate-500 focus:border-amber-400 text-xl sm:text-2xl text-amber-300 font-black rounded-xl px-4 pl-20 font-mono focus:outline-none focus:ring-4 focus:ring-amber-500/20 shadow-inner transition-all block"
                          />
                          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                            <span className="text-xs font-black text-amber-300 bg-slate-800/95 px-2.5 py-1 rounded-lg border border-amber-500/40 shadow-sm font-sans">
                              {currencyLabel}
                            </span>
                          </div>
                        </div>

                        {/* Live Persian readable amount display */}
                        <div className="flex items-center justify-between text-xs px-1 font-mono text-slate-400 bg-slate-900/60 py-1.5 px-3 rounded-lg border border-slate-800/80">
                          <span className="text-slate-400 text-[11px] font-sans">معادل خوانا و تایید مبلغ:</span>
                          <span className="font-black text-amber-300 text-xs sm:text-sm">
                            {Number(split.amount) > 0 
                              ? `${Number(split.amount).toLocaleString('fa-IR')} ${currencyLabel}` 
                              : `۰ ${currencyLabel}`}
                          </span>
                        </div>
                      </div>

                      {/* Destination Accounts Container */}
                      <div className="space-y-2">
                        {isPos && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="text-[10px] text-slate-300 font-bold mb-1 block">دستگاه پوز / کارت‌خوان مقصد:</label>
                                <select
                                  value={split.posTerminalId || ''}
                                  onChange={(e) => handleUpdatePaymentSplit(split.id, { posTerminalId: e.target.value })}
                                  className="w-full h-12 bg-slate-900 border-2 border-slate-700 text-xs text-slate-100 rounded-xl px-3 focus:outline-none focus:border-blue-500 font-sans font-medium"
                                >
                                  {posTerminals.map((t) => (
                                    <option key={t.id} value={t.id}>
                                      {t.name || t.title} {t.terminalNumber ? `(پایانه: ${t.terminalNumber})` : ''} - {t.bankName}
                                    </option>
                                  ))}
                                  {posTerminals.length === 0 && bankAccounts.map((b) => (
                                    <option key={b.id} value={b.id}>
                                      پوز متصل به {b.bankName} ({b.accountNumber})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-300 font-bold mb-1 block">شماره ارجاع / پیگیری پوز:</label>
                                <input
                                  type="text"
                                  placeholder="کد پیگیری تراکنش..."
                                  value={split.referenceId || ''}
                                  onChange={(e) => handleUpdatePaymentSplit(split.id, { referenceId: e.target.value })}
                                  className="w-full h-12 bg-slate-900 border-2 border-slate-700 text-xs text-slate-100 rounded-xl px-3 font-mono focus:outline-none focus:border-blue-500 font-bold"
                                />
                              </div>
                            </div>

                            {/* Direct PC-POS Trigger Button */}
                            <button
                              type="button"
                              onClick={() => handleOpenPcPosForSplit(split)}
                              disabled={Number(split.amount) <= 0}
                              className={`w-full py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-black transition-all cursor-pointer shadow-sm active:scale-95 ${
                                Number(split.amount) > 0
                                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 text-white border-blue-400 shadow-blue-500/20'
                                  : 'bg-slate-800 text-slate-500 border-slate-700 opacity-60 cursor-not-allowed'
                              }`}
                            >
                              <Terminal size={15} className="text-amber-300 animate-pulse" />
                              <span>اتصال و ارسال خودکار مبلغ به کارت‌خوان (PC-POS)</span>
                              <Zap size={14} className="text-amber-400" />
                            </button>
                          </div>
                        )}

                        {isDirectBank && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-slate-300 font-bold mb-1 block">حساب بانکی مقصد:</label>
                              <select
                                value={split.bankAccountId || ''}
                                onChange={(e) => handleUpdatePaymentSplit(split.id, { bankAccountId: e.target.value })}
                                className="w-full h-12 bg-slate-900 border-2 border-slate-700 text-xs text-slate-100 rounded-xl px-3 focus:outline-none focus:border-indigo-500 font-sans font-medium"
                              >
                                {bankAccounts.map((b) => (
                                  <option key={b.id} value={b.id}>
                                    {b.bankName} - {b.accountNumber} ({b.cardHolderName || b.branch || 'اصلی'})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-300 font-bold mb-1 block">شماره پیگیری / فیش حواله:</label>
                              <input
                                type="text"
                                placeholder="شناسه واریز / ارجاع..."
                                value={split.referenceId || ''}
                                onChange={(e) => handleUpdatePaymentSplit(split.id, { referenceId: e.target.value })}
                                className="w-full h-12 bg-slate-900 border-2 border-slate-700 text-xs text-slate-100 rounded-xl px-3 font-mono focus:outline-none focus:border-indigo-500 font-bold"
                              />
                            </div>
                          </div>
                        )}

                        {isCustomAccount && (
                          <div className="space-y-2 bg-purple-950/20 border-2 border-purple-800/40 p-3 rounded-xl">
                            <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                              <UserPlus size={13} />
                              <span>مشخصات حساب آزاد (نام، تلفن، شماره حساب/کارت):</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <div>
                                <label className="text-[10px] text-slate-400 block mb-0.5">نام صاحب حساب:</label>
                                <input
                                  type="text"
                                  placeholder="نام و نام خانوادگی..."
                                  value={split.customAccountName || ''}
                                  onChange={(e) => handleUpdatePaymentSplit(split.id, { customAccountName: e.target.value })}
                                  className="w-full bg-slate-900 border border-purple-700/50 text-xs text-slate-100 rounded-lg px-2.5 py-2 focus:outline-none focus:border-purple-400"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block mb-0.5">شماره تماس:</label>
                                <input
                                  type="text"
                                  placeholder="۰۹۱۲..."
                                  value={split.customAccountPhone || ''}
                                  onChange={(e) => handleUpdatePaymentSplit(split.id, { customAccountPhone: e.target.value })}
                                  className="w-full bg-slate-900 border border-purple-700/50 text-xs text-slate-100 rounded-lg px-2.5 py-2 font-mono focus:outline-none focus:border-purple-400"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 block mb-0.5">شماره کارت / حساب / شبا:</label>
                                <input
                                  type="text"
                                  placeholder="شماره حساب یا کارت..."
                                  value={split.customAccountNumber || ''}
                                  onChange={(e) => handleUpdatePaymentSplit(split.id, { customAccountNumber: e.target.value })}
                                  className="w-full bg-slate-900 border border-purple-700/50 text-xs text-slate-100 rounded-lg px-2.5 py-2 font-mono focus:outline-none focus:border-purple-400"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {isCash && (
                          <div>
                            <label className="text-[10px] text-slate-300 font-bold mb-1 block">صندوق دخل نقدی مقصد:</label>
                            <select
                              value={split.cashBoxId || ''}
                              onChange={(e) => handleUpdatePaymentSplit(split.id, { cashBoxId: e.target.value })}
                              className="w-full h-12 bg-slate-900 border-2 border-slate-700 text-xs text-slate-100 rounded-xl px-3 focus:outline-none focus:border-emerald-500 font-sans font-medium"
                            >
                              {cashboxes.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.title || (c as any).name || 'صندوق'} {c.balance !== undefined ? `(موجودی: ${formatCurrency(c.balance)} ${currencySymbol})` : ''}
                                </option>
                              ))}
                              {cashboxes.length === 0 && (
                                <option value="">صندوق پیشخوان اصلی</option>
                              )}
                            </select>
                          </div>
                        )}

                        {isCheck && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-slate-300 font-bold mb-1 block">شماره صیاد چک (۱۶ رقمی):</label>
                              <input
                                type="text"
                                placeholder="شماره ۱۶ رقمی چک صیادی..."
                                value={split.checkNumber || ''}
                                onChange={(e) => handleUpdatePaymentSplit(split.id, { checkNumber: e.target.value })}
                                className="w-full h-12 bg-slate-900 border-2 border-slate-700 text-xs text-slate-100 rounded-xl px-3 font-mono focus:outline-none focus:border-amber-500 font-bold"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-300 font-bold mb-1 block">تاریخ سررسید چک:</label>
                              <input
                                type="text"
                                placeholder="۱۴۰۴/۰۲/۱۵"
                                value={split.checkDueDate || ''}
                                onChange={(e) => handleUpdatePaymentSplit(split.id, { checkDueDate: e.target.value })}
                                className="w-full h-12 bg-slate-900 border-2 border-slate-700 text-xs text-slate-100 rounded-xl px-3 font-mono focus:outline-none focus:border-amber-500 font-bold"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Discount & Remaining */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">تخفیف نقدی:</span>
              <input
                type="number"
                placeholder="تخفیف..."
                value={discount || ''}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-32 bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1 font-mono focus:outline-none focus:border-amber-500"
              />
              <span className="text-slate-400">{currencyLabel}</span>
            </div>

            <div className="text-xs">
              {remainingBalance > 0 ? (
                <div className="text-right">
                  <span className="text-rose-400 font-bold font-mono block">
                    مانده نسیه بدهی: {formatCurrency(remainingBalance)} {currencyLabel}
                  </span>
                  <span className="text-[11px] text-amber-400/90 font-mono">
                    معادل وزنی: {remainingGoldWeightEquivalent} گرم طلای ۱۸ عیار
                  </span>
                </div>
              ) : (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 size={15} />
                  تسویه کامل است
                </span>
              )}
            </div>
          </div>

          {/* Gold-Debt Terms (تثبیت طلایی / ریالی مانده نسیه) */}
          {remainingBalance > 0 && (
            <div className="bg-rose-950/30 border border-rose-800/40 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                  <AlertCircle size={15} className="text-rose-400" />
                  <span>شرایط ثبت بدهی مانده نسیه ({formatCurrency(remainingBalance)} {currencyLabel}):</span>
                </span>
                <span className="text-[11px] font-mono text-amber-300 font-bold">
                  {remainingGoldWeightEquivalent}g طلای ۷۵۰
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">نوع محاسبه مانده بدهی:</label>
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setDebtType('gold_weight')}
                      className={`py-1.5 rounded-md font-bold text-[11px] transition-all ${
                        debtType === 'gold_weight' 
                          ? 'bg-amber-500 text-slate-950 shadow-sm' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      تثبیت وزنی طلا (گرم)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDebtType('rial')}
                      className={`py-1.5 rounded-md font-bold text-[11px] transition-all ${
                        debtType === 'rial' 
                          ? 'bg-rose-600 text-white shadow-sm' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      مبلغ ریالی ثابت
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">مهلت سررسید تسویه نسیه:</label>
                  <input
                    type="text"
                    placeholder="۱۴۰۴/۰۲/۱۵"
                    value={debtDueDate}
                    onChange={(e) => setDebtDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-lg px-3 py-1.5 font-mono focus:outline-none focus:border-amber-500 text-center"
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                {debtType === 'gold_weight'
                  ? '💡 در حالت تثبیت وزنی، مشتری متعهد به پرداخت معادل مظنه روزِ تسویه برای ' + remainingGoldWeightEquivalent + ' گرم طلای ۱۸ عیار خواهد بود (حفظ ارزش در برابر نوسان بازار).'
                  : '💡 در حالت ریالی ثابت، رقم بدهی مشتری تحت هر شرایطی برابر ' + formatCurrency(remainingBalance) + ' ' + currencyLabel + ' خواهد ماند.'}
              </p>
            </div>
          )}

          {/* Submit Action */}
          <button
            onClick={handleSubmitInvoice}
            disabled={cartItems.length === 0}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 disabled:opacity-40 text-slate-950 font-black rounded-xl text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            <Printer size={18} />
            <span>ثبت نهایی فاکتور و صدور سند حسابداری (F2 / Enter)</span>
          </button>
        </div>
      </div>

      {/* Right Column: Fast Product Search & Manual Custom Item Builder (5 cols) */}
      <div className="lg:col-span-5 space-y-5">
        {/* Fast Product Selector from Inventory */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-3">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Search size={16} />
              <span>انتخاب سریع از ویترین و انبار طلا</span>
            </span>
          </div>

          <div className="relative mb-3">
            <Search size={15} className="absolute right-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="جستجو با بارکدخوان، کد SKU یا نام طلا..."
              value={searchProductQuery}
              onChange={(e) => setSearchProductQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => handleAddProduct(prod)}
                className="p-2.5 bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 rounded-xl cursor-pointer transition-all flex items-center justify-between text-xs group"
              >
                <div>
                  <div className="font-bold text-slate-200 group-hover:text-amber-300 transition-colors">
                    {prod.name}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    کد: {prod.barcode} | وزن: {prod.weight}g | اجرت: {prod.makingFee}%
                  </div>
                </div>
                <div className="text-left">
                  <div className="p-1.5 bg-amber-500/10 group-hover:bg-amber-500 text-amber-400 group-hover:text-slate-950 rounded-lg transition-colors">
                    <Plus size={14} />
                  </div>
                </div>
              </div>
            ))}

            {filteredProducts.length === 0 && (
              <div className="text-center py-6 text-xs text-slate-500">
                کالایی با این مشخصات در موجودی پیدا نشد.
              </div>
            )}
          </div>
        </div>

        {/* Custom Custom Gold Item Creator */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-3">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Sparkles size={16} />
              <span>ثبت مستقیم کالای سفارشی / متفرقه</span>
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-[11px] text-slate-400 mb-1 block">عنوان طلا:</label>
              <input
                type="text"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">وزن (گرم):</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    step="0.001"
                    value={manualWeight || ''}
                    onChange={(e) => setManualWeight(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 font-mono"
                  />
                  <button
                    onClick={() => onOpenScaleForField((w) => setManualWeight(w))}
                    className="px-2.5 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-400 rounded-xl"
                  >
                    <Scale size={14} />
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">عیار:</label>
                <input
                  type="number"
                  value={manualPurity}
                  onChange={(e) => setManualPurity(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">اجرت (%):</label>
                <input
                  type="number"
                  value={manualMakingFee}
                  onChange={(e) => setManualMakingFee(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-2 py-2 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">سود (%):</label>
                <input
                  type="number"
                  value={manualProfitPercent}
                  onChange={(e) => setManualProfitPercent(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-2 py-2 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">مالیات (%):</label>
                <input
                  type="number"
                  value={manualTaxPercent}
                  onChange={(e) => setManualTaxPercent(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-2 py-2 font-mono"
                />
              </div>
            </div>

            <button
              onClick={handleAddManualItem}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl border border-amber-500/30 transition-all flex items-center justify-center gap-1.5"
            >
              <Plus size={15} />
              <span>افزودن این قلم به فاکتور</span>
            </button>
          </div>
        </div>
      </div>

      {/* PC-POS Payment Processing Modal */}
      <PcPosModal
        isOpen={isPcPosModalOpen}
        onClose={() => setIsPcPosModalOpen(false)}
        terminals={posTerminals}
        amountToman={targetSplitForPos ? Number(targetSplitForPos.amount) : 0}
        invoiceNumber={`INV-${Date.now().toString().slice(-4)}`}
        payerName={newCustomerName || contacts.find(c => c.id === selectedContactId)?.name || 'مشتری ویترین'}
        onSuccess={handlePosTransactionSuccess}
      />
    </div>
  );
};
