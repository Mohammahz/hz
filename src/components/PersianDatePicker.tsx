import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronRight, ChevronLeft, Clock, X, Check, ArrowDown, ArrowUp } from 'lucide-react';
import {
  PERSIAN_MONTH_NAMES,
  PERSIAN_WEEK_DAYS,
  getDaysInJalaliMonth,
  getJalaliMonthFirstDayOfWeek,
  formatJalaliDate,
  parseJalaliDate,
  getTodayJalali,
  addDaysToJalali,
  addMonthsToJalali,
  getDueDateStatus
} from '../utils/jalaliDate';

interface PersianDatePickerProps {
  value: string;
  onChange: (dateStr: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  showDueDateBadge?: boolean;
  placement?: 'auto' | 'top' | 'bottom';
}

export const PersianDatePicker: React.FC<PersianDatePickerProps> = ({
  value,
  onChange,
  label,
  placeholder = '۱۴۰۴/۰۱/۱۵',
  disabled = false,
  className = '',
  required = false,
  showDueDateBadge = false,
  placement = 'auto',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [openDirection, setOpenDirection] = useState<'top' | 'bottom'>('bottom');
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const today = getTodayJalali();
  const parsedValue = parseJalaliDate(value) || today;

  const [viewYear, setViewYear] = useState<number>(parsedValue.jy);
  const [viewMonth, setViewMonth] = useState<number>(parsedValue.jm);
  const [manualInputValue, setManualInputValue] = useState<string>(value || '');

  // Keep internal text state synced with external value
  useEffect(() => {
    setManualInputValue(value || '');
    if (value) {
      const p = parseJalaliDate(value);
      if (p) {
        setViewYear(p.jy);
        setViewMonth(p.jm);
      }
    }
  }, [value]);

  // Calculate precise fixed viewport positioning
  const updatePosition = useCallback(() => {
    if (!containerRef.current || typeof window === 'undefined') return;
    const rect = containerRef.current.getBoundingClientRect();
    const popoverWidth = 295;
    const popoverHeight = 365;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Determine vertical placement
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    let isTop = false;

    if (placement === 'top') {
      isTop = true;
    } else if (placement === 'bottom') {
      isTop = false;
    } else {
      isTop = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
    }

    setOpenDirection(isTop ? 'top' : 'bottom');

    const style: React.CSSProperties = {
      position: 'fixed',
      zIndex: 999999,
      width: `${popoverWidth}px`,
      maxWidth: 'calc(100vw - 20px)',
    };

    if (isTop) {
      style.bottom = `${Math.max(8, viewportHeight - rect.top + 6)}px`;
    } else {
      style.top = `${Math.min(viewportHeight - popoverHeight - 8, rect.bottom + 6)}px`;
    }

    // RTL right aligned with input container
    let rightPos = viewportWidth - rect.right;
    if (rightPos + popoverWidth > viewportWidth - 10) {
      rightPos = Math.max(10, viewportWidth - popoverWidth - 10);
    }
    if (rightPos < 10) {
      rightPos = 10;
    }

    style.right = `${rightPos}px`;
    setPopoverStyle(style);
  }, [placement]);

  // Update position on open, scroll, or resize
  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, updatePosition]);

