import React, { useState, useEffect, useRef } from 'react';
import { 
  Scale, X, Check, RefreshCw, Radio, Power, 
  Usb, Bluetooth, Volume2, AlertCircle, Settings2, 
  Sliders, Cpu, Sparkles, CheckCircle2
} from 'lucide-react';
import { ScaleBrandProtocol, ScaleConfig } from '../types';
import { parseScaleOutput, connectWebBluetoothScale, ParsedScaleData } from '../services/scaleService';
import { sounds } from '../utils/soundEffects';

interface ScaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyWeight?: (weight: number) => void;
}

const SCALE_BRANDS: { id: ScaleBrandProtocol; name: string; country: string }[] = [
  { id: 'and_gf', name: 'A&D (Japan) سری GF / GX / EK', country: 'ژاپن' },
  { id: 'sartorius', name: 'Sartorius (Germany) سری Quintix / Entris', country: 'آلمان' },
  { id: 'kern', name: 'Kern (Germany) سری PCB / PFB', country: 'آلمان' },
  { id: 'radwag', name: 'Radwag (Poland) سری PS / WLC', country: 'لهستان' },
  { id: 'mettler_toledo', name: 'Mettler Toledo سری ME / ML', country: 'سوئیس' },
  { id: 'shinko_vibra', name: 'Shinko ViBRA سری HT / SJ', country: 'ژاپن' },
  { id: 'jadever_cas', name: 'CAS / Jadever / Digi', country: 'کره/تایوان' },
  { id: 'generic', name: 'استاندارد عمومی سریال (ASCII / COM)', country: 'جهانی' },
];

