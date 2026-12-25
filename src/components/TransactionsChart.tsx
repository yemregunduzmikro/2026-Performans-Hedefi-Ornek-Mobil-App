import { StyleSheet, Text, View } from 'react-native';
import { createStyles, useTheme } from '../store/Theme';
import { font, spacing } from '../theme';
import type { EDocument } from '../types';

const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const HEIGHT = 140;

/** Son 6 ayın gelen/giden belge adetleri. */
export function TransactionsChart({ documents }: { documents: EDocument[] }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const now = new Date();
  const data = Array.from({ length: 6 }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const inMonth = documents.filter((d) => {
      const date = new Date(d.createdAt);
      return d.box !== 'draft' && date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear();
    });
    const incoming = inMonth.filter((d) => d.box === 'in').length;
    return { label: months[month.getMonth()], incoming, outgoing: inMonth.length - incoming };
  });
  const max = Math.max(1, ...data.flatMap((d) => [d.incoming, d.outgoing]));

  const bar = (value: number, color: string) => (
    <View style={styles.barBox}>
      <Text style={styles.value}>{value}</Text>
      <View style={[styles.bar, { height: Math.max(2, (value / max) * (HEIGHT - 24)), backgroundColor: color }]} />
    </View>
  );

  return (
    <View style={{ gap: spacing.md }}>
      <View style={styles.legend}>
        <View style={[styles.swatch, { backgroundColor: colors.chartOut }]} />
        <Text style={styles.legendText}>Giden</Text>
        <View style={[styles.swatch, { backgroundColor: colors.chartIn }]} />
        <Text style={styles.legendText}>Gelen</Text>
      </View>
      <View style={styles.chart}>
        {data.map((d) => (
          <View key={d.label} style={styles.group} accessible accessibilityLabel={`${d.label}: ${d.outgoing} giden, ${d.incoming} gelen`}>
            <View style={styles.bars}>
              {bar(d.outgoing, colors.chartOut)}
              {bar(d.incoming, colors.chartIn)}
            </View>
            <Text style={styles.legendText}>{d.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: font.small, color: colors.textSecondary, marginRight: spacing.sm },
  chart: { flexDirection: 'row', justifyContent: 'space-between' },
  group: { flex: 1, alignItems: 'center', gap: 6 },
  bars: { height: HEIGHT, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  barBox: { alignItems: 'center', gap: 2 },
  bar: { width: 14, borderRadius: 5 },
  value: { fontSize: 11, color: colors.textSecondary },
}));
