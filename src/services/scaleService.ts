import { ScaleBrandProtocol, ScaleConfig } from '../types';

export interface ParsedScaleData {
  weight: number;
  unit: 'g' | 'ct' | 'dwt' | 'oz' | 'mesghal';
  isStable: boolean;
  rawString: string;
}

/**
 * Universal Scale Parser for Iranian and Global Gold Jewelry Balances
 */
export function parseScaleOutput(rawText: string, protocol: ScaleBrandProtocol = 'generic'): ParsedScaleData | null {
  if (!rawText || !rawText.trim()) return null;

  const text = rawText.trim();
  let weight = 0;
  let unit: 'g' | 'ct' | 'dwt' | 'oz' | 'mesghal' = 'g';
  let isStable = true;

  // Extract numeric weight with signs and decimals
  const match = text.match(/[-+]?[0-9]+(\.[0-9]+)?/);
  if (!match) return null;

  weight = parseFloat(match[0]);
  if (isNaN(weight)) return null;

  // Stability detection based on protocol
  switch (protocol) {
    case 'and_gf':
      // AND GF: "ST,+00012.345   g" vs "US,+00012.345   g"
      isStable = text.includes('ST') || !text.includes('US');
      break;

    case 'sartorius':
      // Sartorius: Stable readings have no '?' and often contain 'g' or 'N'
      isStable = !text.includes('?') && !text.includes('U');
      break;

    case 'kern':
      // Kern: "12.345 g ST" or "12.345 g D"
      isStable = text.includes('ST') || text.includes('ok') || !text.includes('US');
      break;

    case 'radwag':
      // Radwag: "ES 12.345 g" (Stable) vs "EU 12.345 g" (Unstable)
      isStable = text.includes('ES') || !text.includes('EU');
      break;

    case 'mettler_toledo':
      // Mettler: "S S     12.345 g" vs "S D     12.345 g"
      isStable = text.includes('S S') || !text.includes('S D');
      break;

    case 'shinko_vibra':
      // ViBRA Shinko: "GS +0012.345 g"
      isStable = !text.includes('U') && !text.includes('?');
      break;

    default:
      // Generic: if it has 'US' or '?', unstable; otherwise stable
      isStable = !text.includes('US') && !text.includes('?') && !text.includes('UNSTABLE');
      break;
  }

  // Unit detection
  if (text.toLowerCase().includes('ct') || text.includes('قیراط')) {
    unit = 'ct';
  } else if (text.toLowerCase().includes('dwt')) {
    unit = 'dwt';
  } else if (text.toLowerCase().includes('oz')) {
    unit = 'oz';
  } else if (text.includes('مثقال') || text.toLowerCase().includes('msg')) {
    unit = 'mesghal';
  } else {
    unit = 'g';
  }

  return {
    weight,
    unit,
    isStable,
    rawString: text
  };
}

/**
 * Web Bluetooth Scale Connector
 */
export async function connectWebBluetoothScale(onData: (data: ParsedScaleData) => void): Promise<{
  device: any;
  disconnect: () => void;
}> {
  if (!('bluetooth' in navigator)) {
    throw new Error('مرورگر شما از Web Bluetooth API پشتیبانی نمی‌کند (لطفاً از کروم یا اج استفاده نمایید).');
  }

  const device = await (navigator as any).bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: [
      'battery_service',
      '0000181d-0000-1000-8000-00805f9b34fb', // Weight Scale Service standard
      '6e400001-b5a3-f393-e0a9-e50e24dcca9e', // Nordic UART Service
      '49535343-fe7d-4ae5-8fa9-9fafd205e455'  // ISSC Transparent UART
    ]
  });

  const server = await device.gatt.connect();
  
  // Try to find UART or Weight Service
  let characteristic: any = null;
  const services = await server.getPrimaryServices().catch(() => []);

  for (const s of services) {
    const chars = await s.getCharacteristics().catch(() => []);
    for (const c of chars) {
      if (c.properties.notify || c.properties.indicate) {
        characteristic = c;
        break;
      }
    }
    if (characteristic) break;
  }

  if (characteristic) {
    await characteristic.startNotifications();
    characteristic.addEventListener('characteristicvaluechanged', (event: any) => {
      const val = event.target.value;
      const decoder = new TextDecoder('utf-8');
      const str = decoder.decode(val);
      const parsed = parseScaleOutput(str, 'generic');
      if (parsed) onData(parsed);
    });
  }

  return {
    device,
    disconnect: () => {
      if (device.gatt && device.gatt.connected) {
        device.gatt.disconnect();
      }
    }
  };
}
