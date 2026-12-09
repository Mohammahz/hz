import React, { useState } from 'react';
import { 
  FileText, Search, Filter, Trash2, Edit3, 
  Printer, ArrowUpRight, Scale, User, DollarSign, 
  CreditCard, Banknote, Calendar, CheckCircle2, 
  AlertCircle, Sparkles, X, Plus, Eye, ArrowLeftRight,
  RefreshCw, Check, Clock, ChevronRight, Layers, Tag,
  Wallet, Landmark, Coins, Zap, Send, ShieldCheck, FileCheck, UserPlus
} from 'lucide-react';
import { 
  SaleInvoice, Product, Contact, BankAccount, CashBox, 
  SaleItem, TradeInItem, PaymentEntry, ProductCategory, PosTerminal 
} from '../types';
import { calculateGoldItemPrice, calculateScrapOrTradeInGold } from '../services/goldCalculatorService';
import { convertTo750Weight } from '../services/purityService';
import { useCurrency } from '../utils/currencyHelper';
import { storageService } from '../services/storageService';

interface InvoicesViewProps {
  invoices: SaleInvoice[];
  contacts?: Contact[];
  products?: Product[];
  bankAccounts?: BankAccount[];
  cashboxes?: CashBox[];
  posTerminals?: PosTerminal[];
  goldRate18k?: number;
  onPrintInvoice: (invoice: SaleInvoice) => void;
  onUpdateInvoice: (invoice: SaleInvoice) => void;
  onDeleteInvoice: (invoiceId: string) => void;
  onOpenScaleForField?: (callback: (w: number) => void) => void;
  onNavigateToNewSale: () => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  invoices,
  contacts = [],
  products = [],
  bankAccounts = [],
  cashboxes = [],
  posTerminals = [],
  goldRate18k = 0,
  onPrintInvoice,
  onUpdateInvoice,
  onDeleteInvoice,
  onOpenScaleForField,
  onNavigateToNewSale,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPaymentFilter, setSelectedPaymentFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // View Details Modal
  const [viewingInvoice, setViewingInvoice] = useState<SaleInvoice | null>(null);
  const [invoiceToDelete, setInvoiceToDelete] = useState<SaleInvoice | null>(null);

  // Edit Modal State
  const [editingInvoice, setEditingInvoice] = useState<SaleInvoice | null>(null);
  const [editTab, setEditTab] = useState<'general' | 'items' | 'tradeIns' | 'payments'>('general');

