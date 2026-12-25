import { docTypeKeys, docTypes, statusOptions } from '../documentTypes';
import type { Box, Customer, DocType, EDocument, PortalUser, Prefix, Product, Report } from '../types';
import { createEttn } from '../utils/format';

// Buradaki bütün kişi, firma ve numaralar uydurmadır.

/** Sabit tohumlu rastgele sayı: uygulama her açıldığında aynı mock veriler oluşur. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}
const random = seededRandom(2026);
const pick = <T,>(items: T[]): T => items[Math.floor(random() * items.length)];

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export const company = {
  title: 'Örnek Yazılım ve Ticaret A.Ş.',
  taxNo: '1111111100',
  taxOffice: 'Örnek V.D.',
  email: 'demo@example.com',
  phone: '0 312 000 00 00',
  mersis: '0111111110000001',
  tradeRegistry: '000001',
  nace: '62.01.01',
  address: 'Örnek Mah. Deneme Cad. No: 1 Çankaya / Ankara',
  banks: [{ name: 'Örnek Bank - TL', iban: 'TR00 0000 0000 0000 0000 0000 01' }],
};

export const currentUser = { name: 'Demo Kullanıcı', email: 'demo@example.com', phone: '0 500 000 00 00' };

const places = [
  ['Ankara', 'Çankaya'], ['İstanbul', 'Kadıköy'], ['İzmir', 'Bornova'], ['Bursa', 'Nilüfer'], ['Antalya', 'Muratpaşa'],
];
const customerTitles = [
  'Mavi Deniz Gıda Ltd. Şti.', 'Kuzey Yıldızı Lojistik A.Ş.', 'Çınar Mobilya San. Tic.', 'Güneş Enerji Sistemleri A.Ş.',
  'Işık Kırtasiye Ltd. Şti.', 'Anka Tekstil San. A.Ş.', 'Pınar Yapı Malzemeleri', 'Ege Tarım Ürünleri Ltd. Şti.',
  'Doruk Otomotiv A.Ş.', 'İpek Danışmanlık Ltd. Şti.', 'Şahin Elektronik Tic.', 'Yeşil Vadi Organik Gıda',
];

export const customers: Customer[] = customerTitles.map((title, i) => ({
  id: `c${i + 1}`,
  title,
  taxNo: `11111111${String(i + 1).padStart(2, '0')}`,
  taxOffice: `${places[i % places.length][1]} V.D.`,
  email: `musteri${i + 1}@example.com`,
  phone: `0 500 000 00 ${String(i + 1).padStart(2, '0')}`,
  city: places[i % places.length][0],
  district: places[i % places.length][1],
  address: `Deneme Sok. No: ${i + 1}`,
}));

export const products: Product[] = [
  { id: 'p1', code: 'YZL-001', name: 'Yazılım Lisansı (Yıllık)', unit: 'Adet', price: 12500, vatRate: 20 },
  { id: 'p2', code: 'DST-001', name: 'Teknik Destek Hizmeti', unit: 'Saat', price: 950, vatRate: 20 },
  { id: 'p3', code: 'DNS-001', name: 'Danışmanlık Hizmeti', unit: 'Saat', price: 1800, vatRate: 20 },
  { id: 'p4', code: 'KRT-010', name: 'A4 Fotokopi Kağıdı', unit: 'Koli', price: 780, vatRate: 20 },
  { id: 'p5', code: 'GDA-004', name: 'Zeytinyağı 5 L', unit: 'Adet', price: 1450, vatRate: 1 },
  { id: 'p6', code: 'TRM-002', name: 'Buğday', unit: 'Kg', price: 14.5, vatRate: 1 },
  { id: 'p7', code: 'MBL-021', name: 'Ofis Koltuğu', unit: 'Adet', price: 5600, vatRate: 10 },
  { id: 'p8', code: 'EGT-003', name: 'Kullanıcı Eğitimi', unit: 'Gün', price: 7500, vatRate: 20 },
];

// Yalnızca Ticari faturalarda (ve e-İrsaliyede) karşı taraf yanıt verebilir.
const responseStatuses = ['Yanıt Bekleniyor', 'Kabul Edildi', 'Reddedildi', 'Yanıt Süresi Aşıldı'];

function createDocument(type: DocType, box: Box, index: number): EDocument {
  const info = docTypes[type];
  const customer = pick(customers);
  const age = index === 0 ? 0 : Math.floor(random() * random() * 300);
  const createdAt = daysAgo(age);
  const awaiting = box !== 'draft' && age <= 7 && random() > 0.4 && !info.hasReport;
  const settled = statusOptions(type, box).filter(
    (s) => s !== 'Yanıt Bekleniyor' && (s !== 'Yanıt Süresi Aşıldı' || age > 8),
  );
  const status = awaiting ? 'Yanıt Bekleniyor' : age > 7 && box === 'out' ? pick(['Başarılı', 'Başarılı', 'Başarılı', 'Başarısız']) : pick(settled);
  const lines = Array.from({ length: 1 + Math.floor(random() * 3) }, (_, i) => {
    const product = pick(products);
    return {
      id: `l${i}`, name: product.name, quantity: 1 + Math.floor(random() * 10),
      unit: product.unit, price: product.price, vatRate: product.vatRate,
    };
  });
  return {
    id: `${type}-${box}-${index}`,
    type,
    box,
    draftNo: '', // assignNumbers dolduruyor
    ettn: createEttn(random),
    scenario: type === 'EInvoice' && responseStatuses.includes(status) ? 'Ticari' : info.scenarios[0],
    invoiceType: info.kinds[0],
    createdAt,
    documentDate: createdAt,
    partyTitle: customer.title,
    partyTaxNo: customer.taxNo,
    currency: info.hasVat && random() > 0.88 ? 'USD' : 'TRY',
    lines,
    status: box === 'draft' ? 'Taslak' : status,
    reportStatus: info.hasReport && box === 'out' ? (age > 2 ? 'Raporlandı' : 'Rapor bekleniyor') : undefined,
    plate: type === 'EDespatch' ? '06 ABC 001' : undefined,
    driver: type === 'EDespatch' ? 'Demo Şoför' : undefined,
    isRead: box !== 'in' || age > 10,
    flagged: random() > 0.9,
    cancelled: false,
  };
}

const counts: Record<Box, number> = { in: 24, out: 28, draft: 5 };

/** Belgeleri tarihe göre sıralayıp her yıl 1'den başlayan numara verir. */
function assignNumbers(docs: EDocument[]): EDocument[] {
  const next: Record<string, number> = {};
  return [...docs]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((doc) => {
      const year = new Date(doc.createdAt).getFullYear();
      next[year] = (next[year] ?? 0) + 1;
      const sequence = String(next[year]).padStart(9, '0');
      return { ...doc, draftNo: `TSL${sequence}`, gibNo: doc.box === 'draft' ? undefined : `${docTypes[doc.type].prefix}${year}${sequence}` };
    });
}

