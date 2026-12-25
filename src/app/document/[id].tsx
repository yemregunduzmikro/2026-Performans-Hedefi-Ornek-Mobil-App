import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DocumentActions } from '../../components/DocumentActions';
import { Badge, Button, Card, EmptyState, IconTile, InfoRow, Screen } from '../../components/ui';
import { docTypes, statuses } from '../../documentTypes';
import { useStore } from '../../store/AppStore';
import { useFeedback } from '../../store/Feedback';
import { createStyles, useTheme } from '../../store/Theme';
import { font, spacing } from '../../theme';
import { calculateTotals, canRespond } from '../../utils/documents';
import { formatDate, formatMoney } from '../../utils/format';

export default function DocumentDetailScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { documents, updateDocument } = useStore();
  const { confirm, toast } = useFeedback();
  const [menuOpen, setMenuOpen] = useState(false);
  const doc = documents.find((d) => d.id === id);
  if (!doc) return <Screen><EmptyState text="Belge bulunamadı." /></Screen>;

  const info = docTypes[doc.type];
  const totals = calculateTotals(doc.type, doc.lines);
  const money = (value: number) => formatMoney(value, doc.currency);

  const respond = (accept: boolean) => confirm({
    title: accept ? 'Belgeyi kabul et' : 'Belgeyi reddet',
    message: 'Yanıtınız gönderilecek. Onaylıyor musunuz?',
    action: accept ? 'Kabul et' : 'Reddet',
    destructive: !accept,
    onConfirm: () => {
      updateDocument(doc.id, { status: accept ? 'Kabul Edildi' : 'Reddedildi' });
      toast('Yanıtınız gönderildi.');
    },
  });

  const footer = canRespond(doc) ? (
    <>
      <Button title="Reddet" variant="outline" style={styles.flex} onPress={() => respond(false)} />
      <Button title="Kabul et" style={styles.flex} onPress={() => respond(true)} />
    </>
  ) : doc.box === 'draft' ? (
    <Button title="Düzenle ve gönder" icon="create-outline" style={styles.flex} onPress={() => router.push(`/document/form?id=${doc.id}`)} />
  ) : undefined;

  return (
    <Screen footer={footer}>
      <Stack.Screen
        options={{
          title: info.title,
          headerRight: () => (
            <Pressable onPress={() => setMenuOpen(true)} hitSlop={12} style={styles.menu} accessibilityRole="button" accessibilityLabel="Belge işlemleri">
              <Ionicons name="ellipsis-vertical" size={22} color={colors.text} />
            </Pressable>
          ),
        }}
      />
      <Card style={styles.hero}>
        <IconTile icon={info.icon} tint={info.tint} size={56} />
        <Text style={styles.number}>{doc.gibNo ?? doc.draftNo}</Text>
        <Text style={styles.amount}>{money(totals.payable)}</Text>
        <View style={{ alignItems: 'center' }}><Badge text={doc.cancelled ? 'İptal Edildi' : doc.status} tone={doc.cancelled ? 'neutral' : statuses[doc.status]?.tone} /></View>
        <Text style={[styles.muted, { textAlign: 'center' }]}>{doc.cancelled ? 'Belge iptal edildi olarak işaretlendi.' : statuses[doc.status]?.description}</Text>
      </Card>
      <Card title={doc.box === 'in' ? 'Gönderici bilgileri' : `${info.party} bilgileri`}>
        <InfoRow label="Unvan" value={doc.partyTitle || '-'} />
        <InfoRow label="VKN/TCKN" value={doc.partyTaxNo || '-'} />
      </Card>
      <Card title="Belge bilgileri">
        {doc.scenario && <InfoRow label="Senaryo" value={doc.scenario} />}
        {doc.invoiceType && <InfoRow label="Tip" value={doc.invoiceType} />}
        <InfoRow label="Belge tarihi" value={formatDate(doc.documentDate)} />
        <InfoRow label="Oluşturma tarihi" value={formatDate(doc.createdAt)} />
        <InfoRow label="Taslak no" value={doc.draftNo} />
        <InfoRow label="ETTN" value={doc.ettn} />
        {doc.reportStatus && <InfoRow label="Rapor durumu" value={doc.reportStatus} />}
        {doc.type === 'EDespatch' && <InfoRow label="Plaka" value={doc.plate || '-'} />}
        {doc.type === 'EDespatch' && <InfoRow label="Şoför" value={doc.driver || '-'} />}
      </Card>
      <Card title="Ürün/Hizmet bilgileri">
        {doc.lines.map((line) => (
          <View key={line.id} style={styles.line}>
            <View style={styles.flex}>
              <Text style={styles.lineName}>{line.name}</Text>
              <Text style={styles.muted}>
                {line.quantity} {line.unit} × {money(line.price)}{info.hasVat ? ` · KDV %${line.vatRate}` : ''}
              </Text>
            </View>
            <Text style={styles.lineName}>{money(line.quantity * line.price)}</Text>
          </View>
        ))}
        {doc.lines.length === 0 && <EmptyState text="Henüz ürün/hizmet eklenmedi." />}
      </Card>
      <Card title="Toplamlar">
        <InfoRow label={doc.type === 'ESelfEmploye' ? 'Brüt ücret' : 'Mal/Hizmet toplamı'} value={money(totals.net)} />
        {totals.withholding > 0 && <InfoRow label={`Stopaj (%${info.withholding})`} value={money(-totals.withholding)} />}
        {info.hasVat && <InfoRow label="Hesaplanan KDV" value={money(totals.vat)} />}
        <InfoRow label="Ödenecek tutar" value={money(totals.payable)} strong />
      </Card>
      {doc.note && <Card title="Not"><Text style={styles.lineName}>{doc.note}</Text></Card>}
      <DocumentActions doc={menuOpen ? doc : null} onClose={() => setMenuOpen(false)} onRemoved={() => router.back()} />
    </Screen>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  flex: { flex: 1 },
  menu: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  number: { fontSize: font.body, fontWeight: '600', color: colors.textSecondary, marginTop: spacing.sm },
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  amount: { fontSize: 32, fontWeight: '800', color: colors.text },
  muted: { fontSize: font.small, color: colors.textSecondary },
  line: { flexDirection: 'row', gap: spacing.md, borderTopWidth: 1, borderColor: colors.border, paddingTop: spacing.md },
  lineName: { fontSize: font.body, fontWeight: '500', color: colors.text },
}));
