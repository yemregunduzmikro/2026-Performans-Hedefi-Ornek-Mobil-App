import { Badge, Button, Card, InfoRow, Note, Screen } from '../components/ui';
import { currentUser } from '../mock/data';
import { useFeedback } from '../store/Feedback';

export default function ProfileScreen() {
  const { toast } = useFeedback();
  return (
    <Screen>
      <Card title="Kişisel bilgiler">
        <InfoRow label="Ad, soyad" value={currentUser.name} />
        <InfoRow label="e-Posta adresi" value={currentUser.email} />
        <InfoRow label="Telefon numarası" value={currentUser.phone} />
      </Card>
      <Card title="İki adımlı doğrulama" right={<Badge text="Açık" tone="success" />}>
        <Note text="Girişte şifrenize ek olarak telefonunuza veya e-posta adresinize gönderilen doğrulama kodu istenir." />
      </Card>
      <Card title="Güvenlik ve parola">
        <Note text="Hesabınızın güvenliği için parolanızı 180 günde bir değiştirmelisiniz." />
        <Button title="Parola değiştir" variant="outline" onPress={() => toast('Demo sürümünde parola değiştirilemez.')} />
      </Card>
    </Screen>
  );
}
