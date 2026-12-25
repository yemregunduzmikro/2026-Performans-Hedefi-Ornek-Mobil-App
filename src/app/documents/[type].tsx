import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { DocumentActions } from '../../components/DocumentActions';
import { DocumentCard } from '../../components/DocumentCard';
import { Button, EmptyState, SearchBar, Segmented, Select, Sheet, SwitchRow } from '../../components/ui';
import { boxTitles, docTypes, statusOptions } from '../../documentTypes';
import { useStore } from '../../store/AppStore';
import { createStyles, useTheme } from '../../store/Theme';
import { font, radius, spacing } from '../../theme';
import type { Box, DocType, EDocument } from '../../types';
import { calculateTotals, dateRanges, inRange } from '../../utils/documents';
import { includesText } from '../../utils/format';

const sorts = [
  { value: 'date', label: 'En yeni' },
  { value: 'amountDesc', label: 'Tutar (azalan)' },
  { value: 'amountAsc', label: 'Tutar (artan)' },
];
const emptyFilters = { range: 'Son 12 ay', status: '', scenario: '', sort: 'date', unread: false, flagged: false };

export default function DocumentListScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ type: DocType; box?: Box; range?: string; status?: string; unread?: string }>();
  const { documents, updateDocument } = useStore();
  const info = docTypes[params.type] ?? docTypes.EInvoice;
  const type: DocType = docTypes[params.type] ? params.type : 'EInvoice';

  const [box, setBox] = useState<Box>(params.box && info.boxes.includes(params.box) ? params.box : info.boxes[0]);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    ...emptyFilters, range: params.range ?? emptyFilters.range, status: params.status ?? '', unread: params.unread === '1',
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuDoc, setMenuDoc] = useState<EDocument | null>(null);
  const patch = (change: Partial<typeof filters>) => setFilters((f) => ({ ...f, ...change }));

  const visible = useMemo(() => {
    const list = documents.filter((d) =>
      d.type === type && d.box === box && inRange(d, filters.range) &&
      (!filters.status || d.status === filters.status) &&
      (!filters.scenario || d.scenario === filters.scenario) &&
      (!filters.unread || !d.isRead) &&
      (!filters.flagged || d.flagged) &&
      includesText(`${d.gibNo ?? ''} ${d.draftNo} ${d.partyTitle} ${d.partyTaxNo} ${d.ettn}`, query),
    );
    const amount = (d: EDocument) => calculateTotals(d.type, d.lines).payable;
    if (filters.sort === 'date') return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return list.sort((a, b) => (filters.sort === 'amountAsc' ? amount(a) - amount(b) : amount(b) - amount(a)));
  }, [documents, type, box, filters, query]);

  const activeCount = [
    filters.range !== emptyFilters.range, filters.status, filters.scenario, filters.sort !== 'date', filters.unread, filters.flagged,
  ].filter(Boolean).length;

  const openDocument = useCallback((doc: EDocument) => {
    if (!doc.isRead) updateDocument(doc.id, { isRead: true });
    router.push(`/document/${doc.id}`);
  }, [router, updateDocument]);

  const all = { value: '', label: 'Tümü' };
  const toOptions = (items: string[]) => [all, ...items.map((s) => ({ value: s, label: s }))];

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ title: info.plural }} />
      <FlatList
        data={visible}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <DocumentCard doc={item} onPress={openDocument} onMenu={setMenuDoc} />}
        ListEmptyComponent={<EmptyState text={`Filtreye uygun ${info.title} belgeniz bulunamadı.`} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Segmented
              value={box}
              options={info.boxes.map((b) => ({ value: b, label: boxTitles[b] }))}
              onChange={(b) => {
                setBox(b);
                patch({ status: '', unread: false });
              }}
            />
            <View style={styles.searchRow}>
              <View style={{ flex: 1 }}><SearchBar value={query} onChange={setQuery} placeholder="No, unvan veya VKN ara" /></View>
              <Pressable style={styles.filterButton} onPress={() => setFilterOpen(true)} accessibilityRole="button" accessibilityLabel={`Filtrele, ${activeCount} filtre etkin`}>
                <Ionicons name="options-outline" size={22} color={colors.text} />
                {activeCount > 0 && <Text style={styles.filterCount}>{activeCount}</Text>}
              </Pressable>
            </View>
            <Text style={styles.summary}>{visible.length} belge · {filters.range}</Text>
          </View>
        }
      />
      <View style={styles.fab}>
        <Button title={`Yeni ${info.title}`} icon="add" onPress={() => router.push(`/document/form?type=${type}`)} />
      </View>
      <DocumentActions doc={menuDoc} onClose={() => setMenuDoc(null)} />

      <Sheet visible={filterOpen} title="Filtrele" onClose={() => setFilterOpen(false)}>
        <Select label="Tarih aralığı" value={filters.range} onChange={(range) => patch({ range })} options={dateRanges.map((r) => ({ value: r.label, label: r.label }))} />
        <Select label="Belge durumu" value={filters.status} onChange={(status) => patch({ status })} options={toOptions(statusOptions(type, box))} />
        {info.scenarios.length > 1 && <Select label="Senaryo" value={filters.scenario} onChange={(scenario) => patch({ scenario })} options={toOptions(info.scenarios)} />}
        <Select label="Sıralama" value={filters.sort} onChange={(sort) => patch({ sort })} options={sorts} />
        {box === 'in' && <SwitchRow label="Yalnızca okunmayanlar" value={filters.unread} onChange={(unread) => patch({ unread })} />}
        <SwitchRow label="Yalnızca işaretliler" value={filters.flagged} onChange={(flagged) => patch({ flagged })} />
        <View style={styles.searchRow}>
          <Button title="Temizle" variant="outline" style={{ flex: 1 }} onPress={() => setFilters(emptyFilters)} />
          <Button title={`${visible.length} belgeyi göster`} style={{ flex: 1 }} onPress={() => setFilterOpen(false)} />
        </View>
      </Sheet>
    </View>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 110 },
  header: { gap: spacing.md },
  searchRow: { flexDirection: 'row', gap: spacing.sm },
  filterButton: { minWidth: 48, minHeight: 48, flexDirection: 'row', gap: 4, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  filterCount: { fontSize: font.body, fontWeight: '700', color: colors.accent },
  summary: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  fab: { borderRadius: radius.md, boxShadow: '0px 8px 20px rgba(8,14,25,0.28)', position: 'absolute', right: spacing.lg, bottom: spacing.xl },
}));
