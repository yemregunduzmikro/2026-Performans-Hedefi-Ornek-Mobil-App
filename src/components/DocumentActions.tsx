import { useRouter } from 'expo-router';
import { docTypes, type IconName } from '../documentTypes';
import { useStore } from '../store/AppStore';
import { useFeedback } from '../store/Feedback';
import type { EDocument } from '../types';
import { canRespond } from '../utils/documents';
import { ListRow, Sheet } from './ui';

interface Action {
  title: string;
  icon: IconName;
  danger?: boolean;
  run: () => void;
}

/** Portaldaki satır menüsünün (_rowDetailDropdown) karşılığı. Seçenekler belgenin tipine ve kutusuna göre değişir. */
export function DocumentActions({ doc, onClose, onRemoved }: { doc: EDocument | null; onClose: () => void; onRemoved?: () => void }) {
  const actions = useActions(doc, onRemoved);
  return (
    <Sheet visible={!!doc} title={doc?.gibNo ?? doc?.draftNo ?? ''} onClose={onClose}>
      {actions.map((a) => (
        <ListRow
          key={a.title}
          title={a.title}
          icon={a.icon}
          danger={a.danger}
          onPress={() => {
            onClose();
            a.run();
          }}
        />
      ))}
    </Sheet>
  );
}

function useActions(doc: EDocument | null, onRemoved?: () => void): Action[] {
  const router = useRouter();
  const store = useStore();
  const { toast, confirm } = useFeedback();
  if (!doc) return [];

  const demo = (title: string, icon: IconName): Action => ({ title, icon, run: () => toast(`${title}: demo sürümünde dosya üretilmez.`) });
  const edit = (id: string) => router.push(`/document/form?id=${id}`);

  if (doc.box === 'draft') {
    return [
      { title: 'Düzenle', icon: 'create-outline', run: () => edit(doc.id) },
      { title: 'Kopyala', icon: 'copy-outline', run: () => edit(store.copyDocument(doc)) },
      {
        title: 'Sil', icon: 'trash-outline', danger: true,
        run: () => confirm({
          title: 'Taslağı sil', message: 'Bu işlem geri alınamaz.', action: 'Sil', destructive: true,
          onConfirm: () => {
            onRemoved?.();
            store.removeDocument(doc.id);
            toast('Taslak silindi.');
          },
        }),
      },
    ];
  }

  const respond = (accept: boolean) => confirm({
    title: accept ? 'Belgeyi kabul et' : 'Belgeyi reddet',
    message: 'Yanıtınız gönderilecek. Onaylıyor musunuz?',
    action: accept ? 'Kabul et' : 'Reddet',
    destructive: !accept,
    onConfirm: () => {
      store.updateDocument(doc.id, { status: accept ? 'Kabul Edildi' : 'Reddedildi', isRead: true });
      toast('Yanıtınız gönderildi.');
    },
  });

  const list: Action[] = [];
  if (canRespond(doc)) {
    list.push(
      { title: 'Kabul et', icon: 'checkmark-circle-outline', run: () => respond(true) },
      { title: 'Reddet', icon: 'close-circle-outline', danger: true, run: () => respond(false) },
    );
  }
  list.push(demo('PDF İndir', 'document-outline'), demo('XML İndir', 'code-slash-outline'), demo('Yazdır', 'print-outline'));

  if (doc.box === 'in') {
    list.push({
      title: doc.isRead ? 'Okunmadı Olarak İşaretle' : 'Okundu Olarak İşaretle', icon: 'mail-outline',
      run: () => store.updateDocument(doc.id, { isRead: !doc.isRead }),
    });
    if (doc.type === 'EInvoice') {
      list.push({
        title: 'Doğrudan İade', icon: 'return-down-back-outline',
        run: () => edit(store.copyDocument(doc, { invoiceType: 'İade', scenario: 'Temel', note: `${doc.gibNo} numaralı faturanın iadesidir.` })),
      });
    }
    if (!store.customers.some((c) => c.taxNo === doc.partyTaxNo)) {
      list.push({ title: 'Müşteri Listesine Kaydet', icon: 'person-add-outline', run: () => router.push(`/customer/new?title=${encodeURIComponent(doc.partyTitle)}&taxNo=${doc.partyTaxNo}`) });
    }
  } else {
    list.push({ title: 'Kopyala', icon: 'copy-outline', run: () => edit(store.copyDocument(doc)) });
    if (!docTypes[doc.type].hasReport) {
      list.push({ title: "GİB'teki Zarf Durumunu Sorgula", icon: 'search-outline', run: () => router.push(`/envelope?ettn=${doc.ettn}`) });
    }
  }

  list.push(
    { title: doc.flagged ? 'İşareti Kaldır' : 'İşaretle', icon: 'flag-outline', run: () => store.updateDocument(doc.id, { flagged: !doc.flagged }) },
    {
      title: doc.cancelled ? 'İptal İşaretini Kaldır' : 'İptal Edildi Olarak İşaretle', icon: 'ban-outline', danger: !doc.cancelled,
      run: () => store.updateDocument(doc.id, { cancelled: !doc.cancelled }),
    },
  );
  return list;
}
