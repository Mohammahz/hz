import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar as CalendarIcon, ChevronRight, ChevronLeft, Plus, Check,
  Clock, AlertCircle, Trash2, X, Tag, User, Phone, Coins,
  CalendarCheck, CalendarDays, BellRing, Sparkles, Filter
} from 'lucide-react';
import {
  PERSIAN_MONTH_NAMES,
  PERSIAN_WEEK_DAYS,
  getDaysInJalaliMonth,
  getJalaliMonthFirstDayOfWeek,
  formatJalaliDate,
  parseJalaliDate,
  getTodayJalali,
  getDueDateStatus
} from '../utils/jalaliDate';
import { PersianCalendarTask } from '../types/calendar';
import { useCurrency } from '../utils/currencyHelper';

interface HeaderPersianCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: PersianCalendarTask[];
  onAddTask: (task: Omit<PersianCalendarTask, 'id' | 'createdAt'>) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

const CATEGORY_MAP: Record<PersianCalendarTask['category'], { label: string; color: string; bg: string }> = {
  gold_delivery: { label: 'تحویل طلای مشتری/ساخت', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
  cheque_due: { label: 'سررسید چک / واریزی', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
  customer_order: { label: 'سفارش خاص مشتری', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
  supplier_payment: { label: 'تسویه با بنکدار/کارگاه', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' },
  workshop: { label: 'پیگیری مخراجی/تعمیرات', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
  meeting: { label: 'قرار ملاقات / جلسه کاری', color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/30' },
  other: { label: 'یادداشت و کار متفرقه', color: 'text-slate-300', bg: 'bg-slate-800 border-slate-700' }
};

export const HeaderPersianCalendarModal: React.FC<HeaderPersianCalendarModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const { currencyLabel } = useCurrency();
  const today = getTodayJalali();

  const [viewYear, setViewYear] = useState<number>(today.jy);
  const [viewMonth, setViewMonth] = useState<number>(today.jm);
  const [selectedDate, setSelectedDate] = useState<string>(today.str);

  // New task form states
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<PersianCalendarTask['category']>('gold_delivery');
  const [newTaskPriority, setNewTaskPriority] = useState<PersianCalendarTask['priority']>('medium');
  const [newTaskContactName, setNewTaskContactName] = useState('');
  const [newTaskContactPhone, setNewTaskContactPhone] = useState('');
  const [newTaskAmount, setNewTaskAmount] = useState<string>('');
  const [newTaskNotes, setNewTaskNotes] = useState('');

  // Filter states
  const [filterMode, setFilterMode] = useState<'all' | 'pending' | 'completed'>('all');

  const modalRef = useRef<HTMLDivElement>(null);

  // Sync with current date when modal opens
  useEffect(() => {
    if (isOpen) {
      const current = getTodayJalali();
      setViewYear(current.jy);
      setViewMonth(current.jm);
      setSelectedDate(current.str);
      // Lock body scroll
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  // Calendar calculations
  const daysInMonth = getDaysInJalaliMonth(viewYear, viewMonth);
  const firstDayOfWeek = getJalaliMonthFirstDayOfWeek(viewYear, viewMonth); // 0=Sat, 6=Fri

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear(viewYear - 1);
      setViewMonth(12);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear(viewYear + 1);
      setViewMonth(1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handleGoToday = () => {
    const t = getTodayJalali();
    setViewYear(t.jy);
    setViewMonth(t.jm);
    setSelectedDate(t.str);
  };

  // Selected date tasks
  const selectedDateTasks = tasks.filter(t => {
    const matchDate = t.date === selectedDate;
    if (!matchDate) return false;
    if (filterMode === 'pending') return !t.isCompleted;
    if (filterMode === 'completed') return t.isCompleted;
    return true;
  });

  // Tasks grouped for indicator dots in the month view
  const tasksByDate = tasks.reduce((acc, task) => {
    if (!acc[task.date]) acc[task.date] = [];
    acc[task.date].push(task);
    return acc;
  }, {} as Record<string, PersianCalendarTask[]>);

  const handleSaveNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    onAddTask({
      title: newTaskTitle.trim(),
      date: selectedDate,
      time: newTaskTime.trim() || undefined,
      category: newTaskCategory,
      priority: newTaskPriority,
      isCompleted: false,
      contactName: newTaskContactName.trim() || undefined,
      contactPhone: newTaskContactPhone.trim() || undefined,
      amount: newTaskAmount ? Number(newTaskAmount) : undefined,
      notes: newTaskNotes.trim() || undefined,
    });

    // Reset Form
    setNewTaskTitle('');
    setNewTaskTime('');
    setNewTaskContactName('');
    setNewTaskContactPhone('');
    setNewTaskAmount('');
    setNewTaskNotes('');
    setIsAddingTask(false);
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
      onClick={(e) => {
        if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
    >
      <div 
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border-2 border-slate-700 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="bg-slate-950 px-4 sm:px-6 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <CalendarDays size={22} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-amber-400 flex items-center gap-2">
                <span>تقویم شمسی و دفتر برنامه‌ریزی زرگری</span>
                <span className="text-[11px] font-normal bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                  حاجی‌زاده
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                ثبت کارهای خاص، موعد تحویل طلا، سررسید سفارشات مشتریان و یادآوری‌ها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoToday}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Clock size={14} />
              <span>برو به امروز</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content Body: Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-800">
          
          {/* Right Side (7 cols on lg): Interactive Shamsi Month Grid */}
          <div className="lg:col-span-7 p-4 sm:p-5 space-y-4">
            
            {/* Month & Year Navigation */}
            <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-2 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                  title="ماه بعد"
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-2 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                  title="ماه قبل"
                >
                  <ChevronLeft size={18} />
                </button>
              </div>

              <div className="text-center font-black text-amber-300 text-sm sm:text-base flex items-center gap-2">
                <span>{PERSIAN_MONTH_NAMES[viewMonth - 1]}</span>
                <span className="font-mono text-slate-200">{viewYear}</span>
              </div>

              <div className="flex items-center gap-1">
                {/* Year Fast Switch */}
                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2 py-1 font-mono focus:outline-none focus:border-amber-500"
                >
                  {Array.from({ length: 15 }, (_, i) => 1398 + i).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <select
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-amber-500"
                >
                  {PERSIAN_MONTH_NAMES.map((m, idx) => (
                    <option key={idx + 1} value={idx + 1}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Weekdays Header */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400 pb-1">
              {PERSIAN_WEEK_DAYS.map((wd) => (
                <div key={wd.index} className={`py-1.5 rounded-lg ${wd.index === 6 ? 'text-rose-400 bg-rose-950/20' : 'bg-slate-950/40'}`}>
                  {wd.short}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {/* Empty leading cells */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-11 sm:h-12 rounded-xl bg-slate-950/20 border border-transparent" />
              ))}

              {/* Month Days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dateStr = formatJalaliDate(viewYear, viewMonth, dayNum);
                const isSelected = dateStr === selectedDate;
                const isToday = dateStr === today.str;
                const dayOfWeek = (firstDayOfWeek + i) % 7;
                const isFriday = dayOfWeek === 6;
                const dayTasks = tasksByDate[dateStr] || [];
                const pendingTasksCount = dayTasks.filter(t => !t.isCompleted).length;

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    className={`h-11 sm:h-12 rounded-xl border flex flex-col items-center justify-between p-1 transition-all cursor-pointer relative group ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-black shadow-lg shadow-amber-500/25 scale-[1.03] z-10'
                        : isToday
                        ? 'bg-slate-800 text-amber-300 border-amber-500/50 font-bold'
                        : isFriday
                        ? 'bg-slate-950/80 text-rose-300/80 hover:bg-slate-800 border-slate-800'
                        : 'bg-slate-950/50 text-slate-200 hover:bg-slate-800 border-slate-800/80'
                    }`}
                  >
                    <span className={`text-xs sm:text-sm font-mono ${isSelected ? 'text-slate-950 font-black' : ''}`}>
                      {dayNum}
                    </span>

                    {/* Task Indicators */}
                    {dayTasks.length > 0 && (
                      <div className="flex items-center gap-0.5 justify-center">
                        {pendingTasksCount > 0 ? (
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-slate-950' : 'bg-amber-400 animate-pulse'}`} />
                        ) : (
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-slate-950' : 'bg-emerald-400'}`} />
                        )}
                        {dayTasks.length > 1 && (
                          <span className={`text-[9px] font-mono leading-none ${isSelected ? 'text-slate-950 font-bold' : 'text-slate-400'}`}>
                            {dayTasks.length}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick summary of month */}
            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <CalendarCheck size={16} className="text-amber-400" />
                <span>تاریخ انتخاب شده: <strong className="text-amber-300 font-mono">{selectedDate}</strong></span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span>کار فعال</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>تکمیل‌شده</span>
                </span>
              </div>
            </div>
          </div>

          {/* Left Side (5 cols on lg): Task List for Selected Date & Add Form */}
          <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col h-full bg-slate-900/50 space-y-4">
            
            {/* Selected Date Header & Actions */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                  <Tag size={15} className="text-amber-400" />
                  <span>برنامه‌های روز:</span>
                  <span className="font-mono text-amber-300">{selectedDate}</span>
                </h3>
                {selectedDate === today.str && (
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    امروز (تاریخ جاری)
                  </span>
                )}
              </div>

              {!isAddingTask && (
                <button
                  type="button"
                  onClick={() => setIsAddingTask(true)}
                  className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1 shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus size={15} />
                  <span>ثبت کار جدید</span>
                </button>
              )}
            </div>

            {/* Inline Add Task Form */}
            {isAddingTask ? (
              <form onSubmit={handleSaveNewTask} className="bg-slate-950 border border-amber-500/40 p-3.5 rounded-xl space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                    <Plus size={14} />
                    <span>افزودن کار یا رویداد به این تاریخ:</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsAddingTask(false)}
                    className="p-1 text-slate-400 hover:text-slate-200"
                  >
                    <X size={15} />
                  </button>
                </div>

                {/* Title */}
                <div>
                  <label className="text-[11px] text-slate-300 font-bold block mb-1">
                    عنوان کار یا رویداد: <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: تحویل نیم‌ست طلا به خانم دکتر رحیمی..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-100 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-400"
                    autoFocus
                  />
                </div>

                {/* Category & Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">دسته‌بندی کار:</label>
                    <select
                      value={newTaskCategory}
                      onChange={(e) => setNewTaskCategory(e.target.value as PersianCalendarTask['category'])}
                      className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                    >
                      {Object.entries(CATEGORY_MAP).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">ساعت موعد (اختیاری):</label>
                    <input
                      type="text"
                      placeholder="مثال: ۱۷:۳۰"
                      value={newTaskTime}
                      onChange={(e) => setNewTaskTime(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 font-mono focus:outline-none focus:border-amber-500 text-center"
                    />
                  </div>
                </div>

                {/* Contact & Phone (Optional) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">مشتری / همکار مرتبط:</label>
                    <input
                      type="text"
                      placeholder="نام شخص..."
                      value={newTaskContactName}
                      onChange={(e) => setNewTaskContactName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">شماره تماس:</label>
                    <input
                      type="text"
                      placeholder="۰۹۱۲..."
                      value={newTaskContactPhone}
                      onChange={(e) => setNewTaskContactPhone(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Amount (if financial / due cheque) */}
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">مبلغ مالی مرتبط ({currencyLabel} - اختیاری):</label>
                  <input
                    type="number"
                    placeholder="مبلغ به عدد..."
                    value={newTaskAmount}
                    onChange={(e) => setNewTaskAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-xs text-amber-300 font-mono font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Priority */}
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[10px] text-slate-400">اولویت:</span>
                  <div className="flex items-center gap-1.5">
                    {(['low', 'medium', 'high'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setNewTaskPriority(p)}
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          newTaskPriority === p
                            ? p === 'high' ? 'bg-rose-500 text-white border-rose-400' : p === 'medium' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-blue-500 text-white border-blue-400'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        {p === 'high' ? 'ضروری' : p === 'medium' ? 'متوسط' : 'عادی'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit / Cancel buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsAddingTask(false)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-black transition-colors cursor-pointer shadow-md shadow-amber-500/20"
                  >
                    ذخیره کار در تقویم
                  </button>
                </div>
              </form>
            ) : null}

            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px]">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`flex-1 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  filterMode === 'all' ? 'bg-slate-800 text-amber-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                همه ({tasks.filter(t => t.date === selectedDate).length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('pending')}
                className={`flex-1 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  filterMode === 'pending' ? 'bg-slate-800 text-amber-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                انجام نشده ({tasks.filter(t => t.date === selectedDate && !t.isCompleted).length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('completed')}
                className={`flex-1 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  filterMode === 'completed' ? 'bg-slate-800 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                تکمیل‌شده ({tasks.filter(t => t.date === selectedDate && t.isCompleted).length})
              </button>
            </div>

            {/* Task list scrollable */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
              {selectedDateTasks.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center text-center p-4 border border-dashed border-slate-800 rounded-xl bg-slate-950/40 text-slate-400 space-y-2">
                  <CalendarDays size={28} className="text-slate-600" />
                  <p className="text-xs">هیچ کار یا رویدادی برای تاریخ {selectedDate} ثبت نشده است.</p>
                  <button
                    type="button"
                    onClick={() => setIsAddingTask(true)}
                    className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>افزودن اولین کار این روز</span>
                  </button>
                </div>
              ) : (
                selectedDateTasks.map((task) => {
                  const cat = CATEGORY_MAP[task.category] || CATEGORY_MAP.other;
                  return (
                    <div
                      key={task.id}
                      className={`p-3 rounded-xl border transition-all ${
                        task.isCompleted
                          ? 'bg-slate-950/40 border-slate-800/80 opacity-70'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        {/* Checkbox and Title */}
                        <div className="flex items-start gap-2.5 flex-1">
                          <button
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center mt-0.5 shrink-0 transition-all cursor-pointer ${
                              task.isCompleted
                                ? 'bg-emerald-500 border-emerald-400 text-white'
                                : 'border-slate-600 hover:border-amber-400 bg-slate-900'
                            }`}
                          >
                            {task.isCompleted && <Check size={13} strokeWidth={3} />}
                          </button>

                          <div className="space-y-1">
                            <h4 className={`text-xs font-bold leading-snug ${
                              task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-100'
                            }`}>
                              {task.title}
                            </h4>

                            {/* Tags & Metadata */}
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className={`px-2 py-0.5 rounded-md font-bold border ${cat.bg} ${cat.color}`}>
                                {cat.label}
                              </span>

                              {task.time && (
                                <span className="flex items-center gap-1 text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 font-mono">
                                  <Clock size={10} className="text-amber-400" />
                                  <span>{task.time}</span>
                                </span>
                              )}

                              {task.priority === 'high' && (
                                <span className="px-1.5 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded font-bold">
                                  فوری
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Delete button */}
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
                          title="حذف این کار"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Extra Info: Customer / Amount / Notes */}
                      {(task.contactName || task.amount || task.notes) && (
                        <div className="mt-2 pt-2 border-t border-slate-900 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-400">
                          {task.contactName && (
                            <div className="flex items-center gap-1">
                              <User size={11} className="text-slate-500" />
                              <span>{task.contactName}</span>
                              {task.contactPhone && <span className="text-slate-500 font-mono">({task.contactPhone})</span>}
                            </div>
                          )}

                          {task.amount && (
                            <div className="flex items-center gap-1 text-amber-300 font-mono font-bold">
                              <Coins size={11} className="text-amber-400" />
                              <span>{task.amount.toLocaleString('fa-IR')} {currencyLabel}</span>
                            </div>
                          )}

                          {task.notes && (
                            <div className="col-span-full text-slate-400 bg-slate-900/60 p-1.5 rounded text-[10px] mt-0.5">
                              {task.notes}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick summary footer */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>مجموع کل کارهای ثبت‌شده: <strong>{tasks.length}</strong></span>
              <span className="text-amber-300 font-bold">
                {tasks.filter(t => !t.isCompleted).length} کار در انتظار انجام
              </span>
            </div>

          </div>

        </div>

      </div>
    </div>,
    document.body
  );
};