  // Handle click outside or Escape key to close popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current && !containerRef.current.contains(target) &&
        popoverRef.current && !popoverRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 1) {
      setViewYear(viewYear - 1);
      setViewMonth(12);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 12) {
      setViewYear(viewYear + 1);
      setViewMonth(1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    const formatted = formatJalaliDate(viewYear, viewMonth, day);
    onChange(formatted);
    setManualInputValue(formatted);
    setIsOpen(false);
  };

  const handleSelectPreset = (daysOrMonths: { type: 'days' | 'months'; count: number } | 'today') => {
    let result = '';
    if (daysOrMonths === 'today') {
      result = today.str;
    } else if (daysOrMonths.type === 'days') {
      result = addDaysToJalali(today.str, daysOrMonths.count);
    } else if (daysOrMonths.type === 'months') {
      result = addMonthsToJalali(today.str, daysOrMonths.count);
    }
    onChange(result);
    setManualInputValue(result);
    setIsOpen(false);
  };

  const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setManualInputValue(val);
    const parsed = parseJalaliDate(val);
    if (parsed && parsed.jy >= 1350 && parsed.jy <= 1450 && parsed.jm >= 1 && parsed.jm <= 12 && parsed.jd >= 1 && parsed.jd <= 31) {
      onChange(formatJalaliDate(parsed.jy, parsed.jm, parsed.jd));
      setViewYear(parsed.jy);
      setViewMonth(parsed.jm);
    }
  };

  // Days calculations for grid
  const daysInMonth = getDaysInJalaliMonth(viewYear, viewMonth);
  const firstDayOfWeek = getJalaliMonthFirstDayOfWeek(viewYear, viewMonth);

  // Generate Year options
  const years = Array.from({ length: 35 }, (_, i) => 1390 + i);

  // Status info if requested
  const statusInfo = value ? getDueDateStatus(value) : null;

  return (
    <div className={`relative ${className}`} ref={containerRef} dir="rtl">
      {label && (
        <div className="flex items-center justify-between mb-1">
          <label className="block text-slate-300 font-semibold text-xs">
            {label} {required && <span className="text-rose-400">*</span>}
          </label>
          {showDueDateBadge && statusInfo && (
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold border ${statusInfo.badgeClass}`}>
              {statusInfo.label}
            </span>
          )}
        </div>
      )}

      {/* Input Box with Click & Typing triggers */}
      <div
        className={`flex items-center justify-between bg-slate-950 border ${
          isOpen ? 'border-amber-500 ring-1 ring-amber-500/40' : 'border-slate-700 hover:border-slate-600'
        } rounded-xl px-2.5 py-1.5 text-xs transition-all ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        <div className="flex items-center gap-2 flex-1">
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!disabled) {
                setIsOpen(!isOpen);
              }
            }}
            className="p-1 rounded-lg hover:bg-slate-800 text-amber-400 transition-colors cursor-pointer"
            title="باز کردن تقویم شمسی"
          >
            <Calendar size={16} />
          </button>
          
          <input
            ref={inputRef}
            type="text"
            disabled={disabled}
            value={manualInputValue}
            onChange={handleManualInputChange}
            onFocus={() => !disabled && setIsOpen(true)}
            placeholder={placeholder}
            className="bg-transparent border-none outline-none font-mono font-bold text-slate-100 placeholder-slate-500 w-full text-xs"
          />
        </div>

        <div className="flex items-center gap-1">
          {value && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                setManualInputValue('');
              }}
              className="text-slate-500 hover:text-rose-400 p-1 rounded-md transition-colors cursor-pointer"
              title="پاک کردن تاریخ"
            >
              <X size={13} />
            </button>
          )}

          <button
            type="button"
            disabled={disabled}
            onClick={() => !disabled && setIsOpen(!isOpen)}
            className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
          >
            {openDirection === 'top' ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
          </button>
        </div>
      </div>

      {/* Calendar Popover Dropdown rendered into document.body */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={popoverRef}
          style={popoverStyle}
          className="bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-2xl p-3.5 text-xs select-none animate-in fade-in zoom-in-95 duration-150"
          onClick={(e) => e.stopPropagation()}
          dir="rtl"
        >
          {/* Header Navigation */}
          <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2.5">
            {/* Prev Month */}
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="ماه قبل"
            >
              <ChevronRight size={16} />
            </button>

            {/* Month & Year Selectors */}
            <div className="flex items-center gap-1.5 font-bold">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-amber-300 font-bold outline-none cursor-pointer text-xs"
              >
                {PERSIAN_MONTH_NAMES.map((name, index) => (
                  <option key={index + 1} value={index + 1}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 font-mono font-bold outline-none cursor-pointer text-xs"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Next Month */}
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="ماه بعد"
            >
              <ChevronLeft size={16} />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {PERSIAN_WEEK_DAYS.map((wd) => (
              <div
                key={wd.index}
                className={`text-[11px] font-bold py-1 ${
                  wd.index === 6 ? 'text-rose-400' : 'text-slate-400'
                }`}
              >
                {wd.short}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {/* Empty slots before first day */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="h-7" />
            ))}

            {/* Month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const isSelected =
                parsedValue &&
                parsedValue.jy === viewYear &&
                parsedValue.jm === viewMonth &&
                parsedValue.jd === dayNum;

              const isToday =
                today.jy === viewYear &&
                today.jm === viewMonth &&
                today.jd === dayNum;

              // Check if Friday
              const dayOfWeek = (firstDayOfWeek + i) % 7;
              const isFriday = dayOfWeek === 6;

              return (
                <button
                  key={`day-${dayNum}`}
                  type="button"
                  onClick={() => handleSelectDay(dayNum)}
                  className={`h-7 w-7 mx-auto rounded-lg text-xs font-mono font-bold flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                      : isToday
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/60'
                      : isFriday
                      ? 'text-rose-400 hover:bg-slate-800'
                      : 'text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          {/* Quick Presets for Jeweler Debt Settlement Terms */}
          <div className="mt-3 pt-2.5 border-t border-slate-800">
            <div className="text-[10px] text-slate-400 font-bold mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Clock size={11} className="text-amber-400" />
                <span>سررسیدهای متداول:</span>
              </span>
              <button
                type="button"
                onClick={() => handleSelectPreset('today')}
                className="text-[10px] text-amber-400 hover:underline font-bold cursor-pointer"
              >
                امروز ({today.str})
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <button
                type="button"
                onClick={() => handleSelectPreset({ type: 'days', count: 7 })}
                className="px-1.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-md transition-colors text-center cursor-pointer"
              >
                ۷ روز دیگر
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset({ type: 'days', count: 15 })}
                className="px-1.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-md transition-colors text-center cursor-pointer"
              >
                ۱۵ روز دیگر
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset({ type: 'months', count: 1 })}
                className="px-1.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-amber-300 rounded-md transition-colors text-center font-bold cursor-pointer"
              >
                ۱ ماه دیگر
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset({ type: 'months', count: 2 })}
                className="px-1.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-md transition-colors text-center cursor-pointer"
              >
                ۲ ماه دیگر
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset({ type: 'months', count: 3 })}
                className="px-1.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-md transition-colors text-center cursor-pointer"
              >
                ۳ ماه دیگر
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset({ type: 'months', count: 6 })}
                className="px-1.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-md transition-colors text-center cursor-pointer"
              >
                ۶ ماه دیگر
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
