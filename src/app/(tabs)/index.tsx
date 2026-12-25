import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TransactionsChart } from '../../components/TransactionsChart';
import { Card, Chips, IconButton, IconTile, ListRow, Select } from '../../components/ui';
import { boxTitles, docTypeKeys, docTypes, type IconName } from '../../documentTypes';
import { company, notices } from '../../mock/data';
import { useStore } from '../../store/AppStore';
import { useFeedback } from '../../store/Feedback';
import { createStyles, useTheme } from '../../store/Theme';
import { brand, font, radius, spacing, type TintName } from '../../theme';
import type { DocType, EDocument } from '../../types';
import { dateRanges, inRange } from '../../utils/documents';
import { formatDate } from '../../utils/format';

const quickActions: { title: string; icon: IconName; tint: TintName; href: string }[] = [
  { title: 'e-Fatura', icon: docTypes.EInvoice.icon, tint: docTypes.EInvoice.tint, href: '/document/form?type=EInvoice' },
  { title: 'e-Arşiv', icon: docTypes.EArchive.icon, tint: docTypes.EArchive.tint, href: '/document/form?type=EArchive' },
  { title: 'e-İrsaliye', icon: docTypes.EDespatch.icon, tint: docTypes.EDespatch.tint, href: '/document/form?type=EDespatch' },
  { title: 'Müşteri', icon: 'person-add-outline', tint: 'teal', href: '/customer/new' },
];

