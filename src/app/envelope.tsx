import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Badge, Button, Card, EmptyState, Field, InfoRow, Screen } from '../components/ui';
import { statuses } from '../documentTypes';
import { useStore } from '../store/AppStore';

const codes: Record<string, string> = { Kuyrukta: '1000', "GİB'te İşleniyor": '1100', Başarısız: '1215' };

export default function EnvelopeScreen() {
  const params = useLocalSearchParams<{ ettn?: string }>();
  const { documents } = useStore();
  const [uuid, setUuid] = useState(params.ettn ?? '');
  const [searched, setSearched] = useState(params.ettn ?? '');
  const doc = documents.find((d) => d.box !== 'draft' && d.ettn === searched.trim().toLowerCase());

  return (
    <Screen>
      <Card>
        <Field label="Zarf UUID" value={uuid} onChangeText={setUuid} autoCapitalize="none" autoCorrect={false} />
        <Button title="Sorgula" icon="search" onPress={() => setSearched(uuid)} />
      </Card>
      {searched !== '' && (doc ? (
        <Card title={doc.gibNo} right={<Badge text={doc.status} tone={statuses[doc.status]?.tone} />}>
          <InfoRow label="Kod" value={codes[doc.status] ?? '1300'} />
          <InfoRow label="Açıklama" value={statuses[doc.status]?.description ?? '-'} />
        </Card>
      ) : <EmptyState text="Bu UUID ile bir zarf bulunamadı." />)}
    </Screen>
  );
}
