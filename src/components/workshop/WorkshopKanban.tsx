import React from 'react';
import { 
  Hammer, Gem, Sparkles, Clock, CheckCircle2, 
  ArrowLeft, ArrowRight, User, Phone, Printer, 
  PackageCheck, Edit3, Trash2, Scale, AlertTriangle, Eye
} from 'lucide-react';
import { WorkshopOrder } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';

interface WorkshopKanbanProps {
  orders: WorkshopOrder[];
  onUpdateStage: (orderId: string, newStage: WorkshopOrder['workflowStage']) => void;
  onOpenDelivery: (order: WorkshopOrder) => void;
  onOpenPrint: (order: WorkshopOrder) => void;
  onEditOrder: (order: WorkshopOrder) => void;
  onDeleteOrder?: (order: WorkshopOrder) => void;
}

const STAGES: { id: NonNullable<WorkshopOrder['workflowStage']>; title: string; desc: string; color: string; bg: string; border: string }[] = [
  { 
    id: 'registered', 
    title: 'ثبت و طراحی', 
    desc: 'سفارش ثبت‌شده و تأیید طرح اولیه', 
    color: 'text-sky-400', 
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/30'
  },
  { 
    id: 'casting', 
    title: 'ارسال طلا و ریخته‌گری', 
    desc: 'تحویل طلای خام به استادکار و ریخته‌گری', 
    color: 'text-amber-400', 
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30'
  },
  { 
    id: 'setting', 
    title: 'مخراجی و نگین‌کوبی', 
    desc: 'سوار کردن برلیان، سنگ‌های قیمتی و اتمی', 
    color: 'text-indigo-400', 
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/30'
  },
  { 
    id: 'polishing', 
    title: 'آبکاری و پرداخت', 
    desc: 'پالیش، شستشوی اولتراسونیک و آبکاری رادیوم/زرد', 
    color: 'text-pink-400', 
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/30'
  },
  { 
    id: 'ready', 
    title: 'آماده تحویل / ویترین', 
    desc: 'ساخت تکمیل شده، آماده تماس با مشتری یا ورود به ویترین', 
    color: 'text-emerald-400', 
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30'
  },
  { 
    id: 'delivered', 
    title: 'تحویل و تسویه‌شده', 
    desc: 'تحویل مشتری یا ثبت در ویترین و تسویه کامل', 
    color: 'text-slate-400', 
    bg: 'bg-slate-800/40',
    border: 'border-slate-800'
  },
];

