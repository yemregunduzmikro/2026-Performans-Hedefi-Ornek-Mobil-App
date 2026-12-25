import type { Currency } from '../types';

const symbols: Record<Currency, string> = { TRY: 'TL', USD: 'USD', EUR: 'EUR' };

/** 12345.6 -> "12.345,60 TL". Intl'e bağımlı değil; her cihazda aynı sonucu verir. */
export function formatMoney(value: number, currency: Currency = 'TRY'): string {
  const [whole, decimal] = Math.abs(value).toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${value < 0 ? '-' : ''}${grouped},${decimal} ${symbols[currency]}`;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/** "12,5" ve "12.5" girişlerini sayıya çevirir; geçersizse 0 döner. */
export function parseNumber(text: string): number {
  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) ? value : 0;
}

/** Türkçe karakterlere duyarlı küçük harfe çevirme (İ/I sorunu). */
export function lower(text: string): string {
  return text.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
}

export function includesText(source: string, query: string): boolean {
  return lower(source).includes(lower(query.trim()));
}

export function createId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function createEttn(random: () => number = Math.random): string {
  return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(random() * 16).toString(16));
}

/** "22.12.2026" -> ISO tarih. 31.02 gibi geçersiz tarihlerde null döner. */
export function parseDate(text: string): string | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day, 12);
  return date.getMonth() === month - 1 && date.getDate() === day ? date.toISOString() : null;
}
