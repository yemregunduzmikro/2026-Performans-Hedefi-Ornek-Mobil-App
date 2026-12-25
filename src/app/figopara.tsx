import { useState } from 'react';
import { Text } from 'react-native';
import { Badge, Button, Card, ListRow, Screen } from '../components/ui';
import { useTheme } from '../store/Theme';
import { font } from '../theme';

const steps = ['e-Portal Ön Başvuru', 'Figopara İşlemleri', 'e-Posta Onayı ve Veri Paylaşım İzni', 'Entegrasyon Süreci Başladı'];

export default function FigoparaScreen() {
  const { colors } = useTheme();
  const [step, setStep] = useState(0);
  return (
    <Screen>
      <Card title="Figopara Entegrasyonu" right={<Badge text={step === steps.length ? 'Hizmet Devrede' : 'Başvuru Süreci'} tone={step === steps.length ? 'success' : 'information'} />}>
        <Text style={{ fontSize: font.body, lineHeight: 21, color: colors.textSecondary }}>
          Vade tarihi henüz gelmemiş e-Faturalarınızı erken tahsil etmenize yardımcı olur.
        </Text>
      </Card>
      <Card title="Başvuru süreci">
        {steps.map((title, i) => (
          <ListRow key={title} title={`${i + 1}. ${title}`} icon={i < step ? 'checkmark' : 'ellipse-outline'} tint={i < step ? 'green' : 'gray'} />
        ))}
        {step < steps.length
          ? <Button title={step === 0 ? 'Başvuru sürecini başlat' : 'Sonraki adım (demo)'} onPress={() => setStep(step + 1)} />
          : <Button title="Hizmeti durdur" variant="outline" onPress={() => setStep(0)} />}
      </Card>
    </Screen>
  );
}
