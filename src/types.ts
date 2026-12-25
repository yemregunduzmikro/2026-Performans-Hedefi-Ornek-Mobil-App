export type DocType =
  | 'EInvoice'
  | 'EArchive'
  | 'EDespatch'
  | 'ESelfEmploye'
  | 'ECreditNote'
  | 'EExpenseSlip';

/** draft: taslak, out: giden, in: gelen */
export type Box = 'draft' | 'out' | 'in';
export type Tone = 'success' | 'error' | 'warning' | 'information' | 'neutral';
export type Currency = 'TRY' | 'USD' | 'EUR';

export interface Line {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;
  vatRate: number;
}

export interface EDocument {
  id: string;
  type: DocType;
  box: Box;
  gibNo?: string;
  draftNo: string;
  ettn: string;
  scenario?: string;
  invoiceType?: string;
  createdAt: string;
  documentDate: string;
  partyTitle: string;
  partyTaxNo: string;
  currency: Currency;
  lines: Line[];
  status: string;
  reportStatus?: string;
  note?: string;
  plate?: string;
  driver?: string;
  isRead: boolean;
  flagged: boolean;
  cancelled: boolean;
}

export interface Customer {
  id: string;
  title: string;
  taxNo: string;
  taxOffice: string;
  email: string;
  phone: string;
  city: string;
  district: string;
  address: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  unit: string;
  price: number;
  vatRate: number;
}

export interface PortalUser {
  id: string;
  email: string;
  role: 'Admin' | 'Kullanıcı';
  active: boolean;
}

export interface Prefix {
  id: string;
  type: DocType;
  code: string;
  active: boolean;
}

export interface Report {
  id: string;
  name: string;
  kind: string;
  range: string;
  requestedAt: string;
  status: string;
}
