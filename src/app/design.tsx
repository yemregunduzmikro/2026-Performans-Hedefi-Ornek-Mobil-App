import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Note, Screen, Select } from '../components/ui';
import { docTypeKeys, docTypes } from '../documentTypes';
import { company } from '../mock/data';
import { useFeedback } from '../store/Feedback';
import { createStyles, useTheme } from '../store/Theme';
import { font, palettes, radius, spacing } from '../theme';
import type { DocType } from '../types';

const themes = [
  { name: 'Klasik', color: palettes.light.primary },
  { name: 'Mavi', color: palettes.light.accent },
  { name: 'Yeşil', color: palettes.light.success },
];

export default function DesignScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { toast } = useFeedback();
  const [type, setType] = useState<DocType>('EInvoice');
  const [selected, setSelected] = useState(themes[0]);
  return (
    <Screen footer={<Button title="Tasarımı kaydet" style={{ flex: 1 }} onPress={() => toast('Tasarım kaydedildi (demo).')} />}>
      <Note text="Basit tasarım modu: hazır şablonlardan birini seçin. Gelişmiş (XSLT) tasarım için web portalını kullanın." />
      <Select label="Belge tipi" value={type} onChange={(v) => setType(v as DocType)} options={docTypeKeys.map((t) => ({ value: t, label: docTypes[t].title }))} />
      <View style={styles.themes}>
        {themes.map((t) => (
          <Pressable
            key={t.name} onPress={() => setSelected(t)} accessibilityRole="radio" accessibilityState={{ checked: t.name === selected.name }}
            style={[styles.theme, t.name === selected.name && { borderColor: colors.accent, borderWidth: 2 }]}
          >
            <View style={[styles.swatch, { backgroundColor: t.color }]} />
            <Text style={styles.text}>{t.name}</Text>
          </Pressable>
        ))}
      </View>
      <Card title="Önizleme">
        <View style={styles.paper}>
          <View style={[styles.paperHeader, { backgroundColor: selected.color }]}>
            <Text style={styles.paperTitle}>{docTypes[type].title}</Text>
          </View>
          <Text style={styles.paperText}>{company.title}</Text>
          {[90, 70, 80, 60].map((width) => <View key={width} style={[styles.placeholder, { width: `${width}%` }]} />)}
          <View style={[styles.total, { borderColor: selected.color }]}><Text style={styles.paperText}>Ödenecek tutar: 1.200,00 TL</Text></View>
        </View>
      </Card>
    </Screen>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  themes: { flexDirection: 'row', gap: spacing.sm },
  theme: { flex: 1, alignItems: 'center', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  swatch: { width: 36, height: 36, borderRadius: 18 },
  text: { fontSize: font.body, color: colors.text },
  paperText: { fontSize: font.body, color: palettes.light.text },
  paper: { backgroundColor: '#FFFFFF', borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, gap: spacing.md },
  paperHeader: { padding: spacing.md },
  paperTitle: { color: '#FFFFFF', fontWeight: '700', fontSize: font.medium },
  placeholder: { height: 10, backgroundColor: palettes.light.border, borderRadius: 5 },
  total: { borderTopWidth: 2, paddingTop: spacing.md, alignItems: 'flex-end' },
}));
