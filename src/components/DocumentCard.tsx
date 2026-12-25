import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { docTypes, statuses } from '../documentTypes';
import { createStyles, useTheme } from '../store/Theme';
import { font, radius, spacing } from '../theme';
import type { EDocument } from '../types';
import { calculateTotals } from '../utils/documents';
import { formatDate, formatMoney } from '../utils/format';
import { Badge, IconTile } from './ui';

interface Props {
  doc: EDocument;
  onPress: (doc: EDocument) => void;
  onMenu: (doc: EDocument) => void;
}

export const DocumentCard = memo(function DocumentCard({ doc, onPress, onMenu }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const info = docTypes[doc.type];
  const kind = [doc.scenario, doc.invoiceType].filter(Boolean).join(' · ');
  return (
    <View style={styles.card}>
      <Pressable style={({ pressed }) => [styles.body, pressed && { opacity: 0.6 }]} onPress={() => onPress(doc)} accessibilityRole="button">
        <View style={styles.top}>
          <View>
            <IconTile icon={info.icon} tint={info.tint} size={44} />
            {!doc.isRead && <View style={styles.dot} accessibilityLabel="Okunmadı" />}
          </View>
          <View style={styles.texts}>
            <Text style={[styles.party, !doc.isRead && { fontWeight: '800' }]} numberOfLines={1}>{doc.partyTitle || 'Alıcı seçilmedi'}</Text>
            <View style={styles.line}>
              {doc.flagged && <Ionicons name="flag" size={13} color={colors.danger} accessibilityLabel="İşaretli" />}
              <Text style={[styles.meta, doc.cancelled && styles.cancelled]} numberOfLines={1}>{doc.gibNo ?? doc.draftNo}</Text>
            </View>
            <Text style={styles.meta} numberOfLines={1}>{[formatDate(doc.documentDate), kind].filter(Boolean).join(' · ')}</Text>
          </View>
        </View>
        <View style={styles.bottom}>
          <Badge text={doc.cancelled ? 'İptal Edildi' : doc.status} tone={doc.cancelled ? 'neutral' : statuses[doc.status]?.tone} />
          <Text style={styles.amount}>{formatMoney(calculateTotals(doc.type, doc.lines).payable, doc.currency)}</Text>
        </View>
      </Pressable>
      <Pressable style={styles.menu} onPress={() => onMenu(doc)} accessibilityRole="button" accessibilityLabel={`${doc.gibNo ?? doc.draftNo} işlemleri`}>
        <Ionicons name="ellipsis-horizontal" size={20} color={colors.textMuted} />
      </Pressable>
    </View>
  );
});

const useStyles = createStyles((colors) => StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, boxShadow: colors.shadow },
  body: { padding: spacing.lg, gap: spacing.md },
  top: { flexDirection: 'row', gap: spacing.md, paddingRight: 32 },
  dot: { position: 'absolute', top: -3, right: -3, width: 13, height: 13, borderRadius: 7, borderWidth: 2, borderColor: colors.card, backgroundColor: colors.chartIn },
  texts: { flex: 1, gap: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  party: { fontSize: font.medium, fontWeight: '600', color: colors.text },
  meta: { flexShrink: 1, fontSize: 13, color: colors.textSecondary },
  cancelled: { textDecorationLine: 'line-through' },
  bottom: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  amount: { fontSize: font.title, fontWeight: '800', color: colors.text },
  menu: { position: 'absolute', top: 6, right: 6, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
}));
