import React, { createContext, useContext, useState, useEffect } from 'react';
import { CurrencyUnit, StoreSettings } from '../types';
import { getStoredSettings, saveSettings } from '../services/storageService';

export type { CurrencyUnit };

export interface CurrencyContextType {
  currencyUnit: CurrencyUnit;
  currencyLabel: string;
  currencySymbol: string;
  setCurrencyUnit: (unit: CurrencyUnit) => void;
  toggleCurrencyUnit: () => void;
  formatCurrency: (amountInToman: number | undefined | null, showUnit?: boolean) => string;
  formatWithUnit: (amountInToman: number | undefined | null) => string;
  formatShort: (amountInToman: number | undefined | null) => string;
  fromToman: (amountInToman: number | undefined | null) => number;
  toToman: (amountInCurrentUnit: number | undefined | null) => number;
}

export function convertFromToman(amountInToman: number | undefined | null, unit: CurrencyUnit = 'toman'): number {
  if (amountInToman === undefined || amountInToman === null || isNaN(amountInToman)) return 0;
  if (unit === 'rial') {
    return Math.round(amountInToman * 10);
  }
  return Math.round(amountInToman);
}

export function convertToToman(amountInCurrentUnit: number | undefined | null, unit: CurrencyUnit = 'toman'): number {
  if (amountInCurrentUnit === undefined || amountInCurrentUnit === null || isNaN(amountInCurrentUnit)) return 0;
  if (unit === 'rial') {
    return Math.round(amountInCurrentUnit / 10);
  }
  return Math.round(amountInCurrentUnit);
}

export function getCurrencyLabel(unit: CurrencyUnit = 'toman'): string {
  return unit === 'rial' ? 'ریال' : 'تومان';
}

export function getCurrencySymbol(unit: CurrencyUnit = 'toman'): string {
  return unit === 'rial' ? 'ریال' : 'ت';
}

export function formatCurrency(
  amountInToman: number | undefined | null,
  unit: CurrencyUnit = 'toman',
  showUnit: boolean = false
): string {
  if (amountInToman === undefined || amountInToman === null || isNaN(amountInToman)) {
    return showUnit ? `۰ ${getCurrencyLabel(unit)}` : '۰';
  }
  const isNegative = amountInToman < 0;
  const absAmount = Math.abs(amountInToman);
  const converted = convertFromToman(absAmount, unit);
  const formatted = converted.toLocaleString('fa-IR');
  const label = showUnit ? ` ${getCurrencyLabel(unit)}` : '';
  return isNegative ? `-${formatted}${label}` : `${formatted}${label}`;
}

export function formatShortCurrency(
  amountInToman: number | undefined | null,
  unit: CurrencyUnit = 'toman'
): string {
  if (amountInToman === undefined || amountInToman === null || isNaN(amountInToman)) {
    return `۰ ${getCurrencySymbol(unit)}`;
  }
  const isNegative = amountInToman < 0;
  const absAmount = Math.abs(amountInToman);
  const converted = convertFromToman(absAmount, unit);
  const formatted = converted.toLocaleString('fa-IR');
  const symbol = ` ${getCurrencySymbol(unit)}`;
  return isNegative ? `-${formatted}${symbol}` : `${formatted}${symbol}`;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currencyUnit: 'toman',
  currencyLabel: 'تومان',
  currencySymbol: 'ت',
  setCurrencyUnit: () => {},
  toggleCurrencyUnit: () => {},
  formatCurrency: (amount, showUnit) => formatCurrency(amount, 'toman', showUnit ?? false),
  formatWithUnit: (amount) => formatCurrency(amount, 'toman', true),
  formatShort: (amount) => formatShortCurrency(amount, 'toman'),
  fromToman: (amount) => convertFromToman(amount, 'toman'),
  toToman: (amount) => convertToToman(amount, 'toman'),
});

export const CurrencyProvider: React.FC<{
  children: React.ReactNode;
  initialUnit?: CurrencyUnit;
  onUnitChange?: (unit: CurrencyUnit) => void;
}> = ({ children, initialUnit, onUnitChange }) => {
  const [currencyUnit, setCurrencyUnitState] = useState<CurrencyUnit>(() => {
    if (initialUnit) return initialUnit;
    const stored = getStoredSettings();
    return stored.currencyUnit || 'toman';
  });

  useEffect(() => {
    if (initialUnit && initialUnit !== currencyUnit) {
      setCurrencyUnitState(initialUnit);
    }
  }, [initialUnit]);

  const setCurrencyUnit = (unit: CurrencyUnit) => {
    setCurrencyUnitState(unit);
    const settings = getStoredSettings();
    const updated: StoreSettings = { ...settings, currencyUnit: unit };
    saveSettings(updated);
    if (onUnitChange) {
      onUnitChange(unit);
    }
  };

  const toggleCurrencyUnit = () => {
    const nextUnit: CurrencyUnit = currencyUnit === 'toman' ? 'rial' : 'toman';
    setCurrencyUnit(nextUnit);
  };

  const currencyLabel = getCurrencyLabel(currencyUnit);
  const currencySymbol = getCurrencySymbol(currencyUnit);

  const format = (amount: number | undefined | null, showUnit: boolean = false) => 
    formatCurrency(amount, currencyUnit, showUnit);

  const formatWithUnit = (amount: number | undefined | null) => 
    formatCurrency(amount, currencyUnit, true);

  const formatShort = (amount: number | undefined | null) => 
    formatShortCurrency(amount, currencyUnit);

  const fromTomanHelper = (amount: number | undefined | null) => 
    convertFromToman(amount, currencyUnit);

  const toTomanHelper = (amount: number | undefined | null) => 
    convertToToman(amount, currencyUnit);

  return (
    <CurrencyContext.Provider
      value={{
        currencyUnit,
        currencyLabel,
        currencySymbol,
        setCurrencyUnit,
        toggleCurrencyUnit,
        formatCurrency: format,
        formatWithUnit,
        formatShort,
        fromToman: fromTomanHelper,
        toToman: toTomanHelper,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    // Fallback if rendered outside provider
    return {
      currencyUnit: 'toman',
      currencyLabel: 'تومان',
      currencySymbol: 'ت',
      setCurrencyUnit: () => {},
      toggleCurrencyUnit: () => {},
      formatCurrency: (amount, showUnit) => formatCurrency(amount, 'toman', showUnit ?? false),
      formatWithUnit: (amount) => formatCurrency(amount, 'toman', true),
      formatShort: (amount) => formatShortCurrency(amount, 'toman'),
      fromToman: (amount) => convertFromToman(amount, 'toman'),
      toToman: (amount) => convertToToman(amount, 'toman'),
    };
  }
  return context;
};
