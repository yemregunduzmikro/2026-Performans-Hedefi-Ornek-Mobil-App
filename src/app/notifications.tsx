import { useState } from 'react';
import { Button, Card, Field, Note, Screen, SwitchRow } from '../components/ui';
import { useFeedback } from '../store/Feedback';

export default function NotificationsScreen() {
  const { toast } = useFeedback();
  const [archiveMail, setArchiveMail] = useState(true);
  const [selfEmployeMail, setSelfEmployeMail] = useState(false);
  const [sms, setSms] = useState(false);
  const [sender, setSender] = useState('demo@example.com');
  const [message, setMessage] = useState('Belgeniz oluşturuldu.');
  return (
    <Screen footer={<Button title="Kaydet" style={{ flex: 1 }} onPress={() => toast('Ayarlar kaydedildi (demo).')} />}>
      <Card title="e-Posta ayarları">
        <SwitchRow label="e-Arşiv belgelerini e-posta ile gönder" value={archiveMail} onChange={setArchiveMail} />
        <SwitchRow label="e-SMM belgelerini e-posta ile gönder" value={selfEmployeMail} onChange={setSelfEmployeMail} />
        <Field label="Gönderici e-posta adresi" value={sender} onChangeText={setSender} keyboardType="email-address" autoCapitalize="none" />
      </Card>
      <Card title="SMS bilgileri">
        <SwitchRow label="SMS gönderimi" value={sms} onChange={setSms} />
        {sms && <Field label="Mesaj" value={message} onChangeText={setMessage} multiline maxLength={160} />}
      </Card>
      <Note text="Bu ekrandaki ayarlar demo amaçlıdır; ekrandan çıkınca sıfırlanır." />
    </Screen>
  );
}
