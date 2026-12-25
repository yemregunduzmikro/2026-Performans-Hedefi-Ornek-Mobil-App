import { useState } from 'react';
import { Badge, Button, Card, Field, ListRow, Note, Screen, Select, Sheet } from '../components/ui';
import { docTypeKeys, docTypes } from '../documentTypes';
import { useStore } from '../store/AppStore';
import { useFeedback } from '../store/Feedback';
import type { DocType } from '../types';
import { createId } from '../utils/format';

export default function PrefixesScreen() {
  const { prefixes, savePrefix } = useStore();
  const { toast } = useFeedback();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<DocType>('EInvoice');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();

  const activate = (id: string, docType: DocType) => {
    // Her belge tipinde tek bir ön ek aktif olabilir.
    prefixes.filter((p) => p.type === docType).forEach((p) => savePrefix({ ...p, active: p.id === id }));
    toast('Aktif ön ek değiştirildi.');
  };
  const save = () => {
    const value = code.toUpperCase();
    if (!/^[A-Z0-9]{3}$/.test(value)) return setError('3 karakterli harf/rakam giriniz');
    if (prefixes.some((p) => p.code === value)) return setError('Bu ön ek daha önce kullanılmış');
    savePrefix({ id: createId(), type, code: value, active: false });
    setOpen(false);
    setCode('');
    setError(undefined);
    toast('Ön ek eklendi. Kullanmak için aktif hale getiriniz.');
  };

  return (
    <Screen>
      <Note text="Ön ekler e-Belge numaralarınızın başında kullanılır. Aktif yapmak istediğiniz ön eke dokunun." />
      <Button title="Yeni ön ek" icon="add" onPress={() => setOpen(true)} />
      {docTypeKeys.map((t) => (
        <Card key={t} title={docTypes[t].title}>
          {prefixes.filter((p) => p.type === t).map((p) => (
            <ListRow
              key={p.id}
              title={p.code}
              right={<Badge text={p.active ? 'Aktif' : 'Pasif'} tone={p.active ? 'success' : 'neutral'} />}
              onPress={p.active ? undefined : () => activate(p.id, t)}
            />
          ))}
        </Card>
      ))}
      <Sheet visible={open} title="Yeni ön ek" onClose={() => setOpen(false)}>
        <Select label="Belge tipi" value={type} onChange={(v) => setType(v as DocType)} options={docTypeKeys.map((t) => ({ value: t, label: docTypes[t].title }))} />
        <Field label="Kod" value={code} onChangeText={setCode} maxLength={3} autoCapitalize="characters" error={error} />
        <Button title="Kaydet" onPress={save} />
      </Sheet>
    </Screen>
  );
}