export default function DashboardScreen() {
  const styles = useStyles();
  const { isDark, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { documents, credit } = useStore();
  const { toast } = useFeedback();
  const [range, setRange] = useState('Son 1 ay');
  const [chartType, setChartType] = useState<'all' | DocType>('all');

  const current = documents.filter((d) => inRange(d, range));
  const count = (test: (d: EDocument) => boolean) => current.filter(test).length;
  const open = (type: DocType, box: string, extra = '') =>
    router.push(`/documents/${type}?box=${box}&range=${encodeURIComponent(range)}${extra}`);

  const awaiting = `&status=${encodeURIComponent('Yanıt Bekleniyor')}`;
  const highlights: { title: string; icon: IconName; tint: TintName; box: string; extra: string; test: (d: EDocument) => boolean }[] = [
    { title: 'Okunmayan', icon: 'mail-unread-outline', tint: 'blue', box: 'in', extra: '&unread=1', test: (d) => d.box === 'in' && !d.isRead },
    { title: 'Yanıtınızı bekleyen', icon: 'time-outline', tint: 'amber', box: 'in', extra: awaiting, test: (d) => d.box === 'in' && d.status === 'Yanıt Bekleniyor' },
    { title: 'Yanıt bekleyen', icon: 'paper-plane-outline', tint: 'purple', box: 'out', extra: awaiting, test: (d) => d.box === 'out' && d.status === 'Yanıt Bekleniyor' },
  ];

  return (
    <ScrollView style={styles.root} contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={styles.welcome}>Merhaba 👋</Text>
          <Text style={styles.company} numberOfLines={1}>{company.title}</Text>
        </View>
        <IconButton icon={isDark ? 'sunny-outline' : 'moon-outline'} label={isDark ? 'Gündüz temasına geç' : 'Gece temasına geç'} onPress={() => setMode(isDark ? 'light' : 'dark')} />
        <IconButton icon="notifications-outline" label="GİB Duyuruları" onPress={() => router.push('/notices')} />
      </View>

      <LinearGradient colors={brand.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.credit}>
        <Text style={styles.creditLabel}>Kalan kontör</Text>
        <View style={styles.creditRow}>
          <Text style={styles.creditValue}>{credit.toLocaleString('tr-TR')}</Text>
          <Pressable style={styles.buy} accessibilityRole="button" onPress={() => toast('Demo sürümünde satın alma yoktur.')}>
            <Text style={styles.buyText}>Satın Al</Text>
          </Pressable>
        </View>
        {credit <= 50 && <Text style={styles.creditLabel}>Kontörünüz azalıyor.</Text>}
      </LinearGradient>

      <View style={styles.quick}>
        {quickActions.map((a) => (
          <Pressable key={a.title} style={styles.quickItem} accessibilityRole="button" accessibilityLabel={`Yeni ${a.title}`} onPress={() => router.push(a.href)}>
            <IconTile icon={a.icon} tint={a.tint} size={56} />
            <Text style={styles.quickText}>{a.title}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Belge Durumu</Text>
      <Chips value={range} onChange={setRange} options={dateRanges.map((r) => ({ value: r.label, label: r.label }))} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.highlights}>
        {highlights.map((h) => (
          <Card key={h.title} style={styles.highlight}>
            <View style={styles.highlightHeader}>
              <IconTile icon={h.icon} tint={h.tint} size={36} />
              <Text style={styles.highlightTitle}>{h.title}</Text>
            </View>
            <View style={styles.highlightRow}>
              {(['EInvoice', 'EDespatch'] as DocType[]).map((type) => (
                <Pressable key={type} accessibilityRole="button" style={styles.flex} onPress={() => open(type, h.box, h.extra)}>
                  <Text style={styles.highlightValue}>{count((d) => d.type === type && h.test(d))}</Text>
                  <Text style={styles.small}>{docTypes[type].title}</Text>
                </Pressable>
              ))}
            </View>
          </Card>
        ))}
      </ScrollView>

      <Card>
        {docTypeKeys.map((type) => (
          <View key={type} style={styles.typeRow}>
            <IconTile icon={docTypes[type].icon} tint={docTypes[type].tint} size={36} />
            <Text style={styles.typeTitle}>{docTypes[type].title}</Text>
            {docTypes[type].boxes.map((box) => (
              <Pressable key={box} accessibilityRole="button" style={styles.count} onPress={() => open(type, box)}>
                <Text style={styles.countValue}>{count((d) => d.type === type && d.box === box)}</Text>
                <Text style={styles.small}>{boxTitles[box]}</Text>
              </Pressable>
            ))}
          </View>
        ))}
      </Card>

      <Card title="Fatura Hareketleri (Son 6 ay)">
        <Select
          label="Belge tipi"
          value={chartType}
          onChange={(v) => setChartType(v as DocType | 'all')}
          options={[{ value: 'all', label: 'Tüm e-Belgeler' }, ...docTypeKeys.map((t) => ({ value: t, label: docTypes[t].title }))]}
        />
        <TransactionsChart documents={chartType === 'all' ? documents : documents.filter((d) => d.type === chartType)} />
      </Card>

      <Card title="GİB Duyuruları">
        {notices.slice(0, 2).map((n) => (
          <ListRow key={n.id} icon="megaphone-outline" tint="amber" title={n.title} subtitle={formatDate(n.date)} onPress={() => router.push('/notices')} />
        ))}
      </Card>
    </ScrollView>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  welcome: { fontSize: font.large, fontWeight: '800', color: colors.text },
  company: { fontSize: font.body, color: colors.textSecondary, marginTop: 2 },
  credit: { borderRadius: radius.xl, padding: spacing.xl, gap: spacing.xs },
  creditLabel: { fontSize: font.body, color: brand.textSoft },
  creditRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  creditValue: { fontSize: 42, fontWeight: '800', color: brand.text },
  buy: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.pill, backgroundColor: '#FFFFFF' },
  buyText: { fontSize: font.body, fontWeight: '700', color: '#121D31' },
  quick: { flexDirection: 'row', justifyContent: 'space-between' },
  quickItem: { flex: 1, alignItems: 'center', gap: spacing.sm },
  quickText: { fontSize: 13, fontWeight: '600', color: colors.text },
  section: { fontSize: font.title, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  bleed: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  highlights: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  highlight: { width: 220 },
  highlightHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  highlightTitle: { flex: 1, fontSize: font.body, fontWeight: '700', color: colors.text },
  highlightRow: { flexDirection: 'row' },
  highlightValue: { fontSize: 28, fontWeight: '800', color: colors.text },
  small: { fontSize: font.small, color: colors.textSecondary },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  typeTitle: { flex: 1, fontSize: font.body, fontWeight: '600', color: colors.text },
  count: { width: 46, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  countValue: { fontSize: font.medium, fontWeight: '800', color: colors.accent },
}));