  // Form states for active edit session
  const [editCustomerName, setEditCustomerName] = useState<string>('');
  const [editCustomerPhone, setEditCustomerPhone] = useState<string>('');
  const [editContactId, setEditContactId] = useState<string>('');
  const [editIssueDate, setEditIssueDate] = useState<string>('');
  const [editIssueTime, setEditIssueTime] = useState<string>('');
  const [editGoldRate18k, setEditGoldRate18k] = useState<number>(0);
  const [editOperatorName, setEditOperatorName] = useState<string>('');
  const [editStatus, setEditStatus] = useState<'completed' | 'draft' | 'cancelled' | 'returned'>('completed');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editDiscount, setEditDiscount] = useState<number>(0);

  // Editable Items & TradeIns & Payments
  const [editItems, setEditItems] = useState<SaleItem[]>([]);
  const [editTradeIns, setEditTradeIns] = useState<TradeInItem[]>([]);
  const [editPayments, setEditPayments] = useState<PaymentEntry[]>([]);

  // Add Item in Edit Modal
  const [isAddItemDrawerOpen, setIsAddItemDrawerOpen] = useState<boolean>(false);
  const [manualItemName, setManualItemName] = useState<string>('طلای ساخته شده');
  const [manualItemWeight, setManualItemWeight] = useState<number>(0);
  const [manualItemStoneWeight, setManualItemStoneWeight] = useState<number>(0);
  const [manualItemPurity, setManualItemPurity] = useState<number>(750);
  const [manualItemFeeRate, setManualItemFeeRate] = useState<number>(12);
  const [manualItemFeeType, setManualItemFeeType] = useState<'percent' | 'fixed_rial'>('percent');
  const [selectedInventoryProdId, setSelectedInventoryProdId] = useState<string>('');

  // Add Trade-in in Edit Modal
  const [isAddTradeInOpen, setIsAddTradeInOpen] = useState<boolean>(false);
  const [newTradeDesc, setNewTradeDesc] = useState<string>('طلای متفرقه / شکسته');
  const [newTradeWeight, setNewTradeWeight] = useState<number>(0);
  const [newTradePurity, setNewTradePurity] = useState<number>(745);

  // Add Payment in Edit Modal
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState<boolean>(false);
  const [newPaymentType, setNewPaymentType] = useState<'pos' | 'cash' | 'check' | 'account_credit'>('pos');
  const [newPaymentAmount, setNewPaymentAmount] = useState<number>(0);
  const [newPaymentCashBoxId, setNewPaymentCashBoxId] = useState<string>(cashboxes[0]?.id || '');
  const [newPaymentPosMethod, setNewPaymentPosMethod] = useState<'pos_terminal' | 'direct_bank'>('pos_terminal');
  const [newPaymentPosTerminalId, setNewPaymentPosTerminalId] = useState<string>(posTerminals[0]?.id || '');
  const [newPaymentBankId, setNewPaymentBankId] = useState<string>(bankAccounts[0]?.id || '');
  const [newPaymentRefCode, setNewPaymentRefCode] = useState<string>('');
  const [newPaymentCheckNumber, setNewPaymentCheckNumber] = useState<string>('');
  const [newPaymentCheckDueDate, setNewPaymentCheckDueDate] = useState<string>('1403/12/29');
  const [newPaymentCheckBank, setNewPaymentCheckBank] = useState<string>('ملی');

  // Quick Settlement Modal State (تسویه سریع و چندگانه مانده فاکتور)
  const [settlingInvoice, setSettlingInvoice] = useState<SaleInvoice | null>(null);
  const [settleAmount, setSettleAmount] = useState<number>(0);
  const [settlePaymentType, setSettlePaymentType] = useState<'pos' | 'cash' | 'check'>('pos');
  const [settleDestinationType, setSettleDestinationType] = useState<'pos_terminal' | 'bank_account' | 'custom_account' | 'cashbox'>('pos_terminal');
  const [settlePosTerminalId, setSettlePosTerminalId] = useState<string>(posTerminals[0]?.id || '');
  const [settleBankAccountId, setSettleBankAccountId] = useState<string>(bankAccounts[0]?.id || '');
  const [settleCashBoxId, setSettleCashBoxId] = useState<string>(cashboxes[0]?.id || '');
  const [settleCustomAccountName, setSettleCustomAccountName] = useState<string>('');
  const [settleCustomAccountNumber, setSettleCustomAccountNumber] = useState<string>('');
  const [settleRefCode, setSettleRefCode] = useState<string>('');
  const [settleCheckNumber, setSettleCheckNumber] = useState<string>('');
  const [settleCheckDueDate, setSettleCheckDueDate] = useState<string>('1404/02/15');
  const [settleCheckBank, setSettleCheckBank] = useState<string>('ملی');
  const [settleNotes, setSettleNotes] = useState<string>('');
  const [settleFeedback, setSettleFeedback] = useState<string | null>(null);

  const openQuickSettlementModal = (inv: SaleInvoice) => {
    setSettlingInvoice(inv);
    
    // Calculate required amount (if gold-weight stabilized, adjust by current live rate if available)
    let initialAmount = inv.remainingBalance;
    if (inv.debtType === 'gold_weight' && inv.remainingBalanceGoldWeight && goldRate18k > 0) {
      initialAmount = Math.round(inv.remainingBalanceGoldWeight * goldRate18k);
    }
    setSettleAmount(initialAmount);
    setSettlePaymentType('pos');
    setSettleDestinationType('pos_terminal');
    setSettlePosTerminalId(posTerminals[0]?.id || '');
    setSettleBankAccountId(bankAccounts[0]?.id || '');
    setSettleCashBoxId(cashboxes[0]?.id || '');
    setSettleCustomAccountName('');
    setSettleCustomAccountNumber('');
    setSettleRefCode('');
    setSettleCheckNumber('');
    setSettleCheckDueDate('1404/02/15');
    setSettleCheckBank('ملی');
    setSettleNotes(`تسویه مانده فاکتور #${inv.invoiceNumber}`);
    setSettleFeedback(null);
  };

  const handleExecuteSettlement = () => {
    if (!settlingInvoice || settleAmount <= 0) return;

    let destinationTitle = '';
    let bankTitle = '';

    if (settlePaymentType === 'cash') {
      const box = cashboxes.find(c => c.id === settleCashBoxId) || cashboxes[0];
      destinationTitle = box ? (box.title || (box as any).name || 'صندوق اصلی') : 'صندوق اصلی';
    } else if (settlePaymentType === 'pos') {
      if (settleDestinationType === 'pos_terminal') {
        const term = posTerminals.find(t => t.id === settlePosTerminalId) || posTerminals[0];
        destinationTitle = term ? (term.name || term.title || 'کارتخوان') : 'کارتخوان';
        bankTitle = term ? term.bankName : 'بانک';
      } else if (settleDestinationType === 'bank_account') {
        const bank = bankAccounts.find(b => b.id === settleBankAccountId) || bankAccounts[0];
        destinationTitle = bank ? `${bank.bankName} (${bank.accountNumber})` : 'واریز بانکی';
        bankTitle = bank?.bankName || 'بانک';
      } else if (settleDestinationType === 'custom_account') {
        destinationTitle = `حساب آزاد: ${settleCustomAccountName || 'شخص'} (${settleCustomAccountNumber})`;
      }
    } else if (settlePaymentType === 'check') {
      destinationTitle = `چک صیادی #${settleCheckNumber} بانک ${settleCheckBank}`;
    }

    const newPayment: PaymentEntry = {
      id: `set-pay-${Date.now()}`,
      type: settlePaymentType,
      amount: settleAmount,
      referenceId: settleRefCode.trim() || undefined,
      paymentDestinationType: settlePaymentType === 'cash' ? 'cashbox' : settleDestinationType,
      posTerminalId: settleDestinationType === 'pos_terminal' ? settlePosTerminalId : undefined,
      posTerminalTitle: settleDestinationType === 'pos_terminal' ? destinationTitle : undefined,
      bankAccountId: settleDestinationType === 'bank_account' ? settleBankAccountId : undefined,
      bankAccountTitle: bankTitle || undefined,
      cashBoxId: settlePaymentType === 'cash' ? settleCashBoxId : undefined,
      cashBoxTitle: settlePaymentType === 'cash' ? destinationTitle : undefined,
      customAccountName: settleDestinationType === 'custom_account' ? settleCustomAccountName : undefined,
      customAccountNumber: settleDestinationType === 'custom_account' ? settleCustomAccountNumber : undefined,
      checkNumber: settlePaymentType === 'check' ? settleCheckNumber : undefined,
      checkDueDate: settlePaymentType === 'check' ? settleCheckDueDate : undefined,
      checkBank: settlePaymentType === 'check' ? settleCheckBank : undefined,
    };

    const updated = storageService.addSettlementPaymentToInvoice(settlingInvoice.id, newPayment, 'مدیریت فروشگاه');
    if (updated) {
      onUpdateInvoice(updated);
      setSettleFeedback(`تسویه مبلغ ${formatCurrency(settleAmount)} ${currencyLabel} با موفقیت ثبت و سند حسابداری صادر گردید.`);
      setTimeout(() => {
        setSettlingInvoice(null);
        setSettleFeedback(null);
      }, 1000);
    }
  };

  // Open Edit Modal with full cloned deep state
  const openEditModal = (inv: SaleInvoice) => {
    setEditingInvoice(inv);
    setEditTab('general');
    setEditCustomerName(inv.contactName);
    setEditCustomerPhone(inv.contactPhone);
    setEditContactId(inv.contactId || '');
    setEditIssueDate(inv.issueDate);
    setEditIssueTime(inv.issueTime || '');
    setEditGoldRate18k(inv.goldRate18k);
    setEditOperatorName(inv.operatorName || 'مدیریت');
    setEditStatus(inv.status);
    setEditNotes(inv.notes || '');
    setEditDiscount(inv.discount || 0);

    // Deep copy items, tradeIns, payments
    setEditItems(JSON.parse(JSON.stringify(inv.items || [])));
    setEditTradeIns(JSON.parse(JSON.stringify(inv.tradeIns || [])));
    setEditPayments(JSON.parse(JSON.stringify(inv.payments || [])));

    setIsAddItemDrawerOpen(false);
    setIsAddTradeInOpen(false);
    setIsAddPaymentOpen(false);
  };

  // Recalculate single item price with current rate
  const recalculateSingleItem = (item: SaleItem, currentRate: number): SaleItem => {
    const netGoldWeight = Math.max(0, (item.weight || 0) - (item.stoneWeight || 0));
    const calc = calculateGoldItemPrice({
      netGoldWeight,
      purity: item.purity || 750,
      goldRate18k: currentRate,
      makingFee: item.makingFeeRate || 0,
      makingFeeType: item.makingFeeType || 'percent',
      profitPercent: 7,
      taxPercent: 10,
      discount: 0,
    });

    return {
      ...item,
      netGoldWeight,
      equivalent750Weight: calc.equivalent750Weight,
      goldBasePrice: calc.goldBasePrice,
      makingFeeAmount: calc.makingFeeAmount,
      profitAmount: calc.profitAmount,
      taxAmount: calc.taxAmount,
      totalPrice: calc.finalPrice,
    };
  };

  // Update item field
  const handleItemFieldChange = (index: number, field: keyof SaleItem, value: any) => {
    const updated = [...editItems];
    const target = { ...updated[index], [field]: value };
    updated[index] = recalculateSingleItem(target, editGoldRate18k);
    setEditItems(updated);
  };

  // Remove item
  const handleRemoveItem = (index: number) => {
    setEditItems(editItems.filter((_, i) => i !== index));
  };

  // Recalculate all items when rate changes
  const handleApplyNewRateToAllItems = () => {
    if (editGoldRate18k <= 0) return;
    const updated = editItems.map(it => recalculateSingleItem(it, editGoldRate18k));
    setEditItems(updated);

    // Also update trade-ins
    const updatedTradeIns = editTradeIns.map(trd => {
      const eq = convertTo750Weight(trd.weight, trd.purity);
      return {
        ...trd,
        ratePerGram750: editGoldRate18k,
        equivalent750Weight: eq,
        totalValue: Math.round(eq * editGoldRate18k),
      };
    });
    setEditTradeIns(updatedTradeIns);
  };

  // Add Item to edit list
  const handleAddNewItem = () => {
    let newItem: SaleItem;
    if (selectedInventoryProdId) {
      const prod = products.find(p => p.id === selectedInventoryProdId);
      if (!prod) return;
      const netWeight = Math.max(0, prod.weight - (prod.stoneWeight || 0));
      const calc = calculateGoldItemPrice({
        netGoldWeight: netWeight,
        purity: prod.purity,
        goldRate18k: editGoldRate18k,
        makingFee: prod.makingFee,
        makingFeeType: prod.makingFeeType,
        profitPercent: prod.profitPercent || 7,
        taxPercent: prod.taxPercent || 10,
        discount: 0,
      });

      newItem = {
        productId: prod.id,
        productName: prod.name,
        barcode: prod.barcode,
        category: prod.category,
        weight: prod.weight,
        stoneWeight: prod.stoneWeight || 0,
        netGoldWeight: netWeight,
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
    } else {
      if (manualItemWeight <= 0) return;
      const netWeight = Math.max(0, manualItemWeight - manualItemStoneWeight);
      const calc = calculateGoldItemPrice({
        netGoldWeight: netWeight,
        purity: manualItemPurity,
        goldRate18k: editGoldRate18k,
        makingFee: manualItemFeeRate,
        makingFeeType: manualItemFeeType,
        profitPercent: 7,
        taxPercent: 10,
        discount: 0,
      });

      newItem = {
        productId: `custom-${Date.now()}`,
        productName: manualItemName.trim() || 'طلای ساخته شده',
        barcode: `MAN-${Date.now().toString().slice(-4)}`,
        category: 'miscellaneous',
        weight: manualItemWeight,
        stoneWeight: manualItemStoneWeight,
        netGoldWeight: netWeight,
        purity: manualItemPurity,
        equivalent750Weight: calc.equivalent750Weight,
        goldBasePrice: calc.goldBasePrice,
        makingFeeAmount: calc.makingFeeAmount,
        profitAmount: calc.profitAmount,
        taxAmount: calc.taxAmount,
        totalPrice: calc.finalPrice,
        makingFeeRate: manualItemFeeRate,
        makingFeeType: manualItemFeeType,
      };
    }

    setEditItems([...editItems, newItem]);
    setIsAddItemDrawerOpen(false);
    setSelectedInventoryProdId('');
    setManualItemWeight(0);
    setManualItemStoneWeight(0);
  };

  // Add Trade-in
  const handleAddTradeIn = () => {
    if (newTradeWeight <= 0) return;
    const eq = convertTo750Weight(newTradeWeight, newTradePurity);
    const totalVal = Math.round(eq * (editGoldRate18k || 0));

    const item: TradeInItem = {
      id: `trd-${Date.now()}`,
      description: newTradeDesc.trim() || 'طلای کهنه متفرقه',
      weight: newTradeWeight,
      purity: newTradePurity,
      equivalent750Weight: eq,
      ratePerGram750: editGoldRate18k,
      totalValue: totalVal,
    };

    setEditTradeIns([...editTradeIns, item]);
    setNewTradeWeight(0);
    setIsAddTradeInOpen(false);
  };

  const handleRemoveTradeIn = (id: string) => {
    setEditTradeIns(editTradeIns.filter(t => t.id !== id));
  };

  // Add Payment
  const handleAddPayment = () => {
    if (newPaymentAmount <= 0) return;

    let pEntry: PaymentEntry = {
      id: `pay-${Date.now()}`,
      type: newPaymentType,
      amount: newPaymentAmount,
    };

    if (newPaymentType === 'cash') {
      const box = cashboxes.find(c => c.id === newPaymentCashBoxId) || cashboxes[0];
      pEntry.cashBoxId = box ? box.id : undefined;
      pEntry.cashBoxTitle = box ? (box.title || (box as any).name || 'صندوق اصلی') : 'صندوق اصلی';
    } else if (newPaymentType === 'pos') {
      if (newPaymentPosMethod === 'pos_terminal') {
        const terminal = posTerminals.find(t => t.id === newPaymentPosTerminalId) || posTerminals[0];
        const linkedBank = terminal ? bankAccounts.find(b => b.id === terminal.bankAccountId) : undefined;
        pEntry.paymentDestinationType = 'pos_terminal';
        pEntry.posTerminalId = terminal?.id;
        pEntry.posTerminalTitle = terminal ? (terminal.name || terminal.title || `پایانه ${terminal.terminalNumber}`) : 'کارتخوان';
        pEntry.bankAccountId = linkedBank ? linkedBank.id : terminal?.bankAccountId;
        pEntry.bankAccountTitle = linkedBank ? linkedBank.bankName : (terminal ? terminal.bankName : 'بانک');
        pEntry.referenceId = newPaymentRefCode.trim() || `POS-${Date.now().toString().slice(-6)}`;
      } else {
        const bank = bankAccounts.find(b => b.id === newPaymentBankId) || bankAccounts[0];
        pEntry.paymentDestinationType = 'bank_account';
        pEntry.bankAccountId = bank?.id;
        pEntry.bankAccountTitle = bank ? `${bank.bankName} (${bank.accountNumber})` : 'حساب بانکی';
        pEntry.referenceId = newPaymentRefCode.trim() || `TRF-${Date.now().toString().slice(-6)}`;
      }
    } else if (newPaymentType === 'check') {
      pEntry.checkNumber = newPaymentCheckNumber;
      pEntry.checkDueDate = newPaymentCheckDueDate;
      pEntry.checkBank = newPaymentCheckBank;
    }

    setEditPayments([...editPayments, pEntry]);
    setNewPaymentAmount(0);
    setNewPaymentRefCode('');
    setIsAddPaymentOpen(false);
  };

  const handleRemovePayment = (id: string) => {
    setEditPayments(editPayments.filter(p => p.id !== id));
  };

  // Mathematical live calculations for the edited invoice
  const computedRawGoldPrice = editItems.reduce((s, it) => s + (it.goldBasePrice || 0), 0);
  const computedMakingFee = editItems.reduce((s, it) => s + (it.makingFeeAmount || 0), 0);
  const computedProfit = editItems.reduce((s, it) => s + (it.profitAmount || 0), 0);
  const computedTax = editItems.reduce((s, it) => s + (it.taxAmount || 0), 0);
  const computedItemsPrice = editItems.reduce((s, it) => s + (it.totalPrice || 0), 0);
  const computedTradeInValue = editTradeIns.reduce((s, trd) => s + (trd.totalValue || 0), 0);
  const computedFinalPayable = Math.max(0, computedItemsPrice - computedTradeInValue - editDiscount);
  const computedPaidAmount = editPayments.reduce((s, p) => s + (p.amount || 0), 0) + computedTradeInValue;
  const computedRemainingBalance = Math.max(0, computedFinalPayable - editPayments.reduce((s, p) => s + (p.amount || 0), 0));
  const computedTotalWeight = editItems.reduce((s, it) => s + (it.weight || 0), 0);

  // Quick payment autofill helpers
  const handleSetExactPosPayment = () => {
    const needed = Math.max(0, computedFinalPayable);
    const bank = bankAccounts[0];
    setEditPayments([
      {
        id: `pay-${Date.now()}`,
        type: 'pos',
        amount: needed,
        bankAccountId: bank?.id,
        bankAccountTitle: bank ? `${bank.bankName} (${bank.accountNumber})` : 'دستگاه پوز',
      }
    ]);
  };

  const handleSetExactCashPayment = () => {
    const needed = Math.max(0, computedFinalPayable);
    setEditPayments([
      {
        id: `pay-${Date.now()}`,
        type: 'cash',
        amount: needed,
      }
    ]);
  };

  // Save changes handler
  const handleSaveEditInvoice = (andPrint: boolean = false) => {
    if (!editingInvoice) return;

    const updatedInvoice: SaleInvoice = {
      ...editingInvoice,
      contactId: editContactId,
      contactName: editCustomerName.trim() || 'مشتری آزاد',
      contactPhone: editCustomerPhone.trim(),
      issueDate: editIssueDate.trim() || editingInvoice.issueDate,
      issueTime: editIssueTime.trim() || editingInvoice.issueTime,
      goldRate18k: editGoldRate18k,
      operatorName: editOperatorName.trim() || 'مدیریت',
      status: editStatus,
      notes: editNotes.trim(),
      items: editItems,
      tradeIns: editTradeIns,
      payments: editPayments,
      totalRawGoldPrice: computedRawGoldPrice,
      totalMakingFee: computedMakingFee,
      totalProfit: computedProfit,
      totalTax: computedTax,
      totalItemsPrice: computedItemsPrice,
      totalTradeInValue: computedTradeInValue,
      discount: editDiscount,
      finalPayable: computedFinalPayable,
      paidAmount: computedPaidAmount,
      remainingBalance: computedRemainingBalance,
    };

    onUpdateInvoice(updatedInvoice);
    setEditingInvoice(null);

    if (andPrint) {
      setTimeout(() => {
        onPrintInvoice(updatedInvoice);
      }, 150);
    }
  };

  // Filter invoices for table
  const filtered = invoices.filter((inv) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = 
      inv.invoiceNumber.toLowerCase().includes(query) ||
      inv.contactName.toLowerCase().includes(query) ||
      inv.contactPhone.includes(query) ||
      inv.items.some(it => it.productName.toLowerCase().includes(query) || it.barcode.includes(query));

    let matchesPayment = true;
    if (selectedPaymentFilter === 'pos') {
      matchesPayment = inv.payments.some(p => p.type === 'pos');
    } else if (selectedPaymentFilter === 'cash') {
      matchesPayment = inv.payments.some(p => p.type === 'cash');
    } else if (selectedPaymentFilter === 'check') {
      matchesPayment = inv.payments.some(p => p.type === 'check');
    } else if (selectedPaymentFilter === 'trade_in') {
      matchesPayment = (inv.tradeIns && inv.tradeIns.length > 0) || inv.payments.some(p => p.type === 'gold_trade_in');
    } else if (selectedPaymentFilter === 'credit') {
      matchesPayment = inv.remainingBalance > 0;
    }

    const matchesStatus = selectedStatusFilter === 'all' || inv.status === selectedStatusFilter;

    return matchesSearch && matchesPayment && matchesStatus;
  });

  // KPI Calculations
  const totalSalesVolume = invoices.reduce((sum, inv) => sum + (inv.finalPayable || 0), 0);
  const totalGoldWeightSold = invoices.reduce((sum, inv) => {
    const itemsWeight = inv.items.reduce((s, it) => s + (it.weight || 0), 0);
    return sum + itemsWeight;
  }, 0);
  const totalRemainingCredit = invoices.reduce((sum, inv) => sum + (inv.remainingBalance || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <FileText className="text-amber-400" size={20} />
            <span>مدیریت فاکتورهای فروش</span>
          </h2>
        </div>

        <button
          onClick={onNavigateToNewSale}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
        >
          <Plus size={16} />
          <span>صدور فاکتور جدید</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>تعداد کل فاکتورها</span>
            <FileText size={16} className="text-amber-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">
            {invoices.length} <span className="text-xs font-sans text-slate-400 font-normal">عدد</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            شامل فاکتورهای نقدی، کارتخوان، تعویضی و نسیه
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>مجموع فروش ریالی</span>
            <DollarSign size={16} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {formatCurrency(totalSalesVolume)} <span className="text-xs font-sans text-slate-400 font-normal">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            خالص مبلغ فاکتورها پس از کسر تخفیف و طلای کهنه
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>وزن کل طلای فروخته‌شده</span>
            <Scale size={16} className="text-amber-300" />
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono">
            {totalGoldWeightSold.toFixed(3)} <span className="text-xs font-sans text-slate-400 font-normal">گرم</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            خروج رسمی از ویترین و گاوصندوق
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>مانده مطالبات نسیه</span>
            <CreditCard size={16} className="text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono">
            {formatCurrency(totalRemainingCredit)} <span className="text-xs font-sans text-slate-400 font-normal">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            بدهی باقیمانده خریداران در فاکتورها
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center gap-3 bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute right-3 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="جستجو بر اساس شماره فاکتور، نام مشتری، شماره تلفن یا بارکد کالا..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:border-amber-500 placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedPaymentFilter}
            onChange={(e) => setSelectedPaymentFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
          >
            <option value="all">همه روش‌های پرداخت</option>
            <option value="pos">کارت‌خوان (POS)</option>
            <option value="cash">نقدی</option>
            <option value="check">چک صیادی</option>
            <option value="trade_in">طلای کهنه تعویضی</option>
            <option value="credit">نسیه / مانده‌دار</option>
          </select>

          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="completed">تکمیل شده</option>
            <option value="draft">پیش‌فاکتور</option>
            <option value="cancelled">باطل شده</option>
            <option value="returned">مرجوعی</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-bold">
                <th className="p-3.5 text-center w-12">#</th>
                <th className="p-3.5">شماره فاکتور</th>
                <th className="p-3.5">خریدار / مشتری</th>
                <th className="p-3.5 text-center">تاریخ و ساعت</th>
                <th className="p-3.5 text-center">تعداد و وزن اقلام</th>
                <th className="p-3.5 text-center">مظنه ۱۸ عیار فاکتور</th>
                <th className="p-3.5 text-center">مبلغ کل قابل پرداخت</th>
                <th className="p-3.5 text-center">روش‌های تسویه</th>
                <th className="p-3.5 text-center">وضعیت</th>
                <th className="p-3.5 text-center w-36">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((inv, idx) => {
                const totalWeight = inv.items.reduce((s, it) => s + (it.weight || 0), 0);
                const isFullyPaid = inv.remainingBalance <= 0;

                return (
                  <tr key={inv.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="p-3.5 text-center font-mono text-slate-500">{idx + 1}</td>
                    <td className="p-3.5 font-bold text-amber-300 font-mono">
                      #{inv.invoiceNumber}
                    </td>
                    <td className="p-3.5">
                      <div className="font-medium text-slate-200">{inv.contactName}</div>
                      {inv.contactPhone && (
                        <div className="text-[11px] text-slate-500 font-mono">{inv.contactPhone}</div>
                      )}
                    </td>
                    <td className="p-3.5 text-center font-mono text-slate-400">
                      <div>{inv.issueDate}</div>
                      {inv.issueTime && (
                        <div className="text-[10px] text-slate-600">{inv.issueTime}</div>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="font-bold text-slate-200">{inv.items.length} قلم</span>
                      <span className="text-[11px] text-amber-400 font-mono block">({totalWeight.toFixed(3)}g)</span>
                    </td>
                    <td className="p-3.5 text-center font-mono text-slate-300">
                      {formatCurrency(inv.goldRate18k || 0)} {currencySymbol}
                    </td>
                    <td className="p-3.5 text-center font-mono font-black text-amber-400 text-sm">
                      {formatCurrency(inv.finalPayable || 0)} {currencySymbol}
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex flex-wrap items-center justify-center gap-1">
                        {inv.payments.map((p, pIdx) => (
                          <span
                            key={pIdx}
                            className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700"
                          >
                            {p.type === 'pos' && 'کارتخوان'}
                            {p.type === 'cash' && 'نقدی'}
                            {p.type === 'check' && 'چک'}
                            {p.type === 'gold_trade_in' && 'طلای کهنه'}
                            {p.type === 'account_credit' && 'اعتباری'}
                          </span>
                        ))}
                        {inv.remainingBalance > 0 && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-950 text-rose-400 border border-rose-800">
                            مانده: {formatCurrency(inv.remainingBalance)} {currencySymbol}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === 'completed'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : inv.status === 'cancelled'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}>
                        {inv.status === 'completed' && (isFullyPaid ? 'تسویه کامل' : 'دارای مانده')}
                        {inv.status === 'draft' && 'پیش‌فاکتور'}
                        {inv.status === 'cancelled' && 'باطل شده'}
                        {inv.status === 'returned' && 'مرجوعی'}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {inv.remainingBalance > 0 && (
                          <button
                            onClick={() => openQuickSettlementModal(inv)}
                            title="تسویه سریع و دریافت مانده بدهی فاکتور"
                            className="p-1.5 text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 hover:text-slate-950 hover:bg-emerald-500 rounded-lg transition-all cursor-pointer shadow-sm"
                          >
                            <Wallet size={15} />
                          </button>
                        )}
                        <button
                          onClick={() => setViewingInvoice(inv)}
                          title="مشاهده جزئیات فاکتور"
                          className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => onPrintInvoice(inv)}
                          title="چاپ رسمی فاکتور طلا"
                          className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <Printer size={15} />
                        </button>
                        <button
                          onClick={() => openEditModal(inv)}
                          title="ویرایش کامل فاکتور"
                          className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => setInvoiceToDelete(inv)}
                          title="حذف و ابطال فاکتور"
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-14 text-center text-slate-500">
                    <FileText size={32} className="mx-auto mb-2 opacity-40 text-slate-600" />
                    هیچ فاکتوری با فیلترهای جستجو یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Full Details Modal */}
      {viewingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="text-amber-400" size={18} />
                <span className="text-sm font-bold text-slate-100">
                  جزئیات کامل فاکتور #{viewingInvoice.invoiceNumber}
                </span>
              </div>
              <button onClick={() => setViewingInvoice(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Customer & General Info */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-500 block">نام خریدار:</span>
                  <span className="font-bold text-slate-200">{viewingInvoice.contactName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">شماره تماس:</span>
                  <span className="font-mono text-slate-300">{viewingInvoice.contactPhone || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">تاریخ صدور:</span>
                  <span className="font-mono text-slate-300">{viewingInvoice.issueDate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">نرخ ۱۸ عیار:</span>
                  <span className="font-mono text-amber-300 font-bold">{formatCurrency(viewingInvoice.goldRate18k || 0)} {currencySymbol}</span>
                </div>
              </div>

              {/* Items List */}
              <div>
                <div className="font-bold text-slate-300 mb-2">اقلام طلا و جواهر فروخته‌شده:</div>
                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                      <tr>
                        <th className="p-2.5">شرح کالا</th>
                        <th className="p-2.5 text-center">وزن کل (گرم)</th>
                        <th className="p-2.5 text-center">عیار</th>
                        <th className="p-2.5 text-center">اجرت</th>
                        <th className="p-2.5 text-center">مبلغ نهایی قلم</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {viewingInvoice.items.map((it, i) => (
                        <tr key={i}>
                          <td className="p-2.5 text-slate-200">
                            <div>{it.productName}</div>
                            <div className="text-[10px] text-slate-500 font-mono">بارکد: {it.barcode}</div>
                          </td>
                          <td className="p-2.5 text-center font-mono text-amber-300 font-bold">{(it.weight || 0).toFixed(3)}g</td>
                          <td className="p-2.5 text-center font-mono text-slate-300">{it.purity}</td>
                          <td className="p-2.5 text-center font-mono text-slate-400">{it.makingFeeRate}%</td>
                          <td className="p-2.5 text-center font-mono font-bold text-slate-100">{formatCurrency(it.totalPrice || 0)} {currencySymbol}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Trade-Ins if any */}
              {viewingInvoice.tradeIns && viewingInvoice.tradeIns.length > 0 && (
                <div>
                  <div className="font-bold text-amber-400 mb-2">طلای کهنه / متفرقه تعویضی دریافتی:</div>
                  <div className="border border-slate-800 rounded-xl overflow-hidden bg-amber-500/5">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                        <tr>
                          <th className="p-2">شرح</th>
                          <th className="p-2 text-center">وزن (گرم)</th>
                          <th className="p-2 text-center">عیار</th>
                          <th className="p-2 text-center">ارزش تعویضی</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {viewingInvoice.tradeIns.map((trd, i) => (
                          <tr key={i}>
                            <td className="p-2 text-slate-300">{trd.description}</td>
                            <td className="p-2 text-center font-mono text-slate-300">{trd.weight}g</td>
                            <td className="p-2 text-center font-mono text-slate-400">{trd.purity}</td>
                            <td className="p-2 text-center font-mono text-emerald-400 font-bold">{formatCurrency(trd.totalValue)} {currencySymbol}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Totals Breakdown */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>جمع ناخالص کالاها:</span>
                  <span className="font-mono text-slate-200">{formatCurrency(viewingInvoice.totalItemsPrice || 0)} {currencyLabel}</span>
                </div>
                {viewingInvoice.discount > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>تخفیف اعمال‌شده:</span>
                    <span className="font-mono">-{formatCurrency(viewingInvoice.discount)} {currencyLabel}</span>
                  </div>
                )}
                {viewingInvoice.totalTradeInValue > 0 && (
                  <div className="flex justify-between text-amber-400">
                    <span>کسر ارزش طلای کهنه تعویضی:</span>
                    <span className="font-mono">-{formatCurrency(viewingInvoice.totalTradeInValue)} {currencyLabel}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm text-amber-300 pt-2 border-t border-slate-800">
                  <span>مبلغ کل نهایی فاکتور:</span>
                  <span className="font-mono">{formatCurrency(viewingInvoice.finalPayable || 0)} {currencyLabel}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {viewingInvoice.remainingBalance > 0 && (
                  <button
                    onClick={() => {
                      const inv = viewingInvoice;
                      setViewingInvoice(null);
                      openQuickSettlementModal(inv);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black rounded-xl shadow transition-colors text-xs cursor-pointer"
                  >
                    <Wallet size={15} />
                    <span>ثبت تسویه مانده ({formatCurrency(viewingInvoice.remainingBalance)} {currencyLabel})</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    const inv = viewingInvoice;
                    setViewingInvoice(null);
                    onPrintInvoice(inv);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow transition-colors text-xs cursor-pointer"
                >
                  <Printer size={15} />
                  <span>چاپ فاکتور رسمی</span>
                </button>
                <button
                  onClick={() => {
                    const inv = viewingInvoice;
                    setViewingInvoice(null);
                    openEditModal(inv);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-blue-300 font-bold rounded-xl transition-colors text-xs cursor-pointer"
                >
                  <Edit3 size={14} />
                  <span>ویرایش این فاکتور</span>
                </button>
              </div>

              <button
                onClick={() => setViewingInvoice(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors text-xs cursor-pointer"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* Quick Settlement Modal (ثبت تسویه و دریافت مانده نسیه فاکتور) */}
      {/* ========================================================= */}
      {settlingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-emerald-500/40 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Wallet size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <span>ثبت تسویه و دریافت مانده فاکتور</span>
                    <span className="text-amber-400 font-mono">#{settlingInvoice.invoiceNumber}</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    خریدار: <strong className="text-slate-200">{settlingInvoice.contactName}</strong>
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSettlingInvoice(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Feedback banner */}
              {settleFeedback && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-500 text-emerald-300 rounded-xl flex items-center gap-2 font-bold animate-in fade-in">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  <span>{settleFeedback}</span>
                </div>
              )}

              {/* Balance Summary Box */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-500 block">مبلغ کل فاکتور:</span>
                    <span className="font-mono text-slate-200 font-bold">{formatCurrency(settlingInvoice.finalPayable)} {currencyLabel}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">پرداخت‌شده قبلی:</span>
                    <span className="font-mono text-emerald-400 font-bold">{formatCurrency(settlingInvoice.paidAmount)} {currencyLabel}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-1 border-r border-slate-800 pr-3">
                    <span className="text-[10px] text-rose-400 font-bold block">مانده بدهی فعلی:</span>
                    <span className="font-mono text-rose-400 font-black text-sm">{formatCurrency(settlingInvoice.remainingBalance)} {currencyLabel}</span>
                  </div>
                </div>

                {/* Gold Debt note if applicable */}
                {settlingInvoice.debtType === 'gold_weight' && (
                  <div className="bg-amber-950/40 border border-amber-800/60 p-2.5 rounded-lg flex items-center justify-between text-[11px] text-amber-300">
                    <span className="flex items-center gap-1.5">
                      <Scale size={14} className="text-amber-400" />
                      <span>تثبیت وزنی طلا:</span>
                    </span>
                    <span className="font-mono font-bold text-amber-300">
                      {settlingInvoice.remainingBalanceGoldWeight || (settlingInvoice.goldRate18k > 0 ? (settlingInvoice.remainingBalance / settlingInvoice.goldRate18k).toFixed(3) : '---')} گرم طلای ۱۸ عیار
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Fill Preset Buttons */}
              <div className="flex items-center justify-between bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] font-bold">تکمیل سریع مبلغ:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSettleAmount(settlingInvoice.remainingBalance)}
                    className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 rounded-lg text-[11px] font-bold transition-all"
                  >
                    ⚡ تسویه کل مانده (۱۰۰٪)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettleAmount(Math.round(settlingInvoice.remainingBalance / 2))}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-[11px] font-bold transition-all"
                  >
                    ۵۰٪ مانده
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettleAmount(Math.round(settlingInvoice.remainingBalance / 4))}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-[11px] font-bold transition-all"
                  >
                    ۲۵٪ مانده
                  </button>
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="text-xs font-bold text-amber-400 block mb-1.5">مبلغ دریافتی جهت تسویه ({currencyLabel}):</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={settleAmount || ''}
                    onChange={(e) => setSettleAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full h-12 bg-slate-950 border-2 border-slate-700 hover:border-slate-600 focus:border-emerald-500 text-xl text-emerald-300 font-mono font-bold rounded-xl px-4 pl-16 focus:outline-none shadow-inner"
                    placeholder="مبلغ پرداختی..."
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {currencyLabel}
                  </div>
                </div>
                {settleAmount > 0 && (
                  <div className="text-[11px] text-slate-400 mt-1 font-mono text-left">
                    معادل: {settleAmount.toLocaleString('fa-IR')} {currencyLabel}
                  </div>
                )}
              </div>

              {/* Channel Selector */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">روش و کانال تسویه:</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setSettlePaymentType('pos');
                      setSettleDestinationType('pos_terminal');
                    }}
                    className={`py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1 ${
                      settlePaymentType === 'pos' && settleDestinationType === 'pos_terminal'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <CreditCard size={13} />
                    <span>کارتخوان (POS)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSettlePaymentType('pos');
                      setSettleDestinationType('bank_account');
                    }}
                    className={`py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1 ${
                      settlePaymentType === 'pos' && settleDestinationType === 'bank_account'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Landmark size={13} />
                    <span>واریز به حساب</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSettlePaymentType('cash');
                      setSettleDestinationType('cashbox');
                    }}
                    className={`py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1 ${
                      settlePaymentType === 'cash'
                        ? 'bg-emerald-600 text-slate-950 shadow-sm font-black'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Banknote size={13} />
                    <span>نقدی (دخل)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSettlePaymentType('check');
                      setSettleDestinationType('bank_account');
                    }}
                    className={`py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1 ${
                      settlePaymentType === 'check'
                        ? 'bg-amber-600 text-slate-950 shadow-sm font-black'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileCheck size={13} />
                    <span>چک صیادی</span>
                  </button>
                </div>
              </div>

              {/* Destination Details */}
              <div className="space-y-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                {settlePaymentType === 'pos' && settleDestinationType === 'pos_terminal' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">دستگاه کارتخوان مقصد:</label>
                      <select
                        value={settlePosTerminalId}
                        onChange={(e) => setSettlePosTerminalId(e.target.value)}
                        className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 focus:outline-none focus:border-blue-500"
                      >
                        {posTerminals.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name || t.title} ({t.bankName})
                          </option>
                        ))}
                        {posTerminals.length === 0 && bankAccounts.map((b) => (
                          <option key={b.id} value={b.id}>
                            پوز متصل به {b.bankName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">کد پیگیری تراکنش:</label>
                      <input
                        type="text"
                        placeholder="کد ۶ رقمی رسید پوز..."
                        value={settleRefCode}
                        onChange={(e) => setSettleRefCode(e.target.value)}
                        className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                )}

                {settlePaymentType === 'pos' && settleDestinationType === 'bank_account' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">حساب بانکی مقصد:</label>
                      <select
                        value={settleBankAccountId}
                        onChange={(e) => setSettleBankAccountId(e.target.value)}
                        className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 focus:outline-none focus:border-indigo-500"
                      >
                        {bankAccounts.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.bankName} - {b.accountNumber}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">شماره ارجاع / شبا / پایا:</label>
                      <input
                        type="text"
                        placeholder="کد ارجاع ساتنا / پایا..."
                        value={settleRefCode}
                        onChange={(e) => setSettleRefCode(e.target.value)}
                        className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 font-mono focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                )}

                {settlePaymentType === 'cash' && (
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">صندوق دخل نقدی مقصد:</label>
                    <select
                      value={settleCashBoxId}
                      onChange={(e) => setSettleCashBoxId(e.target.value)}
                      className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 focus:outline-none focus:border-emerald-500"
                    >
                      {cashboxes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title || (c as any).name || 'صندوق'}
                        </option>
                      ))}
                      {cashboxes.length === 0 && <option value="">صندوق دخل پیشخوان</option>}
                    </select>
                  </div>
                )}

                {settlePaymentType === 'check' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">شماره صیاد ۱۶ رقمی:</label>
                      <input
                        type="text"
                        placeholder="شماره صیاد..."
                        value={settleCheckNumber}
                        onChange={(e) => setSettleCheckNumber(e.target.value)}
                        className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">تاریخ سررسید:</label>
                      <input
                        type="text"
                        placeholder="۱۴۰۴/۰۲/۱۵"
                        value={settleCheckDueDate}
                        onChange={(e) => setSettleCheckDueDate(e.target.value)}
                        className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 font-mono focus:outline-none focus:border-amber-500 text-center"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">بانک صادرکننده:</label>
                      <input
                        type="text"
                        placeholder="بانک ملی / ملت..."
                        value={settleCheckBank}
                        onChange={(e) => setSettleCheckBank(e.target.value)}
                        className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">شرح و توضیحات تسویه:</label>
                  <input
                    type="text"
                    placeholder="توضیحات اختیاری..."
                    value={settleNotes}
                    onChange={(e) => setSettleNotes(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-slate-500"
                  />
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-950 px-5 py-3.5 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSettlingInvoice(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs transition-colors cursor-pointer"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleExecuteSettlement}
                disabled={settleAmount <= 0}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer"
              >
                <Check size={16} />
                <span>ثبت نهایی تسویه و صدور سند حسابداری</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* Comprehensive Full-Featured Invoice Edit Modal */}
      {/* ========================================================= */}
      {editingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-5">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 flex flex-col max-h-[95vh]">
            {/* Modal Header */}
            <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Edit3 size={17} />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    ویرایش فاکتور فروش <span className="text-amber-400 font-mono">#{editingInvoice.invoiceNumber}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    اصلاح مشخصات خریدار، اقلام، نرخ طلا، طلای کهنه و مبالغ پرداختی
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setEditingInvoice(null)} 
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-slate-950/60 px-5 border-b border-slate-800 flex items-center gap-1 overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setEditTab('general')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                  editTab === 'general'
                    ? 'border-amber-400 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <User size={15} />
                <span>مشخصات و خریدار</span>
              </button>

              <button
                type="button"
                onClick={() => setEditTab('items')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                  editTab === 'items'
                    ? 'border-amber-400 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers size={15} />
                <span>اقلام طلا و محاسبات ({editItems.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setEditTab('tradeIns')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                  editTab === 'tradeIns'
                    ? 'border-amber-400 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <ArrowLeftRight size={15} />
                <span>طلای کهنه تعویضی ({editTradeIns.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setEditTab('payments')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                  editTab === 'payments'
                    ? 'border-amber-400 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <CreditCard size={15} />
                <span>پرداخت‌ها و تسویه</span>
              </button>
            </div>

            {/* Modal Body with Tab Views */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* ================= TAB 1: GENERAL & CONTACT ================= */}
              {editTab === 'general' && (
                <div className="space-y-4">
                  {/* Select or Type Contact */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="font-bold text-slate-200 flex items-center gap-2">
                      <User size={15} className="text-amber-400" />
                      <span>اطلاعات خریدار و طرف‌حساب:</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-slate-400 mb-1 block">انتخاب از مخاطبین ثبت‌شده:</label>
                        <select
                          value={editContactId}
                          onChange={(e) => {
                            const cId = e.target.value;
                            setEditContactId(cId);
                            const cont = contacts.find(c => c.id === cId);
                            if (cont) {
                              setEditCustomerName(cont.name);
                              setEditCustomerPhone(cont.phone);
                            }
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                        >
                          <option value="">-- مشتری آزاد / متفرقه --</option>
                          {contacts.map(c => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.type === 'customer' ? 'مشتری' : 'همکار'}) - {c.phone}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-slate-400 mb-1 block">نام و نام خانوادگی خریدار:</label>
                        <input
                          type="text"
                          required
                          value={editCustomerName}
                          onChange={(e) => setEditCustomerName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-bold"
                          placeholder="مثلاً: آقای محمدی"
                        />
                      </div>

                      <div>
                        <label className="text-slate-400 mb-1 block">شماره موبایل خریدار:</label>
                        <input
                          type="text"
                          value={editCustomerPhone}
                          onChange={(e) => setEditCustomerPhone(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
                          placeholder="0912..."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Gold Rate & Dates */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="font-bold text-slate-200 flex items-center gap-2">
                      <Scale size={15} className="text-amber-400" />
                      <span>نرخ پایه طلا و زمان صدور فاکتور:</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-slate-400 block">نرخ هر گرم ۱۸ عیار فاکتور ({currencyLabel}):</label>
                          {goldRate18k > 0 && goldRate18k !== editGoldRate18k && (
                            <button
                              type="button"
                              onClick={() => setEditGoldRate18k(goldRate18k)}
                              className="text-[10px] text-amber-400 hover:underline flex items-center gap-1"
                            >
                              <RefreshCw size={10} />
                              <span>نرخ روز ({formatCurrency(goldRate18k)})</span>
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={editGoldRate18k}
                            onChange={(e) => setEditGoldRate18k(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-amber-300 font-bold"
                          />
                          <button
                            type="button"
                            onClick={handleApplyNewRateToAllItems}
                            title="محاسبه مجدد ارزش اقلام با نرخ جدید طلا"
                            className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl shrink-0 text-[11px] flex items-center gap-1"
                          >
                            <RefreshCw size={12} />
                            <span>به‌روزرسانی اقلام</span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-slate-400 mb-1 block">تاریخ صدور فاکتور (شمسی):</label>
                        <input
                          type="text"
                          value={editIssueDate}
                          onChange={(e) => setEditIssueDate(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-slate-400 mb-1 block">ساعت صدور:</label>
                        <input
                          type="text"
                          value={editIssueTime}
                          onChange={(e) => setEditIssueTime(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Status, Operator & Notes */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-400 mb-1 block">وضعیت فاکتور:</label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as any)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-bold"
                        >
                          <option value="completed">تکمیل شده / تحویل داده شده</option>
                          <option value="draft">پیش‌فاکتور (رزرو)</option>
                          <option value="cancelled">باطل شده</option>
                          <option value="returned">مرجوعی</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-slate-400 mb-1 block">نام متصدی / فروشنده:</label>
                        <input
                          type="text"
                          value={editOperatorName}
                          onChange={(e) => setEditOperatorName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-400 mb-1 block">توضیحات و شروط فاکتور:</label>
                      <textarea
                        rows={2}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="توضیحات اضافی، شروط تعویض یا مرجوعی، نگین و سنگ..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ================= TAB 2: ITEMS & PRICING ================= */}
              {editTab === 'items' && (
                <div className="space-y-4">
                  {/* Top Bar for Items */}
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-xs text-slate-300 flex items-center gap-2">
                      <Layers size={16} className="text-amber-400" />
                      <span className="font-bold">لیست اقلام طلا و جواهر فاکتور:</span>
                      <span className="bg-slate-800 text-amber-400 px-2 py-0.5 rounded-full font-mono text-[11px]">
                        {editItems.length} قلم | {computedTotalWeight.toFixed(3)} گرم
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAddItemDrawerOpen(!isAddItemDrawerOpen)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>افزودن قلم به فاکتور</span>
                    </button>
                  </div>

                  {/* Add Item Panel Drawer */}
                  {isAddItemDrawerOpen && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/40 space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between text-xs font-bold text-amber-400">
                        <span>افزودن طلای جدید به این فاکتور</span>
                        <button onClick={() => setIsAddItemDrawerOpen(false)} className="text-slate-400 hover:text-white">
                          <X size={15} />
                        </button>
                      </div>

                      {/* Select from Inventory */}
                      <div>
                        <label className="text-slate-400 mb-1 block">انتخاب از ویترین کالاها (اختیاری):</label>
                        <select
                          value={selectedInventoryProdId}
                          onChange={(e) => {
                            const pId = e.target.value;
                            setSelectedInventoryProdId(pId);
                            const prod = products.find(p => p.id === pId);
                            if (prod) {
                              setManualItemName(prod.name);
                              setManualItemWeight(prod.weight);
                              setManualItemStoneWeight(prod.stoneWeight || 0);
                              setManualItemPurity(prod.purity);
                              setManualItemFeeRate(prod.makingFee);
                              setManualItemFeeType(prod.makingFeeType);
                            }
                          }}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                        >
                          <option value="">-- ثبت کالای دستی / آزاد --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.weight}g - کد: {p.barcode}) - اجرت: {p.makingFee}%
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Manual Item inputs */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="text-slate-400 mb-1 block">شرح کالا:</label>
                          <input
                            type="text"
                            value={manualItemName}
                            onChange={(e) => setManualItemName(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-slate-400 block">وزن کل (گرم):</label>
                            {onOpenScaleForField && (
                              <button
                                type="button"
                                onClick={() => onOpenScaleForField(w => setManualItemWeight(w))}
                                className="text-[10px] text-amber-400 flex items-center gap-0.5 hover:underline"
                              >
                                <Scale size={10} />
                                <span>ترازو</span>
                              </button>
                            )}
                          </div>
                          <input
                            type="number"
                            step="0.001"
                            value={manualItemWeight || ''}
                            onChange={(e) => setManualItemWeight(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-amber-300"
                          />
                        </div>

                        <div>
                          <label className="text-slate-400 mb-1 block">کسر سنگ/نگین (گرم):</label>
                          <input
                            type="number"
                            step="0.001"
                            value={manualItemStoneWeight || ''}
                            onChange={(e) => setManualItemStoneWeight(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-slate-300"
                          />
                        </div>

                        <div>
                          <label className="text-slate-400 mb-1 block">عیار (۷۵۰/۹۹۹):</label>
                          <input
                            type="number"
                            value={manualItemPurity}
                            onChange={(e) => setManualItemPurity(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-slate-300"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-slate-400 mb-1 block">نوع اجرت ساخت:</label>
                          <select
                            value={manualItemFeeType}
                            onChange={(e) => setManualItemFeeType(e.target.value as any)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                          >
                            <option value="percent">درصدی (%)</option>
                            <option value="fixed_rial">مبلغ ثابت هر گرم ({currencyLabel})</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-slate-400 mb-1 block">مقدار اجرت:</label>
                          <input
                            type="number"
                            value={manualItemFeeRate || ''}
                            onChange={(e) => setManualItemFeeRate(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-slate-200"
                          />
                        </div>

                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={handleAddNewItem}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Check size={14} />
                            <span>ثبت و اضافه به اقلام</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Items List Table */}
                  <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-900 text-slate-400 font-bold border-b border-slate-800">
                        <tr>
                          <th className="p-3">شرح قلم</th>
                          <th className="p-3 text-center">وزن کل (g)</th>
                          <th className="p-3 text-center">نگین (g)</th>
                          <th className="p-3 text-center">عیار</th>
                          <th className="p-3 text-center">اجرت</th>
                          <th className="p-3 text-center">مبلغ محاسبه شده</th>
                          <th className="p-3 text-center w-12">حذف</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {editItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                            <td className="p-2.5">
                              <input
                                type="text"
                                value={item.productName}
                                onChange={(e) => handleItemFieldChange(idx, 'productName', e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 font-medium"
                              />
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">بارکد: {item.barcode}</div>
                            </td>

                            <td className="p-2.5 text-center">
                              <input
                                type="number"
                                step="0.001"
                                value={item.weight || ''}
                                onChange={(e) => handleItemFieldChange(idx, 'weight', Number(e.target.value))}
                                className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 font-mono text-center text-amber-300 font-bold"
                              />
                            </td>

                            <td className="p-2.5 text-center">
                              <input
                                type="number"
                                step="0.001"
                                value={item.stoneWeight || ''}
                                onChange={(e) => handleItemFieldChange(idx, 'stoneWeight', Number(e.target.value))}
                                className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 font-mono text-center text-slate-400"
                              />
                            </td>

                            <td className="p-2.5 text-center">
                              <input
                                type="number"
                                value={item.purity || 750}
                                onChange={(e) => handleItemFieldChange(idx, 'purity', Number(e.target.value))}
                                className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 font-mono text-center text-slate-300"
                              />
                            </td>

                            <td className="p-2.5 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <input
                                  type="number"
                                  value={item.makingFeeRate || ''}
                                  onChange={(e) => handleItemFieldChange(idx, 'makingFeeRate', Number(e.target.value))}
                                  className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 font-mono text-center text-slate-300"
                                />
                                <span className="text-[10px] text-slate-500">
                                  {item.makingFeeType === 'percent' ? '%' : currencySymbol}
                                </span>
                              </div>
                            </td>

                            <td className="p-2.5 text-center font-mono font-bold text-slate-200">
                              {formatCurrency(item.totalPrice || 0)} {currencySymbol}
                            </td>

                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                title="حذف این قلم"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}

                        {editItems.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-slate-500">
                              هیچ قلمی در این فاکتور ثبت نشده است. از دکمه «افزودن قلم» استفاده کنید.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Calculations breakdown banner */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-500 block">بهای طلای خام:</span>
                      <span className="font-mono text-slate-300 font-bold">{formatCurrency(computedRawGoldPrice)} {currencySymbol}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">جمع اجرت ساخت:</span>
                      <span className="font-mono text-slate-300 font-bold">{formatCurrency(computedMakingFee)} {currencySymbol}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">سود و ارزش افزوده:</span>
                      <span className="font-mono text-slate-300 font-bold">{formatCurrency(computedProfit + computedTax)} {currencySymbol}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">جمع کل ناخالص:</span>
                      <span className="font-mono text-amber-400 font-bold">{formatCurrency(computedItemsPrice)} {currencySymbol}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= TAB 3: TRADE-INS (طلای کهنه) ================= */}
              {editTab === 'tradeIns' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-xs text-slate-300 flex items-center gap-2">
                      <ArrowLeftRight size={16} className="text-amber-400" />
                      <span className="font-bold">طلای کهنه / متفرقه دریافتی از مشتری:</span>
                      <span className="bg-slate-800 text-emerald-400 px-2 py-0.5 rounded-full font-mono text-[11px]">
                        کسر: {formatCurrency(computedTradeInValue)} {currencyLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAddTradeInOpen(!isAddTradeInOpen)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>افزودن طلای کهنه</span>
                    </button>
                  </div>

                  {/* Add TradeIn Drawer */}
                  {isAddTradeInOpen && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/40 space-y-3">
                      <div className="font-bold text-amber-400 text-xs">ثبت طلای تعویضی جدید</div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="text-slate-400 mb-1 block">شرح قطعه:</label>
                          <input
                            type="text"
                            value={newTradeDesc}
                            onChange={(e) => setNewTradeDesc(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-slate-400 block">وزن (گرم):</label>
                            {onOpenScaleForField && (
                              <button
                                type="button"
                                onClick={() => onOpenScaleForField(w => setNewTradeWeight(w))}
                                className="text-[10px] text-amber-400 flex items-center gap-0.5 hover:underline"
                              >
                                <Scale size={10} />
                                <span>ترازو</span>
                              </button>
                            )}
                          </div>
                          <input
                            type="number"
                            step="0.001"
                            value={newTradeWeight || ''}
                            onChange={(e) => setNewTradeWeight(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-amber-300"
                          />
                        </div>

                        <div>
                          <label className="text-slate-400 mb-1 block">عیار (مثلاً ۷۴۰ یا ۷۵۰):</label>
                          <input
                            type="number"
                            value={newTradePurity}
                            onChange={(e) => setNewTradePurity(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-slate-300"
                          />
                        </div>

                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={handleAddTradeIn}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow transition-colors flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Check size={14} />
                            <span>افزودن</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Trade In Table */}
                  <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-900 text-slate-400 font-bold border-b border-slate-800">
                        <tr>
                          <th className="p-3">شرح</th>
                          <th className="p-3 text-center">وزن (گرم)</th>
                          <th className="p-3 text-center">عیار</th>
                          <th className="p-3 text-center">معادل ۱۸ عیار</th>
                          <th className="p-3 text-center">ارزش کسر شده</th>
                          <th className="p-3 text-center w-12">حذف</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {editTradeIns.map((trd) => (
                          <tr key={trd.id}>
                            <td className="p-3 text-slate-200">{trd.description}</td>
                            <td className="p-3 text-center font-mono text-slate-300">{trd.weight}g</td>
                            <td className="p-3 text-center font-mono text-slate-400">{trd.purity}</td>
                            <td className="p-3 text-center font-mono text-amber-300">{(trd.equivalent750Weight || 0).toFixed(3)}g</td>
                            <td className="p-3 text-center font-mono text-emerald-400 font-bold">
                              {formatCurrency(trd.totalValue || 0)} {currencySymbol}
                            </td>
                            <td className="p-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveTradeIn(trd.id)}
                                className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}

                        {editTradeIns.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-6 text-center text-slate-500">
                              طلای کهنه یا تعویضی برای این فاکتور ثبت نشده است.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ================= TAB 4: PAYMENTS & SETTLEMENTS ================= */}
              {editTab === 'payments' && (
                <div className="space-y-4">
                  {/* Discount Section */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-slate-200 block">تخفیف ویژه فاکتور ({currencyLabel}):</span>
                      <span className="text-[11px] text-slate-500">از مبلغ کل قابل پرداخت کسر می‌گردد</span>
                    </div>
                    <div className="w-full sm:w-64">
                      <input
                        type="number"
                        value={editDiscount || ''}
                        onChange={(e) => setEditDiscount(Number(e.target.value))}
                        placeholder="0"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-rose-400 font-bold text-left"
                      />
                    </div>
                  </div>

                  {/* Quick Payment Preset Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400 text-[11px]">تسویه سریع:</span>
                    <button
                      type="button"
                      onClick={handleSetExactPosPayment}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <CreditCard size={13} />
                      <span>کارتخوان به مبلغ کل ({formatCurrency(computedFinalPayable)} {currencySymbol})</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSetExactCashPayment}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Banknote size={13} />
                      <span>نقدی به مبلغ کل ({formatCurrency(computedFinalPayable)} {currencySymbol})</span>
                    </button>
                  </div>

                  {/* Add Payment Header */}
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-xs text-slate-300 flex items-center gap-2">
                      <CreditCard size={16} className="text-amber-400" />
                      <span className="font-bold">تراکنش‌ها و مبالغ پرداختی مشتری:</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAddPaymentOpen(!isAddPaymentOpen)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>افزودن پرداخت جدید</span>
                    </button>
                  </div>

                  {/* Add Payment Drawer */}
                  {isAddPaymentOpen && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/40 space-y-3">
                      <div className="font-bold text-amber-400 text-xs">ثبت تراکنش پرداختی جدید</div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-slate-400 mb-1 block">روش پرداخت:</label>
                          <select
                            value={newPaymentType}
                            onChange={(e) => setNewPaymentType(e.target.value as any)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-bold"
                          >
                            <option value="pos">کارتخوان / واریز بانکی</option>
                            <option value="cash">وجه نقد (صندوق)</option>
                            <option value="check">چک صیادی</option>
                            <option value="account_credit">کسر از حساب اعتباری</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-amber-400 font-bold mb-1 block text-xs">مبلغ پرداختی ({currencyLabel}):</label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={newPaymentAmount || ''}
                              onChange={(e) => setNewPaymentAmount(Number(e.target.value))}
                              className="w-full min-h-[48px] h-12 bg-slate-900 border-2 border-slate-700 hover:border-slate-500 focus:border-amber-400 rounded-xl px-3 pl-14 font-mono text-emerald-400 font-black text-lg focus:outline-none"
                              placeholder={`مبلغ به ${currencyLabel}...`}
                            />
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-amber-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">{currencyLabel}</span>
                          </div>
                        </div>

                        {newPaymentType === 'cash' && (
                          <div>
                            <label className="text-slate-400 mb-1 block">انتخاب صندوق دریافتی:</label>
                            <select
                              value={newPaymentCashBoxId}
                              onChange={(e) => setNewPaymentCashBoxId(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                            >
                              {cashboxes.map(c => (
                                <option key={c.id} value={c.id}>
                                  {c.title || (c as any).name || 'صندوق'} {c.balance !== undefined ? `(${formatCurrency(c.balance)} ${currencySymbol})` : ''}
                                </option>
                              ))}
                              {cashboxes.length === 0 && (
                                <option value="">صندوق پیشخوان اصلی</option>
                              )}
                            </select>
                          </div>
                        )}

                        {newPaymentType === 'pos' && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px]">
                              <button
                                type="button"
                                onClick={() => setNewPaymentPosMethod('pos_terminal')}
                                className={`flex-1 py-1 px-1 rounded font-bold transition-all ${
                                  newPaymentPosMethod === 'pos_terminal'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-400'
                                }`}
                              >
                                دستگاه کارت‌خوان
                              </button>
                              <button
                                type="button"
                                onClick={() => setNewPaymentPosMethod('direct_bank')}
                                className={`flex-1 py-1 px-1 rounded font-bold transition-all ${
                                  newPaymentPosMethod === 'direct_bank'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-400'
                                }`}
                              >
                                حساب بانکی
                              </button>
                            </div>

                            {newPaymentPosMethod === 'pos_terminal' ? (
                              <select
                                value={newPaymentPosTerminalId}
                                onChange={(e) => setNewPaymentPosTerminalId(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                              >
                                {posTerminals.map(t => (
                                  <option key={t.id} value={t.id}>
                                    {t.name || t.title} {t.terminalNumber ? `(${t.terminalNumber})` : ''} - {t.bankName}
                                  </option>
                                ))}
                                {posTerminals.length === 0 && bankAccounts.map(b => (
                                  <option key={b.id} value={b.id}>
                                    پوز {b.bankName} ({b.accountNumber})
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <select
                                value={newPaymentBankId}
                                onChange={(e) => setNewPaymentBankId(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                              >
                                {bankAccounts.map(b => (
                                  <option key={b.id} value={b.id}>
                                    {b.bankName} - {b.accountNumber} ({b.accountTitle || b.cardHolderName || 'اصلی'})
                                  </option>
                                ))}
                              </select>
                            )}

                            <input
                              type="text"
                              placeholder="کد پیگیری / ارجاع (اختیاری)..."
                              value={newPaymentRefCode}
                              onChange={(e) => setNewPaymentRefCode(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 font-mono text-[11px]"
                            />
                          </div>
                        )}

                        {newPaymentType === 'check' && (
                          <>
                            <div>
                              <label className="text-slate-400 mb-1 block">شماره صیاد چک:</label>
                              <input
                                type="text"
                                value={newPaymentCheckNumber}
                                onChange={(e) => setNewPaymentCheckNumber(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                              />
                            </div>
                            <div>
                              <label className="text-slate-400 mb-1 block">تاریخ سررسید چک:</label>
                              <input
                                type="text"
                                value={newPaymentCheckDueDate}
                                onChange={(e) => setNewPaymentCheckDueDate(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                              />
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleAddPayment}
                          className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Check size={14} />
                          <span>ثبت تراکنش</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Payments List Table */}
                  <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-900 text-slate-400 font-bold border-b border-slate-800">
                        <tr>
                          <th className="p-3">روش پرداخت</th>
                          <th className="p-3">جزئیات و حساب/چک</th>
                          <th className="p-3 text-center">مبلغ پرداختی</th>
                          <th className="p-3 text-center w-12">حذف</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {editPayments.map((p) => (
                          <tr key={p.id}>
                            <td className="p-3 font-bold text-slate-200">
                              {p.type === 'pos' && (p.paymentDestinationType === 'bank_account' ? 'واریز بانکی' : 'کارتخوان (POS)')}
                              {p.type === 'cash' && 'وجه نقد'}
                              {p.type === 'check' && 'چک صیادی'}
                              {p.type === 'account_credit' && 'اعتباری'}
                              {p.type === 'gold_trade_in' && 'طلای کهنه'}
                            </td>
                            <td className="p-3 text-slate-400">
                              {p.type === 'pos' && (
                                <span>
                                  {p.posTerminalTitle ? `کارتخوان: ${p.posTerminalTitle}` : (p.bankAccountTitle || 'حساب بانکی')}
                                  {p.referenceId ? ` (کد پیگیری: ${p.referenceId})` : ''}
                                </span>
                              )}
                              {p.type === 'check' && `چک #${p.checkNumber || '-'} سررسید: ${p.checkDueDate || '-'}`}
                              {p.type === 'cash' && (p.cashBoxTitle ? `صندوق: ${p.cashBoxTitle}` : 'صندوق فروشگاه')}
                              {p.type === 'gold_trade_in' && 'تهاتر با طلای تعویضی'}
                            </td>
                            <td className="p-3 text-center font-mono font-bold text-emerald-400 text-sm">
                              {formatCurrency(p.amount)} {currencySymbol}
                            </td>
                            <td className="p-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemovePayment(p.id)}
                                className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}

                        {editPayments.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-slate-500">
                              هیچ پرداخت نقدی یا بانکی ثبت نشده است (تماماً نسیه یا ثبت نشده).
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* ================= MODAL FOOTER WITH LIVE SUMMARY ================= */}
            <div className="bg-slate-950 px-5 py-3.5 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3 shrink-0">
              {/* Summary Badges */}
              <div className="flex flex-wrap items-center gap-3 text-xs w-full md:w-auto">
                <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
                  <span className="text-slate-500 text-[11px] block">مبلغ نهایی فاکتور:</span>
                  <span className="font-mono font-black text-amber-400 text-sm">{formatCurrency(computedFinalPayable)} {currencyLabel}</span>
                </div>

                <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
                  <span className="text-slate-500 text-[11px] block">کل مبالغ دریافتی:</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">{formatCurrency(computedPaidAmount)} {currencyLabel}</span>
                </div>

                <div className={`border px-3 py-1.5 rounded-xl ${
                  computedRemainingBalance > 0 
                    ? 'bg-rose-950/40 border-rose-800 text-rose-300' 
                    : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                }`}>
                  <span className="text-[11px] block opacity-80">مانده بدهی (نسیه):</span>
                  <span className="font-mono font-black text-sm">
                    {computedRemainingBalance > 0 ? `${formatCurrency(computedRemainingBalance)} ${currencyLabel}` : 'تسویه کامل ✓'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setEditingInvoice(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl transition-colors cursor-pointer"
                >
                  انصراف
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveEditInvoice(false)}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  ذخیره تغییرات
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveEditInvoice(true)}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer size={14} />
                  <span>ذخیره و چاپ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Delete Confirmation */}
      {invoiceToDelete && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-800/60 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">تأیید حذف و ابطال فاکتور فروش</h3>
                <p className="text-xs text-rose-300/80 mt-0.5">این عملیات غیرقابل بازگشت است</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">شماره فاکتور:</span>
                <span className="font-mono font-bold text-amber-400">#{invoiceToDelete.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">خریدار:</span>
                <span className="font-bold text-slate-100">{invoiceToDelete.contactName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">تعداد اقلام:</span>
                <span className="font-mono font-bold text-slate-200">{invoiceToDelete.items.length} قلم</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">مبلغ کل فاکتور:</span>
                <span className="font-mono font-bold text-amber-300">{formatCurrency(invoiceToDelete.finalPayable)} {currencyLabel}</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              با حذف این فاکتور، تمام اقلام آن مجدداً به عنوان موجودی به ویترین بازگردانده خواهند شد. آیا اطمینان دارید؟
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setInvoiceToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (invoiceToDelete) {
                    onDeleteInvoice(invoiceToDelete.id);
                    setInvoiceToDelete(null);
                  }
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-rose-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={14} />
                <span>بله، حذف و ابطال فاکتور</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
