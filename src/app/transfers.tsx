import { Badge, Button, Card, InfoRow, Note, Screen } from '../components/ui';
import { transfers } from '../mock/data';
import { useFeedback } from '../store/Feedback';
import { formatDate } from '../utils/format';

export default function TransfersScreen() {
  const { toast } = useFeedback();
  return (
    <Screen>
      <Note text="Yalnızca ZIP formatında dosya yükleyebilirsiniz. Sadece XML formatındaki e-Belgeler desteklenir." />
      <Button title="Transfer e-Belge yükle" icon="cloud-upload-outline" onPress={() => toast('Demo sürümünde dosya yüklenmez.')} />
      {transfers.map((t) => (
        <Card key={t.id} title={t.file} right={<Badge text={t.status} tone={t.status === 'Başarılı' ? 'success' : 'error'} />}>
          <InfoRow label="Boyut" value={t.size} />
          <InfoRow label="Tarih" value={formatDate(t.date)} />
          <InfoRow label="Detay" value={t.detail} />
        </Card>
      ))}
    </Screen>
  );
}
