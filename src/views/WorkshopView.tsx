import React, { useState } from 'react';
import { 
  Hammer, Plus, Search, CheckCircle2, 
  Clock, AlertTriangle, ArrowRight, Scale, X, 
  Gem, Sparkles, DollarSign, PackageCheck, Trash2, 
  Edit3, Check, Printer, User, Phone, Filter,
  Layers, LayoutGrid, Calculator, BookOpen, ChevronLeft
} from 'lucide-react';
import { WorkshopOrder, Contact, Product } from '../types';
import { convertTo750Weight } from '../services/purityService';
import { useCurrency } from '../utils/currencyHelper';
import { WorkshopKanban } from '../components/workshop/WorkshopKanban';
import { WorkshopLedger } from '../components/workshop/WorkshopLedger';
import { WorkshopLossCalculator } from '../components/workshop/WorkshopLossCalculator';
import { OrderReceiptModal } from '../components/workshop/OrderReceiptModal';
import { CreateOrderModal } from '../components/workshop/CreateOrderModal';

interface WorkshopViewProps {
  orders: WorkshopOrder[];
  contacts: Contact[];
  goldRate18k: number;
  onSaveOrder: (order: WorkshopOrder) => void;
  onDeleteOrder?: (orderId: string) => void;
  onAddProductToInventory?: (product: Product) => void;
}

