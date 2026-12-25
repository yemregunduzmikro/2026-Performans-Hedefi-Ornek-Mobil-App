import { useState } from 'react';
import { Badge, Button, Card, Field, InfoRow, Screen, Segmented, Select, Sheet } from '../components/ui';
import { boxTitles, docTypeKeys, docTypes } from '../documentTypes';
import { templates } from '../mock/data';
import { useStore } from '../store/AppStore';
import { useFeedback } from '../store/Feedback';
import type { DocType } from '../types';
import { dateRanges } from '../utils/documents';
import { createId, formatDate } from '../utils/format';

export default function ReportsScreen() {
  const { reports, saveReport } = useStore();
  const { toast } = useFeedback();
  const [tab, setTab] = useState<'reports' | 'templates'>('reports');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<DocType>('EInvoice');
  const [range, setRange] = useState('Son 1 ay');

  const create = () => {
    saveReport({
      id: createId(), name: name.trim() || `${docTypes[type].title} raporu`, kind: `${docTypes[type].title} / ${boxTitles.out}`,
      range, requestedAt: new Date().toISOString(), status: 'Hazırlanıyor',
    });
    setOpen(false);
    setName('');
    setTab('reports');
    toast('Rapor talebiniz oluşturuldu.');
  };

  return (
    <Screen>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'reports', label: 'Rapor Listesi' }, { value: 'templates', label: 'Şablon Listesi' }]} />
      <Button title="Rapor talebi oluştur" icon="add" onPress={() => setOpen(true)} />
      {tab === 'reports' && reports.map((r) => (
        <Card key={r.id} title={r.name} right={<Badge text={r.status} tone={r.status === 'Hazır' ? 'success' : 'information'} />}>
          <InfoRow label="Türü / Yönü" value={r.kind} />
          <InfoRow label="Tarih aralığı" value={r.range} />
          <InfoRow label="İstek tarihi" value={formatDate(r.requestedAt)} />
        </Card>
      ))}
      {tab === 'templates' && templates.map((t) => (
        <Card key={t.id} title={t.name}>
          <InfoRow label="Türü / Yönü" value={t.kind} />
          <InfoRow label="Hazır şablon" value={t.ready ? 'Evet' : 'Hayır'} />
          <InfoRow label="Güncellenme tarihi" value={formatDate(t.updatedAt)} />
        </Card>
      ))}
      <Sheet visible={open} title="Rapor talebi" onClose={() => setOpen(false)}>
        <Field label="Rapor adı" value={name} onChangeText={setName} />
        <Select label="Belge tipi" value={type} onChange={(v) => setType(v as DocType)} options={docTypeKeys.map((t) => ({ value: t, label: docTypes[t].title }))} />
        <Select label="Tarih aralığı" value={range} onChange={setRange} options={dateRanges.map((r) => ({ value: r.label, label: r.label }))} />
        <Button title="Talep oluştur" onPress={create} />
      </Sheet>
    </Screen>
  );
}
