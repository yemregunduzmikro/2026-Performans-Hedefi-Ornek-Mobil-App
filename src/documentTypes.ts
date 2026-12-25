import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { TintName } from './theme';
import type { Box, DocType, Tone } from './types';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface DocTypeInfo {
  title: string;
  plural: string;
  icon: IconName;
  tint: TintName;
  boxes: Box[];
  prefix: string;
  /** Karşı tarafın adı: Alıcı, Müstahsil... */
  party: string;
  hasVat: boolean;
  /** Mock hesaplamada kullanılan örnek stopaj oranı (%). */
  withholding: number;
  hasReport: boolean;
  scenarios: string[];
  kinds: string[];
}

/** Belge tipine göre değişen her şey burada. Yeni tip eklemek için bu tabloya satır eklemek yeterli. */
export const docTypes: Record<DocType, DocTypeInfo> = {
  EInvoice: {
    title: 'e-Fatura', plural: 'e-Faturalar', icon: 'document-text-outline', tint: 'blue', boxes: ['in', 'out', 'draft'],
    prefix: 'EFA', party: 'Alıcı', hasVat: true, withholding: 0, hasReport: false,
    scenarios: ['Temel', 'Ticari', 'Kamu', 'İhracat'], kinds: ['Satış', 'İade', 'Tevkifat', 'İstisna'],
  },
  EArchive: {
    title: 'e-Arşiv', plural: 'e-Arşiv Faturalar', icon: 'archive-outline', tint: 'purple', boxes: ['out', 'draft'],
    prefix: 'EAR', party: 'Alıcı', hasVat: true, withholding: 0, hasReport: true,
    scenarios: ['E-Arşiv'], kinds: ['Satış', 'İade', 'Tevkifat', 'İstisna'],
  },
  EDespatch: {
    title: 'e-İrsaliye', plural: 'e-İrsaliyeler', icon: 'car-outline', tint: 'amber', boxes: ['in', 'out', 'draft'],
    prefix: 'EIR', party: 'Alıcı', hasVat: false, withholding: 0, hasReport: false,
    scenarios: ['Temel'], kinds: ['Sevk'],
  },
  ESelfEmploye: {
    title: 'e-SMM', plural: 'e-Serbest Meslek Makbuzları', icon: 'briefcase-outline', tint: 'teal', boxes: ['out', 'draft'],
    prefix: 'SMM', party: 'Alıcı', hasVat: true, withholding: 20, hasReport: true, scenarios: [], kinds: [],
  },
  ECreditNote: {
    title: 'e-MM', plural: 'e-Müstahsil Makbuzları', icon: 'leaf-outline', tint: 'green', boxes: ['out', 'draft'],
    prefix: 'EMM', party: 'Müstahsil', hasVat: false, withholding: 2, hasReport: true, scenarios: [], kinds: [],
  },
  EExpenseSlip: {
    title: 'e-Gider Pusulası', plural: 'e-Gider Pusulaları', icon: 'receipt-outline', tint: 'rose', boxes: ['out', 'draft'],
    prefix: 'EGP', party: 'Alıcı', hasVat: false, withholding: 10, hasReport: true, scenarios: [], kinds: [],
  },
};

export const docTypeKeys = Object.keys(docTypes) as DocType[];

export const boxTitles: Record<Box, string> = { in: 'Gelen', out: 'Giden', draft: 'Taslak' };

/** Durum metinleri ve renkleri portaldaki invoiceEnumPipe.js ile aynı. */
export const statuses: Record<string, { tone: Tone; description: string }> = {
  Taslak: { tone: 'neutral', description: 'Belge henüz gönderilmedi.' },
  Kuyrukta: { tone: 'information', description: 'Özel Entegratörlükte Kuyrukta' },
  İşleniyor: { tone: 'information', description: 'Özel Entegratörlükte İşleniyor' },
  "GİB'te İşleniyor": { tone: 'information', description: 'E-Belgeniz GİB’te işleme alındı' },
  "GİB'e Gönderildi": { tone: 'success', description: "Özel Entegratör GİB'e Gönderdi" },
  Başarılı: { tone: 'success', description: 'Gönderilen belge başarılı' },
  Başarısız: { tone: 'error', description: 'Gönderilen belge başarısız' },
  Alındı: { tone: 'success', description: 'Alındı' },
  'Yanıt Bekleniyor': { tone: 'warning', description: '8 gün içinde yanıtlanmayan e-belgeler otomatik kabul edilir.' },
  'Kabul Edildi': { tone: 'success', description: 'Belge kabul edildi' },
  Reddedildi: { tone: 'error', description: 'Belge reddedildi' },
  'Yanıt Süresi Aşıldı': { tone: 'neutral', description: '8 günlük yanıtlama süresi aşıldı' },
};

export function statusOptions(type: DocType, box: Box): string[] {
  if (box === 'draft') return ['Taslak'];
  if (box === 'in') return ['Alındı', 'Yanıt Bekleniyor', 'Kabul Edildi', 'Reddedildi', 'Yanıt Süresi Aşıldı'];
  if (docTypes[type].hasReport) return ['Kuyrukta', 'İşleniyor', 'Başarılı', 'Başarısız'];
  return ['Kuyrukta', "GİB'te İşleniyor", 'Başarılı', 'Başarısız', 'Yanıt Bekleniyor', 'Kabul Edildi', 'Reddedildi'];
}