export const WorkshopView: React.FC<WorkshopViewProps> = ({
  orders,
  contacts,
  goldRate18k,
  onSaveOrder,
  onDeleteOrder,
  onAddProductToInventory,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol, fromToman, formatShort } = useCurrency();

  // Active view tab: 'kanban' | 'orders' | 'ledger' | 'loss_calc'
  const [activeTab, setActiveTab] = useState<'kanban' | 'orders' | 'ledger' | 'loss_calc'>('kanban');

  // Filter & Search states
  const [filterClientType, setFilterClientType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [editingOrder, setEditingOrder] = useState<WorkshopOrder | null>(null);
  const [printingOrder, setPrintingOrder] = useState<WorkshopOrder | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<WorkshopOrder | null>(null);
  const [newOrderWorkshopPreset, setNewOrderWorkshopPreset] = useState<{ id?: string; name?: string }>({});

  // Delivery & Direct-to-Showcase Modal
  const [deliveryModalOrder, setDeliveryModalOrder] = useState<WorkshopOrder | null>(null);
  const [finishedGoldWeightInput, setFinishedGoldWeightInput] = useState<number>(0);
  const [finishedStoneWeightInput, setFinishedStoneWeightInput] = useState<number>(0);
  const [addToInventoryChecked, setAddToInventoryChecked] = useState<boolean>(true);
  const [productCategoryForShowcase, setProductCategoryForShowcase] = useState<string>('ring');
  const [productLocationForShowcase, setProductLocationForShowcase] = useState<string>('ویترین اصلی');

  // Handle stage update from Kanban
  const handleUpdateStage = (orderId: string, newStage: WorkshopOrder['workflowStage']) => {
    const ord = orders.find(o => o.id === orderId);
    if (!ord) return;

    let newStatus: WorkshopOrder['status'] = ord.status;
    if (newStage === 'delivered') newStatus = 'delivered';
    else if (newStage === 'ready') newStatus = 'ready_for_delivery';
    else newStatus = 'in_progress';

    const updated: WorkshopOrder = {
      ...ord,
      workflowStage: newStage,
      status: newStatus,
    };
    onSaveOrder(updated);
  };

  // Open delivery modal
  const openDeliveryModal = (ord: WorkshopOrder) => {
    setDeliveryModalOrder(ord);
    const estFinished = ord.finishedGoldWeight && ord.finishedGoldWeight > 0 
      ? ord.finishedGoldWeight 
      : (ord.estimatedFinalWeight || Number((ord.initialRawGoldWeight * (1 - (ord.expectedLossPercent || 1.5) / 100)).toFixed(3)));
    
    setFinishedGoldWeightInput(estFinished);
    setFinishedStoneWeightInput(ord.finishedStoneWeight || ord.sentStoneWeight || 0);
    setAddToInventoryChecked(!ord.isAddedToInventory);
    setProductCategoryForShowcase(ord.jewelryCategory || (ord.orderType === 'setting' ? 'jewelry' : 'ring'));
    setProductLocationForShowcase('ویترین اصلی');
  };

  // Confirm delivery
  const handleConfirmDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryModalOrder || finishedGoldWeightInput <= 0) return;

    const netFinishedGold = Math.max(0, finishedGoldWeightInput - finishedStoneWeightInput);
    const goldLoss = Math.max(0, deliveryModalOrder.initialRawGoldWeight - netFinishedGold);
    const finalWage = deliveryModalOrder.wageType === 'fixed_total' 
      ? deliveryModalOrder.wagePerGram 
      : Math.round(finishedGoldWeightInput * deliveryModalOrder.wagePerGram);

    const updatedOrder: WorkshopOrder = {
      ...deliveryModalOrder,
      finishedGoldWeight: finishedGoldWeightInput,
      finishedStoneWeight: finishedStoneWeightInput,
      goldLossWeight: goldLoss,
      totalWage: finalWage,
      status: 'delivered',
      workflowStage: 'delivered',
      isAddedToInventory: addToInventoryChecked,
    };

    onSaveOrder(updatedOrder);

    // If "Add to showcase / inventory" is checked, create product automatically
    if (addToInventoryChecked && onAddProductToInventory && !deliveryModalOrder.isAddedToInventory) {
      const now = new Date().toLocaleDateString('fa-IR');
      const timestamp = Date.now();
      const newProduct: Product = {
        id: `prod-ws-${timestamp}`,
        sku: `WS-${timestamp.toString().slice(-5)}`,
        barcode: deliveryModalOrder.barcode || `62602${timestamp.toString().slice(-4)}`,
        name: deliveryModalOrder.title,
        category: productCategoryForShowcase as any,
        goldType: 'manufactured',
        weight: finishedGoldWeightInput,
        stoneWeight: finishedStoneWeightInput,
        netGoldWeight: netFinishedGold,
        purity: deliveryModalOrder.initialGoldPurity || 750,
        makingFee: 14,
        makingFeeType: 'percent',
        profitPercent: 7,
        taxPercent: 10,
        purchasePrice: finalWage,
        salePrice: 0,
        status: 'available',
        location: productLocationForShowcase,
        createdAt: now,
        updatedAt: now,
      };

      onAddProductToInventory(newProduct);
    }

    setDeliveryModalOrder(null);
  };

  // Filter logic
  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = 
      o.title.toLowerCase().includes(q) || 
      o.orderNumber.toLowerCase().includes(q) || 
      o.workshopName.toLowerCase().includes(q) ||
      (o.customerName && o.customerName.toLowerCase().includes(q)) ||
      (o.customerPhone && o.customerPhone.includes(q));

    const matchesClient = filterClientType === 'all' || 
      (filterClientType === 'customer' ? (o.clientType === 'customer' || !!o.customerName) : (o.clientType === 'workshop_internal' && !o.customerName));

    const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchesType = filterType === 'all' || (o.orderType || 'manufacturing') === filterType;

    return matchesSearch && matchesClient && matchesStatus && matchesType;
  });

  // KPI Calculations
  const activeOrders = orders.filter(o => o.status === 'in_progress' || o.status === 'sent' || o.status === 'ready_for_delivery');
  const totalGoldInWorkshops = activeOrders.reduce((s, o) => s + (o.initialRawGoldWeight || 0), 0);
  const totalCustomerOrders = orders.filter(o => o.clientType === 'customer' || !!o.customerName).length;
  const totalWagesPending = activeOrders.reduce((s, o) => s + (o.totalWage || (o.initialRawGoldWeight * o.wagePerGram) || 0), 0);
  const completedOrdersCount = orders.filter(o => o.status === 'delivered' || o.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Hammer className="text-amber-400" size={22} />
            <span>مدیریت یکپارچه سفارشات ساخت، مخراجی و کارگاه‌ها</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            پیگیری سفارشات مشتریان، طلای خام ارسالی به کارگاه، مخراجی سنگ و محاسبه خودکار کسر ساخت و اجرت
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingOrder(null);
              setNewOrderWorkshopPreset({});
              setIsCreateModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-2xl text-xs font-bold shadow-lg shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
          >
            <Plus size={16} />
            <span>ثبت سفارش جدید (مشتری / کارگاه)</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>طلای امانی نزد کارگاه‌ها</span>
            <Scale size={18} className="text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono">
            {totalGoldInWorkshops.toFixed(3)} <span className="text-xs font-sans text-slate-400 font-normal">گرم ۷۵۰</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            در دست {activeOrders.length} سفارش ساخت فعال
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>سفارشات اختصاصی مشتریان</span>
            <User size={18} className="text-sky-400" />
          </div>
          <div className="text-2xl font-black text-sky-400 font-mono">
            {totalCustomerOrders} <span className="text-xs font-sans text-slate-400 font-normal">سفارش</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            با بیعانه نقدی و طلای کهنه
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>برآورد اجرت‌های در جریان</span>
            <DollarSign size={18} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {formatCurrency(totalWagesPending)} <span className="text-xs font-sans text-slate-400 font-normal">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            هزینه ساخت، ریخته‌گری و مخراجی
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>تحویل نهایی به ویترین/مشتری</span>
            <PackageCheck size={18} className="text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-400 font-mono">
            {completedOrdersCount} <span className="text-xs font-sans text-slate-400 font-normal">مورد</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            تسویه شده و موجود در انبار
          </div>
        </div>
      </div>

      {/* Tab Bar Navigation */}
      <div className="bg-slate-900/90 border border-slate-800 p-2 rounded-2xl flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('kanban')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'kanban'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Sparkles size={16} />
          <span>تابلوی خط تولید و فرآیند ساخت (Kanban)</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'orders'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <LayoutGrid size={16} />
          <span>فهرست و کارتابل سفارشات ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'ledger'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <BookOpen size={16} />
          <span>دفتر تراز طلایی و حساب کارگاه‌ها</span>
        </button>

        <button
          onClick={() => setActiveTab('loss_calc')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'loss_calc'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Calculator size={16} />
          <span>ماشین‌حساب کسر ساخت و عیارسنجی</span>
        </button>
      </div>

      {/* TAB 1: KANBAN PIPELINE */}
      {activeTab === 'kanban' && (
        <WorkshopKanban
          orders={filteredOrders}
          onUpdateStage={handleUpdateStage}
          onOpenDelivery={openDeliveryModal}
          onOpenPrint={(ord) => setPrintingOrder(ord)}
          onEditOrder={(ord) => {
            setEditingOrder(ord);
            setIsCreateModalOpen(true);
          }}
          onDeleteOrder={(ord) => setOrderToDelete(ord)}
        />
      )}

      {/* TAB 2: ORDERS LIST & CARDS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
            <div className="relative flex-1 w-full">
              <Search size={15} className="absolute right-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="جستجو بر اساس نام مشتری، تلفن، شرح سفارش، کارگاه یا شماره..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:border-amber-500 placeholder:text-slate-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                value={filterClientType}
                onChange={(e) => setFilterClientType(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
              >
                <option value="all">همه سفارشات</option>
                <option value="customer">سفارشات مشتریان</option>
                <option value="workshop_internal">تولیدات ویترین و بنکداری</option>
              </select>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
              >
                <option value="all">همه انواع فرآیند</option>
                <option value="manufacturing">طلاسازی و ساخت</option>
                <option value="setting">مخراجی و نگین‌کوبی</option>
                <option value="repair_plating">تعمیرات و آبکاری</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="in_progress">در حال ساخت و مخراجی</option>
                <option value="ready_for_delivery">آماده تحویل</option>
                <option value="delivered">تحویل شده</option>
                <option value="completed">تسویه کامل</option>
              </select>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => {
              const isDelivered = order.status === 'delivered' || order.status === 'completed';
              const isCustomer = order.clientType === 'customer' || !!order.customerName;

              return (
                <div
                  key={order.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:border-slate-700 transition-colors"
                >
                  <div>
                    {/* Top Row */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-sm text-slate-100 flex items-center gap-1.5 truncate">
                        {order.orderType === 'setting' ? (
                          <Gem size={16} className="text-blue-400 shrink-0" />
                        ) : (
                          <Hammer size={16} className="text-amber-400 shrink-0" />
                        )}
                        <span className="truncate">{order.title}</span>
                      </div>
                      
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                        order.status === 'completed' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                        order.status === 'delivered' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                        order.status === 'ready_for_delivery' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                        'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}>
                        {order.status === 'sent' && 'ارسال شده'}
                        {order.status === 'in_progress' && 'در حال ساخت'}
                        {order.status === 'ready_for_delivery' && 'آماده تحویل'}
                        {order.status === 'delivered' && 'تحویل شده'}
                        {order.status === 'completed' && 'تسویه کامل'}
                      </span>
                    </div>

                    {/* Customer or Workshop Info */}
                    <div className="text-xs text-slate-400 mb-3 space-y-1 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                      {isCustomer && (
                        <div className="flex items-center justify-between text-slate-200">
                          <span className="flex items-center gap-1">
                            <User size={13} className="text-amber-400" />
                            <strong>{order.customerName || 'مشتری حضوری'}</strong>
                          </span>
                          {order.customerPhone && (
                            <span className="text-slate-400 font-mono text-[11px]">{order.customerPhone}</span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px]">
                        <span>کارگاه مجری: <b className="text-slate-300">{order.workshopName}</b></span>
                        <span className="font-mono text-slate-500">#{order.orderNumber}</span>
                      </div>

                      {order.ringSize && (
                        <div className="text-[11px] text-amber-300">
                          سایز / ابعاد: <span>{order.ringSize}</span>
                        </div>
                      )}
                    </div>

                    {/* Details Breakdown */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="font-sans text-slate-400">طلای خام تحویلی:</span>
                        <span className="text-amber-400 font-bold">{(order.initialRawGoldWeight || 0).toFixed(3)}g (عیار {order.initialGoldPurity || 750})</span>
                      </div>

                      {order.sentStoneWeight && order.sentStoneWeight > 0 ? (
                        <div className="flex justify-between text-blue-300">
                          <span className="font-sans text-slate-400">سنگ/نگین ارسالی:</span>
                          <span>{order.sentStoneWeight}g ({order.sentStoneCount || 0} عدد)</span>
                        </div>
                      ) : null}

                      {order.customerDepositCash && order.customerDepositCash > 0 ? (
                        <div className="flex justify-between text-emerald-400">
                          <span className="font-sans text-slate-400">بیعانه نقدی مشتری:</span>
                          <span>{formatCurrency(order.customerDepositCash)} {currencySymbol}</span>
                        </div>
                      ) : null}

                      {order.customerDepositGoldWeight && order.customerDepositGoldWeight > 0 ? (
                        <div className="flex justify-between text-amber-300">
                          <span className="font-sans text-slate-400">طلای کهنه بیعانه:</span>
                          <span>{order.customerDepositGoldWeight.toFixed(3)} گرم</span>
                        </div>
                      ) : null}

                      <div className="flex justify-between">
                        <span className="font-sans text-slate-400">طلای نهایی ساخته شده:</span>
                        <span className={order.finishedGoldWeight && order.finishedGoldWeight > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500 font-sans'}>
                          {order.finishedGoldWeight && order.finishedGoldWeight > 0 ? `${order.finishedGoldWeight.toFixed(3)} گرم` : 'در انتظار ساخت'}
                        </span>
                      </div>

                      {order.goldLossWeight && order.goldLossWeight > 0 ? (
                        <div className="flex justify-between text-rose-400">
                          <span className="font-sans text-slate-400">کسر ساخت و طلا:</span>
                          <span>{order.goldLossWeight.toFixed(3)}g</span>
                        </div>
                      ) : null}

                      <div className="flex justify-between pt-1 border-t border-slate-800/80">
                        <span className="font-sans text-slate-400">اجرت ساخت:</span>
                        <span className="text-amber-300 font-bold">
                          {order.totalWage ? formatCurrency(order.totalWage) : formatCurrency(order.wagePerGram * order.initialRawGoldWeight)} {currencySymbol}
                        </span>
                      </div>
                    </div>

                    {order.notes && (
                      <p className="text-[11px] text-slate-400 mt-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                        {order.notes}
                      </p>
                    )}
                  </div>

                  {/* Bottom Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    {!isDelivered ? (
                      <button
                        onClick={() => openDeliveryModal(order)}
                        className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1 shadow-sm cursor-pointer"
                      >
                        <Check size={14} />
                        <span>تحویل و ورود به ویترین</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                        <CheckCircle2 size={14} />
                        <span>تحویل انجام شد</span>
                      </div>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setPrintingOrder(order)}
                        title="چاپ قبض رسمی"
                        className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Printer size={15} />
                      </button>

                      <button
                        onClick={() => {
                          setEditingOrder(order);
                          setIsCreateModalOpen(true);
                        }}
                        title="ویرایش سفارش"
                        className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit3 size={15} />
                      </button>

                      {onDeleteOrder && (
                        <button
                          onClick={() => setOrderToDelete(order)}
                          title="حذف سفارش"
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredOrders.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
                <Hammer size={32} className="mx-auto mb-2 opacity-40 text-slate-600" />
                هیچ سفارشی با مشخصات فیلتر شده یافت نشد.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WORKSHOP GOLD LEDGER */}
      {activeTab === 'ledger' && (
        <WorkshopLedger
          orders={orders}
          contacts={contacts}
          goldRate18k={goldRate18k}
          onOpenNewOrderForWorkshop={(wsId, wsName) => {
            setEditingOrder(null);
            setNewOrderWorkshopPreset({ id: wsId, name: wsName });
            setIsCreateModalOpen(true);
          }}
        />
      )}

      {/* TAB 4: LOSS & ASSAY CALCULATOR */}
      {activeTab === 'loss_calc' && (
        <WorkshopLossCalculator goldRate18k={goldRate18k} />
      )}

      {/* MODAL 1: Create / Edit Order */}
      <CreateOrderModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={onSaveOrder}
        editingOrder={editingOrder}
        contacts={contacts}
        goldRate18k={goldRate18k}
        initialWorkshopId={newOrderWorkshopPreset.id}
        initialWorkshopName={newOrderWorkshopPreset.name}
      />

      {/* MODAL 2: Print Order Receipt */}
      {printingOrder && (
        <OrderReceiptModal
          order={printingOrder}
          onClose={() => setPrintingOrder(null)}
          goldRate18k={goldRate18k}
        />
      )}

      {/* MODAL 3: Delivery & Direct-to-Showcase */}
      {deliveryModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                <PackageCheck size={18} />
                <span>ثبت تحویل سفارش و ورود مستقیم به ویترین</span>
              </span>
              <button onClick={() => setDeliveryModalOrder(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmDelivery} className="p-5 space-y-3.5 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 text-xs">
                <div className="text-slate-200 font-bold">{deliveryModalOrder.title}</div>
                <div className="text-slate-400">کارگاه مجری: {deliveryModalOrder.workshopName}</div>
                <div className="text-amber-400 font-mono">طلای خام ارسالی: {deliveryModalOrder.initialRawGoldWeight} گرم</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold mb-1 block">وزن نهایی ساخته شده (گرم):</label>
                  <input
                    type="number"
                    step="0.001"
                    required
                    value={finishedGoldWeightInput || ''}
                    onChange={(e) => setFinishedGoldWeightInput(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-emerald-500/50 rounded-xl px-3 py-2 font-mono font-bold text-emerald-400"
                  />
                </div>

                <div>
                  <label className="text-slate-400 mb-1 block">وزن نگین‌های سوار شده (گرم):</label>
                  <input
                    type="number"
                    step="0.001"
                    value={finishedStoneWeightInput || ''}
                    onChange={(e) => setFinishedStoneWeightInput(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                  />
                </div>
              </div>

              {/* Loss calculation review */}
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between font-mono">
                <span className="font-sans text-slate-400">کسر ساخت محاسبه‌شده:</span>
                <span className="text-rose-400 font-bold">
                  {Math.max(0, deliveryModalOrder.initialRawGoldWeight - (finishedGoldWeightInput - finishedStoneWeightInput)).toFixed(3)} گرم
                </span>
              </div>

              {/* Showcase checkbox option */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={addToInventoryChecked}
                    onChange={(e) => setAddToInventoryChecked(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-950 border-amber-500 text-amber-500"
                  />
                  <span className="font-bold text-amber-300">
                    افزودن خودکار به عنوان طلای آماده فروش در ویترین طلافروشی
                  </span>
                </label>

                {addToInventoryChecked && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-amber-500/20">
                    <div>
                      <label className="text-slate-400 text-[11px] mb-1 block">دسته‌بندی کالا:</label>
                      <select
                        value={productCategoryForShowcase}
                        onChange={(e) => setProductCategoryForShowcase(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200"
                      >
                        <option value="ring">انگشتر</option>
                        <option value="necklace">گردنبند</option>
                        <option value="bracelet">دستبند</option>
                        <option value="bangle">النگو</option>
                        <option value="set">سرویس / نیم‌ست</option>
                        <option value="jewelry">جواهر سنگ‌دار</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 text-[11px] mb-1 block">محل قرارگیری:</label>
                      <input
                        type="text"
                        value={productLocationForShowcase}
                        onChange={(e) => setProductLocationForShowcase(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setDeliveryModalOrder(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Check size={16} />
                  <span>تأیید تحویل نهایی</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Order Delete Confirmation */}
      {orderToDelete && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-800/60 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">تأیید حذف سفارش کارگاه</h3>
                <p className="text-xs text-rose-300/80 mt-0.5">این عملیات غیرقابل بازگشت است</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">شماره سفارش:</span>
                <span className="font-mono font-bold text-amber-400">#{orderToDelete.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">عنوان سفارش:</span>
                <span className="font-bold text-slate-100">{orderToDelete.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">کارگاه همکار:</span>
                <span className="font-bold text-slate-200">{orderToDelete.workshopName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">وزن طلای خام تحویلی:</span>
                <span className="font-mono font-bold text-amber-300">{orderToDelete.initialRawGoldWeight.toFixed(3)} گرم</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              آیا از حذف دائم این سفارش کارگاهی از سوابق و سیستم اطمینان دارید؟
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (orderToDelete && onDeleteOrder) {
                    onDeleteOrder(orderToDelete.id);
                    setOrderToDelete(null);
                  }
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-rose-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={14} />
                <span>بله، حذف سفارش</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
