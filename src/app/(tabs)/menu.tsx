import { useRouter } from 'expo-router';
import { Card, ListRow, Screen, Segmented } from '../../components/ui';
import type { IconName } from '../../documentTypes';
import { useStore } from '../../store/AppStore';
import { useFeedback } from '../../store/Feedback';
import { useTheme } from '../../store/Theme';
import type { TintName } from '../../theme';

const groups: { title: string; tint: TintName; items: [string, IconName, string][] }[] = [
  {
    title: 'İşlemler', tint: 'blue',
    items: [
      ['Ürün-Hizmet İşlemleri', 'cube-outline', '/products'],
      ['Raporlar', 'bar-chart-outline', '/reports'],
      ['GİB Kayıtlı Kullanıcılar', 'search-outline', '/gib-users'],
      ['Zarf Durum Sorgulama', 'mail-open-outline', '/envelope'],
      ['Transfer e-Belgeler', 'swap-horizontal-outline', '/transfers'],
      ['Figopara Entegrasyonu', 'cash-outline', '/figopara'],
      ['GİB Duyuruları', 'megaphone-outline', '/notices'],
    ],
  },
  {
    title: 'Ayarlar', tint: 'purple',
    items: [
      ['Firma Profili', 'business-outline', '/company'],
      ['Belge Ön Eki', 'pricetag-outline', '/prefixes'],
      ['Kullanıcı İşlemleri', 'people-circle-outline', '/users'],
      ['e-Belge Dizayn', 'color-palette-outline', '/design'],
      ['e-Posta ve SMS Ayarları', 'notifications-outline', '/notifications'],
      ['Hesabım ve Güvenlik', 'shield-checkmark-outline', '/profile'],
    ],
  },
];

export default function MenuScreen() {
  const router = useRouter();
  const { signOut } = useStore();
  const { mode, setMode } = useTheme();
  const { confirm } = useFeedback();
  return (
    <Screen>
      <Card title="Görünüm">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[{ value: 'system', label: 'Sistem' }, { value: 'light', label: 'Gündüz' }, { value: 'dark', label: 'Gece' }]}
        />
      </Card>
      {groups.map((group) => (
        <Card key={group.title} title={group.title}>
          {group.items.map(([title, icon, href]) => (
            <ListRow key={href} title={title} icon={icon} tint={group.tint} onPress={() => router.push(href)} />
          ))}
        </Card>
      ))}
      <Card>
        <ListRow
          title="Çıkış Yap" icon="log-out-outline" danger
          onPress={() => confirm({ title: 'Çıkış yap', message: 'Oturumunuz kapatılacak.', action: 'Çıkış yap', onConfirm: signOut })}
        />
      </Card>
    </Screen>
  );
}
