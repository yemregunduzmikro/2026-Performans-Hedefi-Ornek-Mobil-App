import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { docTypes } from '../documentTypes';
import * as mock from '../mock/data';
import type { Customer, EDocument, PortalUser, Prefix, Product, Report } from '../types';
import { createEttn, createId } from '../utils/format';

/** id'si varsa günceller, yoksa listenin başına ekler. */
function upsert<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some((x) => x.id === item.id) ? items.map((x) => (x.id === item.id ? item : x)) : [item, ...items];
}

function useStoreValue() {
  const [signedIn, setSignedIn] = useState(false);
  const [credit, setCredit] = useState(1240);
  const [documents, setDocuments] = useState<EDocument[]>(mock.documents);
  const [customers, setCustomers] = useState<Customer[]>(mock.customers);
  const [products, setProducts] = useState<Product[]>(mock.products);
  const [users, setUsers] = useState<PortalUser[]>(mock.users);
  const [prefixes, setPrefixes] = useState<Prefix[]>(mock.prefixes);
  const [reports, setReports] = useState<Report[]>(mock.reports);

  return useMemo(() => {
    const updateDocument = (id: string, patch: Partial<EDocument>) =>
      setDocuments((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)));

    return {
      signedIn, credit, documents, customers, products, users, prefixes, reports,
      signIn: () => setSignedIn(true),
      signOut: () => setSignedIn(false),

      updateDocument,
      saveDocument: (doc: EDocument) => setDocuments((list) => upsert(list, doc)),
      removeDocument: (id: string) => setDocuments((list) => list.filter((d) => d.id !== id)),
      /** Taslağı giden kutusuna taşır ve bir kontör düşer. */
      sendDocument: (doc: EDocument) => {
        const now = new Date();
        const info = docTypes[doc.type];
        const prefix = prefixes.find((p) => p.type === doc.type && p.active)?.code ?? info.prefix;
        const year = String(now.getFullYear());
        const sent = documents.filter((d) => d.gibNo?.startsWith(prefix + year)).map((d) => Number(d.gibNo!.slice(-9)));
        const sequence = String(Math.max(0, ...sent) + 1).padStart(9, '0');
        setDocuments((list) =>
          upsert(list, {
            ...doc, box: 'out', status: 'Kuyrukta', createdAt: now.toISOString(),
            gibNo: `${prefix}${year}${sequence}`,
            reportStatus: info.hasReport ? 'Rapor bekleniyor' : undefined,
          }),
        );
        setCredit((c) => c - 1);
      },
      /** Belgeden yeni bir taslak üretir (kopyala / iade). */
      copyDocument: (doc: EDocument, patch: Partial<EDocument> = {}) => {
        const now = new Date().toISOString();
        const copy: EDocument = {
          ...doc, id: createId(), box: 'draft', status: 'Taslak', gibNo: undefined, reportStatus: undefined,
          draftNo: `TSL${String(Date.now()).slice(-9)}`, ettn: createEttn(), createdAt: now, documentDate: now,
          isRead: true, flagged: false, cancelled: false, ...patch,
        };
        setDocuments((list) => [copy, ...list]);
        return copy.id;
      },

      saveCustomer: (item: Customer) => setCustomers((list) => upsert(list, item)),
      removeCustomer: (id: string) => setCustomers((list) => list.filter((x) => x.id !== id)),
      saveProduct: (item: Product) => setProducts((list) => upsert(list, item)),
      removeProduct: (id: string) => setProducts((list) => list.filter((x) => x.id !== id)),
      saveUser: (item: PortalUser) => setUsers((list) => upsert(list, item)),
      removeUser: (id: string) => setUsers((list) => list.filter((x) => x.id !== id)),
      savePrefix: (item: Prefix) => setPrefixes((list) => upsert(list, item)),
      saveReport: (item: Report) => setReports((list) => upsert(list, item)),
    };
  }, [signedIn, credit, documents, customers, products, users, prefixes, reports]);
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext.Provider value={useStoreValue()}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore, StoreProvider içinde kullanılmalı');
  return store;
}
