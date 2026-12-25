import { docTypes } from '../documentTypes';
import type { DocType, EDocument, Line } from '../types';

export function calculateTotals(type: DocType, lines: Line[]) {
  const info = docTypes[type];
  const net = lines.reduce((sum, l) => sum + l.quantity * l.price, 0);
  const vat = info.hasVat ? lines.reduce((sum, l) => sum + (l.quantity * l.price * l.vatRate) / 100, 0) : 0;
  const withholding = (net * info.withholding) / 100;
  return { net, vat, withholding, payable: net + vat - withholding };
}

export const dateRanges = [
  { label: 'Bugün', days: 1 },
  { label: 'Haftalık', days: 7 },
  { label: 'Son 1 ay', days: 30 },
  { label: 'Son 3 ay', days: 90 },
  { label: 'Son 6 ay', days: 180 },
  { label: 'Son 12 ay', days: 365 },
];

export function rangeStart(label: string): number {
  const days = dateRanges.find((r) => r.label === label)?.days ?? 365;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start.getTime();
}

export function inRange(doc: EDocument, label: string): boolean {
  return new Date(doc.createdAt).getTime() >= rangeStart(label);
}

/** Yanıt verilebilir mi? (Ticari e-Fatura ve e-İrsaliye) */
export function canRespond(doc: EDocument): boolean {
  return doc.box === 'in' && doc.status === 'Yanıt Bekleniyor';
}
