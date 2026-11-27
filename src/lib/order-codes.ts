/**
 * Pembuat kode pesanan: nomor invoice, serial number, dan token PLN.
 *
 * SEMUA fungsi di sini hanya untuk server. Nilai serial/token sengaja TIDAK
 * dibuat saat checkout — baru diterbitkan admin setelah pembayaran terbukti
 * masuk (lihat `verifyPayment` -> `processOrder` di admin actions).
 */

import { randomInt } from 'node:crypto';

/** Huruf/angka tanpa karakter yang mudah tertukar (0/O, 1/I). */
const INVOICE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Nomor invoice: INV-<tahun>-<8 karakter acak kriptografis>.
 * Halaman status pembayaran membuka serial/token hanya dari nomor invoice,
 * jadi nomornya tidak boleh bisa ditebak atau diurutkan.
 */
export function buildInvoiceNumber(): string {
  const year = new Date().getFullYear();
  let code = '';
  for (let i = 0; i < 8; i += 1) code += INVOICE_ALPHABET[randomInt(INVOICE_ALPHABET.length)];
  return `INV-${year}-${code}`;
}

/** Serial number: YYYYMMDDHHmm + 6 digit acak. */
export function buildSerialNumber(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(
    now.getHours()
  )}${pad(now.getMinutes())}`;
  return `${stamp}${Math.floor(100000 + Math.random() * 900000)}`;
}

/** Token PLN 20 digit, dikelompokkan 5x4. */
export function buildPlnToken(): string {
  return Array.from({ length: 5 }, () => Math.floor(1000 + Math.random() * 9000)).join('-');
}
