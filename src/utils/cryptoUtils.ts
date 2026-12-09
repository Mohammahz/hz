/**
 * Secure Client-side Cryptography & Data Integrity Utility
 * Uses native Web Crypto API (AES-GCM + PBKDF2) for zero-dependency encrypted backups.
 */

// Generate a cryptographic key from user passphrase
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts a JSON payload string with a user-defined password
 */
export async function encryptData(plainText: string, password: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);

  const cipherBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    enc.encode(plainText)
  );

  const payload = {
    version: 1,
    format: 'gold-encrypted-backup',
    timestamp: new Date().toISOString(),
    salt: Array.from(salt),
    iv: Array.from(iv),
    cipherText: Array.from(new Uint8Array(cipherBuffer)),
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Decrypts an encrypted backup file using the user password
 */
export async function decryptData(encryptedJson: string, password: string): Promise<string> {
  const parsed = JSON.parse(encryptedJson);
  if (!parsed.cipherText || !parsed.salt || !parsed.iv) {
    throw new Error('ساختار فایل رمزگذاری‌شده نامعتبر است.');
  }

  const salt = new Uint8Array(parsed.salt);
  const iv = new Uint8Array(parsed.iv);
  const cipherData = new Uint8Array(parsed.cipherText);

  const key = await deriveKey(password, salt);
  const dec = new TextDecoder();

  try {
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      cipherData
    );
    return dec.decode(decryptedBuffer);
  } catch (err) {
    throw new Error('رمز عبور وارد شده اشتباه است یا فایل دستکاری شده است.');
  }
}

/**
 * Validates the health and counts of a backup payload
 */
export interface BackupHealthReport {
  isValid: boolean;
  timestamp: string;
  version?: string;
  storeName?: string;
  counts: {
    products: number;
    invoices: number;
    contacts: number;
    purchases: number;
    checks: number;
    bankAccounts: number;
    cashboxes: number;
    debts: number;
    workshops: number;
    accountingDocs: number;
  };
  totalGoldWeightGrams: number;
  totalCashBalances: number;
  warnings: string[];
}

export function analyzeBackupHealth(jsonString: string): BackupHealthReport {
  try {
    const parsed = JSON.parse(jsonString);
    const d = parsed.data || parsed;
    const warnings: string[] = [];

    const products = Array.isArray(d.products) ? d.products : [];
    const invoices = Array.isArray(d.invoices) ? d.invoices : [];
    const contacts = Array.isArray(d.contacts) ? d.contacts : [];
    const purchases = Array.isArray(d.purchases) ? d.purchases : [];
    const checks = Array.isArray(d.checks) ? d.checks : [];
    const banks = Array.isArray(d.banks || d.bankAccounts) ? (d.banks || d.bankAccounts) : [];
    const cashboxes = Array.isArray(d.cashboxes) ? d.cashboxes : [];
    const debts = Array.isArray(d.debts) ? d.debts : [];
    const workshops = Array.isArray(d.workshops || d.workshopOrders) ? (d.workshops || d.workshopOrders) : [];
    const accountingDocs = Array.isArray(d.accountingDocs) ? d.accountingDocs : [];

    const totalGoldWeight = products.reduce((sum: number, p: any) => sum + (Number(p.weight) || 0), 0);
    const totalCash = cashboxes.reduce((sum: number, c: any) => sum + (Number(c.balance) || 0), 0) +
                      banks.reduce((sum: number, b: any) => sum + (Number(b.balance) || 0), 0);

    if (products.length === 0) warnings.push('هیچ کالایی در لیست موجودی ثبت نشده است.');
    if (invoices.length === 0) warnings.push('هیچ فاکتور فروشی در فایل پشتیبان وجود ندارد.');

    return {
      isValid: true,
      timestamp: parsed.timestamp || parsed.exportedAt || new Date().toISOString(),
      version: parsed.version || '2.5.0',
      storeName: parsed.store || d.settings?.storeName || 'طلافروشی حاجی‌زاده',
      counts: {
        products: products.length,
        invoices: invoices.length,
        contacts: contacts.length,
        purchases: purchases.length,
        checks: checks.length,
        bankAccounts: banks.length,
        cashboxes: cashboxes.length,
        debts: debts.length,
        workshops: workshops.length,
        accountingDocs: accountingDocs.length,
      },
      totalGoldWeightGrams: totalGoldWeight,
      totalCashBalances: totalCash,
      warnings,
    };
  } catch (e: any) {
    return {
      isValid: false,
      timestamp: new Date().toISOString(),
      version: 'نامشخص',
      storeName: 'نامشخص',
      counts: {
        products: 0,
        invoices: 0,
        contacts: 0,
        purchases: 0,
        checks: 0,
        bankAccounts: 0,
        cashboxes: 0,
        debts: 0,
        workshops: 0,
        accountingDocs: 0,
      },
      totalGoldWeightGrams: 0,
      totalCashBalances: 0,
      warnings: ['ساختار فایل JSON معتبر نمی‌باشد یا مخدوش شده است.'],
    };
  }
}