export const documents: EDocument[] = docTypeKeys
  .flatMap((type) =>
    docTypes[type].boxes.flatMap((box) =>
      assignNumbers(Array.from({ length: counts[box] }, (_, i) => createDocument(type, box, i))),
    ),
  )
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const notices = [
  { id: 'n1', title: 'Planlı bakım çalışması', date: daysAgo(1), body: 'Örnek duyuru: Hafta sonu 02.00-04.00 arasında planlı bakım yapılacaktır.' },
  { id: 'n2', title: 'Kılavuz güncellemesi', date: daysAgo(6), body: 'Örnek duyuru: e-Belge uygulama kılavuzunun yeni sürümü yayımlandı.' },
  { id: 'n3', title: 'Test ortamı duyurusu', date: daysAgo(15), body: 'Örnek duyuru: Test ortamı yeni paketle güncellendi.' },
];

export const users: PortalUser[] = [
  { id: 'u1', email: 'demo@example.com', role: 'Admin', active: true },
  { id: 'u2', email: 'muhasebe@example.com', role: 'Kullanıcı', active: true },
  { id: 'u3', email: 'depo@example.com', role: 'Kullanıcı', active: false },
];

export const prefixes: Prefix[] = docTypeKeys.map((type, i) => ({
  id: `pr${i}`, type, code: docTypes[type].prefix, active: true,
}));

export const reports: Report[] = [
  { id: 'r1', name: 'Aylık giden faturalar', kind: 'e-Fatura / Giden', range: 'Son 1 ay', requestedAt: daysAgo(2), status: 'Hazır' },
  { id: 'r2', name: 'KDV özeti', kind: 'e-Arşiv / Giden', range: 'Son 3 ay', requestedAt: daysAgo(5), status: 'Hazır' },
];

export const templates = [
  { id: 't1', name: 'Genel fatura raporu', kind: 'e-Fatura / Giden', ready: true, updatedAt: daysAgo(40) },
  { id: 't2', name: 'Ürün bazlı satış', kind: 'e-Arşiv / Giden', ready: false, updatedAt: daysAgo(12) },
];

export const transfers = [
  { id: 'tr1', file: 'faturalar-ocak.zip', size: '12,4 MB', date: daysAgo(3), status: 'Başarılı', detail: '248 belge aktarıldı' },
  { id: 'tr2', file: 'irsaliyeler.zip', size: '3,1 MB', date: daysAgo(9), status: 'Başarısız', detail: 'Desteklenmeyen dosya biçimi' },
];

export const transportation = {
  Plakalar: ['06 ABC 001', '34 ABC 002'],
  Şoförler: ['Demo Şoför - 11111111111', 'Örnek Şoför - 11111111112'],
  Taşıyıcılar: ['Kuzey Yıldızı Lojistik A.Ş. - 1111111102'],
};
