import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Badge, Card, EmptyState, InfoRow, Screen, Select } from '../components/ui';
import { docTypeKeys, docTypes } from '../documentTypes';
import { useStore } from '../store/AppStore';
import type { DocType } from '../types';
import { formatDate } from '../utils/format';

export default function GibReportsScreen() {
  const params = useLocalSearchParams<{ type?: DocType }>();
  const { documents } = useStore();
  const [type, setType] = useState<DocType>(params.type ?? 'EArchive');

  // Raporlar günlük gönderilir: aynı günün belgelerini tek raporda topla.
  const days = new Map<string, { count: number; status: string }>();
  for (const d of documents) {
    if (d.type !== type || !d.reportStatus) continue;
    const day = formatDate(d.createdAt);
    days.set(day, { count: (days.get(day)?.count ?? 0) + 1, status: d.reportStatus });
  }

  return (
    <Screen>
      <Select label="Belge tipi" value={type} onChange={(v) => setType(v as DocType)} options={docTypeKeys.filter((t) => docTypes[t].hasReport).map((t) => ({ value: t, label: docTypes[t].title }))} />
      {[...days].map(([day, report]) => (
        <Card key={day} title={day} right={<Badge text={report.status} tone={report.status === 'Raporlandı' ? 'success' : 'warning'} />}>
          <InfoRow label="Belge sayısı" value={String(report.count)} />
        </Card>
      ))}
      {days.size === 0 && <EmptyState text="Kayıtlı bir rapor bulunamadı." />}
    </Screen>
  );
}