export const WorkshopKanban: React.FC<WorkshopKanbanProps> = ({
  orders,
  onUpdateStage,
  onOpenDelivery,
  onOpenPrint,
  onEditOrder,
  onDeleteOrder,
}) => {
  const { formatCurrency, currencySymbol } = useCurrency();

  // Helper to get effective stage
  const getOrderStage = (o: WorkshopOrder): NonNullable<WorkshopOrder['workflowStage']> => {
    if (o.workflowStage) return o.workflowStage;
    if (o.status === 'delivered' || o.status === 'completed') return 'delivered';
    if (o.status === 'ready_for_delivery') return 'ready';
    if (o.orderType === 'setting') return 'setting';
    if (o.status === 'sent' || o.status === 'in_progress') return 'casting';
    return 'registered';
  };

  const nextStageMap: Record<NonNullable<WorkshopOrder['workflowStage']>, NonNullable<WorkshopOrder['workflowStage']> | null> = {
    registered: 'casting',
    casting: 'setting',
    setting: 'polishing',
    polishing: 'ready',
    ready: 'delivered',
    delivered: null,
  };

  const prevStageMap: Record<NonNullable<WorkshopOrder['workflowStage']>, NonNullable<WorkshopOrder['workflowStage']> | null> = {
    registered: null,
    casting: 'registered',
    setting: 'casting',
    polishing: 'setting',
    ready: 'polishing',
    delivered: 'ready',
  };

  return (
    <div className="space-y-4">
      {/* Kanban Pipeline Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="text-amber-400" size={18} />
            <span>تابلوی جریان فرآیند ساخت و خط تولید کارگاهی (Kanban)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            پیگیری گام‌به‌گام مراحل ساخت سفارشات مشتری و تولیدات ویترین از طراحی تا تحویل نهایی
          </p>
        </div>
      </div>

      {/* Horizontal Scrollable Stages Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 overflow-x-auto pb-4">
        {STAGES.map((stage, stageIdx) => {
          const stageOrders = orders.filter(o => getOrderStage(o) === stage.id);
          const stageTotalGold = stageOrders.reduce((s, o) => s + (o.estimatedFinalWeight || o.initialRawGoldWeight || 0), 0);

          return (
            <div 
              key={stage.id}
              className={`bg-slate-900/90 border ${stage.border} rounded-2xl p-3 flex flex-col justify-between min-h-[520px] transition-all`}
            >
              <div>
                {/* Stage Header */}
                <div className={`p-2.5 rounded-xl ${stage.bg} border ${stage.border} mb-3`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold ${stage.color} flex items-center gap-1.5`}>
                      <span className="w-2 h-2 rounded-full bg-current"></span>
                      <span>{stage.title}</span>
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-950/80 text-slate-200 font-bold">
                      {stageOrders.length}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center justify-between font-mono">
                    <span>مجموع وزن:</span>
                    <span className="font-bold text-slate-200">{stageTotalGold.toFixed(2)} گرم</span>
                  </div>
                </div>

                {/* Cards List */}
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-0.5">
                  {stageOrders.map((order) => {
                    const isCustomer = order.clientType === 'customer' || !!order.customerName;
                    const nextStage = nextStageMap[stage.id];
                    const prevStage = prevStageMap[stage.id];

                    return (
                      <div
                        key={order.id}
                        className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 p-3 rounded-xl shadow-sm space-y-2.5 transition-all text-xs group"
                      >
                        {/* Top tag & type */}
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                            isCustomer 
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                              : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {isCustomer ? 'سفارش مشتری' : 'تولید ویترین'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            #{order.orderNumber}
                          </span>
                        </div>

                        {/* Title */}
                        <div className="font-bold text-slate-200 line-clamp-2 leading-snug">
                          {order.title}
                        </div>

                        {/* Customer or Workshop Info */}
                        <div className="text-[11px] text-slate-400 space-y-0.5">
                          {isCustomer && order.customerName && (
                            <div className="flex items-center gap-1 text-slate-300 font-medium truncate">
                              <User size={12} className="text-amber-400 shrink-0" />
                              <span className="truncate">{order.customerName}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1 text-slate-400 truncate">
                            <Hammer size={12} className="text-slate-500 shrink-0" />
                            <span className="truncate">{order.workshopName}</span>
                          </div>
                        </div>

                        {/* Weight & Wage Metrics */}
                        <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80 grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                          <div>
                            <span className="text-[10px] text-slate-500 block font-sans">وزن ارسالی:</span>
                            <span className="text-amber-400 font-bold">{order.initialRawGoldWeight.toFixed(2)}g</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block font-sans">اجرت:</span>
                            <span className="text-slate-300 font-bold truncate block">
                              {order.totalWage ? (order.totalWage / 1000).toLocaleString('fa-IR') + 'ه' : (order.wagePerGram / 1000).toLocaleString('fa-IR') + 'ه/g'}
                            </span>
                          </div>
                        </div>

                        {/* Delivery date badge */}
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock size={11} className="text-slate-500" />
                            <span>تحویل: {order.expectedDeliveryDate}</span>
                          </span>
                        </div>

                        {/* Card Action Buttons */}
                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1">
                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={() => onOpenPrint(order)}
                              title="چاپ قبض سفارش"
                              className="p-1 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded transition-colors"
                            >
                              <Printer size={13} />
                            </button>
                            <button
                              onClick={() => onEditOrder(order)}
                              title="ویرایش مشخصات"
                              className="p-1 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded transition-colors"
                            >
                              <Edit3 size={13} />
                            </button>
                            {stage.id === 'ready' && (
                              <button
                                onClick={() => onOpenDelivery(order)}
                                title="تحویل و ورود به ویترین"
                                className="p-1 text-emerald-400 hover:bg-emerald-500/20 rounded transition-colors font-bold"
                              >
                                <PackageCheck size={13} />
                              </button>
                            )}
                          </div>

                          {/* Stage Transition Arrows */}
                          <div className="flex items-center gap-1">
                            {prevStage && (
                              <button
                                onClick={() => onUpdateStage(order.id, prevStage)}
                                title="مرحله قبل"
                                className="p-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded border border-slate-800 transition-colors"
                              >
                                <ArrowRight size={12} />
                              </button>
                            )}
                            {nextStage && (
                              <button
                                onClick={() => onUpdateStage(order.id, nextStage)}
                                title="مرحله بعد"
                                className="p-1 px-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded border border-amber-500/30 transition-colors flex items-center gap-0.5 text-[10px] font-bold"
                              >
                                <span>بعدی</span>
                                <ArrowLeft size={11} />
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}

                  {stageOrders.length === 0 && (
                    <div className="py-8 text-center text-[11px] text-slate-600 border border-dashed border-slate-800/60 rounded-xl">
                      موردی در این مرحله نیست
                    </div>
                  )}
                </div>
              </div>

              {/* Stage Footer stats */}
              <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between items-center">
                <span>مرحله {stageIdx + 1} از ۶</span>
                <span className={stage.color}>{stage.title}</span>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
