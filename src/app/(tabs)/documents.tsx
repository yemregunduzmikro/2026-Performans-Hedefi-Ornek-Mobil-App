import { useRouter } from 'expo-router';
import { Card, IconTile, ListRow, Screen } from '../../components/ui';
import { boxTitles, docTypeKeys, docTypes, type IconName } from '../../documentTypes';
import { useStore } from '../../store/AppStore';
import type { Box } from '../../types';

const boxIcons: Record<Box, IconName> = { in: 'arrow-down-outline', out: 'arrow-up-outline', draft: 'create-outline' };

export default function DocumentTypesScreen() {
  const router = useRouter();
  const { documents } = useStore();
  return (
    <Screen>
      {docTypeKeys.map((type) => (
        <Card key={type} title={docTypes[type].title} right={<IconTile icon={docTypes[type].icon} tint={docTypes[type].tint} />}>
          {docTypes[type].boxes.map((box) => (
            <ListRow
              key={box}
              icon={boxIcons[box]}
              tint={docTypes[type].tint}
              title={`${boxTitles[box]} ${docTypes[type].plural}`}
              subtitle={`${documents.filter((d) => d.type === type && d.box === box).length} belge`}
              onPress={() => router.push(`/documents/${type}?box=${box}`)}
            />
          ))}
          {docTypes[type].hasReport && <ListRow icon="cloud-upload-outline" tint={docTypes[type].tint} title="GİB Raporları" onPress={() => router.push(`/gib-reports?type=${type}`)} />}
          {type === 'EDespatch' && <ListRow icon="bus-outline" tint={docTypes[type].tint} title="Sevkiyat Bilgileri" onPress={() => router.push('/transportation')} />}
        </Card>
      ))}
    </Screen>
  );
}