export const ScaleModal: React.FC<ScaleModalProps> = ({
  isOpen,
  onClose,
  onApplyWeight,
}) => {
  const [weight, setWeight] = useState<number>(0.000);
  const [tare, setTare] = useState<number>(0.000);
  const [isStable, setIsStable] = useState<boolean>(true);
  const [unit, setUnit] = useState<'g' | 'ct' | 'dwt' | 'mesghal'>('g');
  
  // Connection states
  const [connectionType, setConnectionType] = useState<'simulator' | 'web_serial' | 'web_bluetooth'>('simulator');
  const [isHardwareConnected, setIsHardwareConnected] = useState<boolean>(false);
  const [selectedBrand, setSelectedBrand] = useState<ScaleBrandProtocol>('and_gf');
  const [baudRate, setBaudRate] = useState<number>(9600);
  const [calibrationMultiplier, setCalibrationMultiplier] = useState<number>(1.0000);
  const [showConfigPanel, setShowConfigPanel] = useState<boolean>(false);
  
  const [manualWeightInput, setManualWeightInput] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('شبیه‌ساز هوشمند نرم‌افزاری فعال است');
  
  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);
  const bluetoothDeviceRef = useRef<any>(null);

  useEffect(() => {
    if (!isOpen) return;
    setManualWeightInput('');
  }, [isOpen]);

  // Clean up hardware connections on unmount
  useEffect(() => {
    return () => {
      disconnectAllHardware();
    };
  }, []);

  const disconnectAllHardware = async () => {
    try {
      if (readerRef.current) {
        await readerRef.current.cancel().catch(() => {});
        readerRef.current = null;
      }
      if (portRef.current) {
        await portRef.current.close().catch(() => {});
        portRef.current = null;
      }
      if (bluetoothDeviceRef.current) {
        bluetoothDeviceRef.current.disconnect?.();
        bluetoothDeviceRef.current = null;
      }
      setIsHardwareConnected(false);
      setConnectionType('simulator');
      setStatusMessage('ارتباط سخت‌افزاری قطع شد (حالت شبیه‌ساز فعال است)');
    } catch (err) {
      console.error(err);
    }
  };

  // Web Serial Port Connection Handler
  const connectWebSerial = async () => {
    if (!('serial' in navigator)) {
      setStatusMessage('مرورگر شما از Web Serial API پشتیبانی نمی‌کند (لطفاً از مرورگر گوگل کروم یا مایکروسافت اج استفاده کنید).');
      return;
    }

    try {
      setStatusMessage('در حال جستجو و درخواست پورت سریال ترازو...');
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate });
      portRef.current = port;
      setIsHardwareConnected(true);
      setConnectionType('web_serial');
      setStatusMessage(`ترازوی دیجیتال با پورت سریال (${baudRate} bps) متصل شد`);
      sounds.playSuccessChime();

      const textDecoder = new TextDecoderStream();
      port.readable.pipeTo(textDecoder.writable).catch(() => {});
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const parsed = parseScaleOutput(line, selectedBrand);
            if (parsed && !isNaN(parsed.weight)) {
              const calibrated = parsed.weight * calibrationMultiplier;
              setWeight(Number(calibrated.toFixed(3)));
              setIsStable(parsed.isStable);
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'NotFoundError') {
        setStatusMessage('خطا در اتصال سریال: ' + err.message);
      }
    }
  };

  // Web Bluetooth Connection Handler
  const connectBluetooth = async () => {
    try {
      setStatusMessage('در حال جستجوی ترازوی بلوتوثی زرگری...');
      const bt = await connectWebBluetoothScale((parsed: ParsedScaleData) => {
        if (parsed && !isNaN(parsed.weight)) {
          const calibrated = parsed.weight * calibrationMultiplier;
          setWeight(Number(calibrated.toFixed(3)));
          setIsStable(parsed.isStable);
        }
      });
      bluetoothDeviceRef.current = bt;
      setIsHardwareConnected(true);
      setConnectionType('web_bluetooth');
      setStatusMessage(`ترازوی بی‌سیم بلوتوث (${bt.device.name || 'Smart Scale'}) متصل شد`);
      sounds.playSuccessChime();
    } catch (err: any) {
      setStatusMessage('خطا در اتصال بلوتوث: ' + err.message);
    }
  };

  const handleTare = () => {
    setTare(weight);
    setWeight(0);
    setIsStable(true);
    sounds.playScaleStableBeep();
  };

  const handleZero = () => {
    setTare(0);
    setWeight(0);
    setIsStable(true);
    sounds.playScaleStableBeep();
  };

  const setPresetWeight = (w: number) => {
    setIsStable(false);
    setWeight(w);
    setTimeout(() => {
      setIsStable(true);
      sounds.playScaleStableBeep();
    }, 300);
  };

  // Convert displayed weight to grams for returning to caller
  const getWeightInGrams = (): number => {
    const raw = manualWeightInput ? parseFloat(manualWeightInput) || weight : weight;
    if (unit === 'mesghal') {
      return Number((raw * 4.6083).toFixed(3));
    } else if (unit === 'ct') {
      return Number((raw * 0.200).toFixed(3));
    } else if (unit === 'dwt') {
      return Number((raw * 1.555).toFixed(3));
    }
    return Number(raw.toFixed(3));
  };

  const handleApply = () => {
    const finalGrams = getWeightInGrams();
    if (finalGrams >= 0 && onApplyWeight) {
      sounds.playScaleStableBeep();
      onApplyWeight(finalGrams);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-amber-500/30 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Scale size={18} />
            </div>
            <div>
              <div className="leading-tight">درگاه اتصال ترازوی دیجیتال زرگری</div>
              <div className="text-[10px] text-slate-400 font-normal mt-0.5">پشتیبانی از پورت سریال کابل USB و بلوتوث بی‌سیم (دقت ۰.۰۰۱ گرم)</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowConfigPanel(!showConfigPanel)}
              title="تنظیمات پورت و پارسر برند ترازو"
              className={`p-1.5 rounded-lg border transition-colors ${
                showConfigPanel ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800'
              }`}
            >
              <Settings2 size={16} />
            </button>
            <button 
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-4 overflow-y-auto">
          
          {/* Status and Active Connection Badge */}
          <div className="flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${
                isHardwareConnected 
                  ? (connectionType === 'web_bluetooth' ? 'bg-blue-400 animate-ping' : 'bg-emerald-400 animate-ping') 
                  : 'bg-amber-400'
              }`} />
              <span className="font-bold text-[11px]">
                {connectionType === 'web_serial' && 'متصل به پورت فیزیکی سریال (USB)'}
                {connectionType === 'web_bluetooth' && 'متصل به ترازوی بی‌سیم بلوتوثی (BLE)'}
                {connectionType === 'simulator' && 'شبیه‌ساز هوشمند نرم‌افزاری زرگری'}
              </span>
            </div>
            <div>
              <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black tracking-wide ${
                isStable ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700' : 'bg-amber-950/80 text-amber-300 border border-amber-700 animate-pulse'
              }`}>
                {isStable ? 'STABLE (پایدار)' : 'UNSTABLE (توزین...)'}
              </span>
            </div>
          </div>

          {/* Scale LCD Display Screen */}
          <div className="bg-slate-950 border-2 border-slate-800 rounded-2xl p-5 text-center shadow-inner relative overflow-hidden">
            <div className="flex justify-between items-center text-[10px] font-mono text-emerald-500/80 tracking-wider mb-1">
              <span className="flex items-center gap-1">
                <Cpu size={11} />
                <span>{SCALE_BRANDS.find(b => b.id === selectedBrand)?.name.split(' ')[0] || 'A&D'} 3-DIGIT HIGH PRECISION</span>
              </span>
              <span>CAL: 1.0000 | OK</span>
            </div>
            
            <div className="my-2 flex items-baseline justify-center gap-3">
              <span className="font-mono text-5xl sm:text-6xl font-black text-amber-400 tracking-wider drop-shadow-[0_0_15px_rgba(245,158,11,0.25)]">
                {(weight || 0).toFixed(3)}
              </span>
              <span className="text-xl font-black text-amber-500/90 font-sans">
                {unit === 'g' ? 'گرم' : unit === 'mesghal' ? 'مثقال' : unit === 'ct' ? 'قیراط' : 'dwt'}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-900">
              <span>{(tare || 0) > 0 ? `پارسنگ فعال: ${(tare || 0).toFixed(3)} g` : 'پارسنگ: ۰.۰۰۰'}</span>
              <span>معادل گرمی خالص: <strong className="text-amber-400 font-bold">{getWeightInGrams().toFixed(3)} گرم</strong></span>
            </div>
          </div>

          {/* Scale Keypad Actions (ZERO, TARE, UNIT) */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleZero}
              className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              ZERO (صفر کردن)
            </button>
            <button
              type="button"
              onClick={handleTare}
              className="py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              TARE (پارسنگ)
            </button>
            <button
              type="button"
              onClick={() => {
                const nextUnit = unit === 'g' ? 'mesghal' : unit === 'mesghal' ? 'ct' : unit === 'ct' ? 'dwt' : 'g';
                setUnit(nextUnit);
              }}
              className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-sm flex items-center justify-center gap-1"
            >
              <span>واحد ({unit === 'g' ? 'گرم' : unit === 'mesghal' ? 'مثقال' : unit === 'ct' ? 'قیراط' : 'dwt'})</span>
            </button>
          </div>

          {/* Config Panel for Brand and Baud Rate */}
          {showConfigPanel && (
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-3 animate-in fade-in text-xs">
              <div className="font-bold text-amber-400 flex items-center gap-1.5">
                <Sliders size={13} />
                <span>تنظیمات پروتکل و پورت ارتباطی ترازو</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">برند و پروتکل ترازو:</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value as ScaleBrandProtocol)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    {SCALE_BRANDS.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.country})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">نرخ ارسال (Baud Rate):</label>
                  <select
                    value={baudRate}
                    onChange={(e) => setBaudRate(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  >
                    {[2400, 4800, 9600, 19200, 38400, 115200].map(r => (
                      <option key={r} value={r}>{r} bps</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Hardware Connection Buttons */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
            <div className="text-[11px] font-bold text-slate-300">اتصال سخت‌افزاری مستقیم:</div>
            
            {!isHardwareConnected ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={connectWebSerial}
                  className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/40 text-slate-200 text-xs rounded-xl transition-all cursor-pointer"
                >
                  <Usb size={14} className="text-amber-400" />
                  <span>اتصال کابل USB (سریال)</span>
                </button>

                <button
                  type="button"
                  onClick={connectBluetooth}
                  className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-blue-500/40 text-slate-200 text-xs rounded-xl transition-all cursor-pointer"
                >
                  <Bluetooth size={14} className="text-blue-400" />
                  <span>اتصال بلوتوث بی‌سیم (BLE)</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={disconnectAllHardware}
                className="w-full flex items-center justify-center gap-2 py-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs rounded-xl transition-all cursor-pointer"
              >
                <Power size={14} />
                <span>قطع اتصال سخت‌افزار و بازگشت به شبیه‌ساز</span>
              </button>
            )}

            <div className="text-[10px] text-slate-400 text-center truncate pt-1">
              {statusMessage}
            </div>
          </div>

          {/* Preset Buttons for Quick Simulation & Testing */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>ورود دستی یا انتخاب نمونه اوزان ویترین:</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.001"
                placeholder="وزن دستی (مثلاً ۴.۸۵۰)..."
                value={manualWeightInput}
                onChange={(e) => {
                  setManualWeightInput(e.target.value);
                  const val = parseFloat(e.target.value);
                  if (!isNaN(val) && val >= 0) setWeight(val);
                }}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => {
                  const val = parseFloat(manualWeightInput);
                  if (!isNaN(val)) setWeight(val);
                }}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl font-bold cursor-pointer"
              >
                ثبت
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[2.150, 4.380, 7.820, 11.450, 18.230, 43.710, 112.500].map(w => (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    setManualWeightInput('');
                    setPresetWeight(w);
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-amber-500/20 hover:text-amber-300 border border-slate-700 hover:border-amber-500/40 rounded-lg text-xs font-mono transition-colors cursor-pointer"
                >
                  {w.toFixed(3)}g
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-950 px-5 py-4 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl transition-all cursor-pointer font-bold"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <Check size={16} />
            <span>تأیید و درج وزن در فاکتور ({getWeightInGrams().toFixed(3)} گرم)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
