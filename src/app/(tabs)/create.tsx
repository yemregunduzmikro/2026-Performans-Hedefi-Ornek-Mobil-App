import { useRouter } from 'expo-router';
import { Card, ListRow, Screen } from '../../components/ui';
import { docTypeKeys, docTypes } from '../../documentTypes';

export default function CreateScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Card title="Hangi belgeyi oluşturmak istiyorsunuz?">
        {docTypeKeys.map((type) => (
          <ListRow key={type} icon={docTypes[type].icon} tint={docTypes[type].tint} title={`Yeni ${docTypes[type].title}`} onPress={() => router.push(`/document/form?type=${type}`)} />
        ))}
      </Card>
    </Screen>
  );
}
