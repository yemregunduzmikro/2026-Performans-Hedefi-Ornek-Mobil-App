import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  type StyleProp, type TextInputProps, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '../documentTypes';
import { createStyles, useTheme } from '../store/Theme';
import { font, radius, spacing, type TintName } from '../theme';
import type { Tone } from '../types';
import { includesText } from '../utils/format';

/** Kaydırılabilir sayfa. footer verilirse altta sabit durur. */
export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: spacing.md + insets.bottom }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}

export function Card({ title, right, children, style }: { title?: string; right?: ReactNode; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <View style={[styles.card, style]}>
      {(title || right) && (
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{title}</Text>
          {right}
        </View>
      )}
      {children}
    </View>
  );
}

/** Renkli zemin üzerinde ikon. */
export function IconTile({ icon, tint = 'blue', size = 40 }: { icon: IconName; tint?: TintName; size?: number }) {
  const { tints } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: tints[tint].bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={size * 0.5} color={tints[tint].fg} />
    </View>
  );
}

const toneTints: Record<Tone, TintName> = { success: 'green', error: 'rose', warning: 'amber', information: 'blue', neutral: 'gray' };

export function Badge({ text, tone = 'neutral' }: { text: string; tone?: Tone }) {
  const styles = useStyles();
  const { fg, bg } = useTheme().tints[toneTints[tone]];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: fg }]} />
      <Text style={[styles.badgeText, { color: fg }]}>{text}</Text>
    </View>
  );
}

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger' | 'ghost';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Button({ title, onPress, variant = 'primary', icon, style }: ButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const filled = variant === 'primary' || variant === 'danger';
  const color = filled ? colors.onPrimary : variant === 'ghost' ? colors.accent : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: colors.primary },
        variant === 'danger' && { backgroundColor: colors.dangerFill },
        variant === 'outline' && { borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.card },
        pressed && styles.pressed,
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={color} />}
      <Text style={[styles.buttonText, { color }]}>{title}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Ionicons name={icon} size={20} color={colors.text} />
    </Pressable>
  );
}

export function Field({ label, error, ...input }: { label: string; error?: string } & TextInputProps) {
  const styles = useStyles();
  const { colors, isDark } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        {...input}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, input.multiline && styles.multiline, focused && { borderColor: colors.accent }, !!error && { borderColor: colors.danger }]}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (text: string) => void; placeholder: string }) {
  const styles = useStyles();
  const { colors, isDark } = useTheme();
  return (
    <View style={styles.search}>
      <Ionicons name="search" size={18} color={colors.textMuted} />
      <TextInput
        accessibilityLabel={placeholder}
        style={styles.searchInput}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        autoCorrect={false}
      />
      {value !== '' && (
        <Pressable onPress={() => onChange('')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Aramayı temizle">
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

/** Ekranın altından açılan panel. */
export function Sheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={styles.sheetRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.sheetBackdrop} onPress={onClose} accessibilityLabel="Paneli kapat" />
        <View style={[styles.sheet, { paddingBottom: spacing.lg + insets.bottom }]}>
          <View style={styles.handle} />
          <View style={styles.cardHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <IconButton icon="close" label="Kapat" onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export interface Option {
  value: string;
  label: string;
}

export function Select({ label, value, options, onChange, error, placeholder = 'Seçiniz', searchable }: {
  label: string; value: string; options: Option[]; onChange: (value: string) => void;
  error?: string; placeholder?: string; searchable?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find((o) => o.value === value);
  const visible = query ? options.filter((o) => includesText(o.label, query)) : options;
  const close = () => {
    setOpen(false);
    setQuery('');
  };
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        style={[styles.input, styles.select, !!error && { borderColor: colors.danger }]}
        onPress={() => setOpen(true)}
      >
        <Text numberOfLines={1} style={[styles.selectText, !selected && { color: colors.textMuted }]}>{selected?.label ?? placeholder}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
      </Pressable>
      {error && <Text style={styles.error}>{error}</Text>}
      <Sheet visible={open} title={label.replace(' *', '')} onClose={close}>
        {searchable && <SearchBar value={query} onChange={setQuery} placeholder="Ara" />}
        {visible.map((o) => (
          <ListRow
            key={o.value}
            title={o.label}
            right={o.value === value ? <Ionicons name="checkmark-circle" size={22} color={colors.accent} /> : <View />}
            onPress={() => {
              onChange(o.value);
              close();
            }}
          />
        ))}
        {visible.length === 0 && <EmptyState text="Sonuç bulunamadı." />}
      </Sheet>
    </View>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, active && styles.selected]}
          >
            <Text style={[styles.segmentText, active && styles.selectedText]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Yana kaydırılan seçenekler; Segmented'a sığmayan listeler için. */
export function Chips({ options, value, onChange }: { options: Option[]; value: string; onChange: (value: string) => void }) {
  const styles = useStyles();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.chip, active && styles.selected]}
          >
            <Text style={[styles.segmentText, active && styles.selectedText]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function ListRow({ title, subtitle, icon, tint = 'blue', right, onPress, danger }: {
  title: string; subtitle?: string; icon?: IconName; tint?: TintName; right?: ReactNode; onPress?: () => void; danger?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon && <IconTile icon={icon} tint={danger ? 'rose' : tint} />}
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, danger && { color: colors.danger }]}>{title}</Text>
        {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />)}
    </Pressable>
  );
}

export function InfoRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text selectable style={[styles.infoValue, strong && styles.infoStrong]}>{value}</Text>
    </View>
  );
}

export function SwitchRow({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.rowTitle, { flex: 1 }]}>{label}</Text>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.chartIn, false: colors.borderStrong }} thumbColor="#FFFFFF" />
    </View>
  );
}

export function EmptyState({ text }: { text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.empty}>
      <IconTile icon="file-tray-outline" tint="gray" size={64} />
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

export function Note({ text }: { text: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.note}>
      <Ionicons name="information-circle" size={18} color={colors.accent} />
      <Text style={styles.noteText}>{text}</Text>
    </View>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl * 2 },
  footer: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, paddingHorizontal: spacing.lg, backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, boxShadow: colors.shadow },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, boxShadow: colors.shadow },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  cardTitle: { flexShrink: 1, fontSize: font.medium, fontWeight: '700', color: colors.text },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: font.small, fontWeight: '600' },
  button: { minHeight: 50, borderRadius: radius.md, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  buttonText: { fontSize: 15, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.border },
  pressed: { opacity: 0.6 },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  input: { minHeight: 50, borderWidth: 1.5, borderColor: colors.field, borderRadius: radius.md, paddingHorizontal: spacing.lg, fontSize: font.medium, color: colors.text, backgroundColor: colors.field },
  multiline: { minHeight: 92, paddingTop: spacing.md, textAlignVertical: 'top' },
  select: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  selectText: { flex: 1, fontSize: font.medium, color: colors.text },
  error: { fontSize: font.small, color: colors.danger },
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.lg },
  searchInput: { flex: 1, minWidth: 0, minHeight: 48, fontSize: font.medium, color: colors.text },
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  sheetBackdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay },
  sheet: { maxHeight: '85%', backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, paddingTop: spacing.sm },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, marginBottom: spacing.sm },
  sheetTitle: { flexShrink: 1, fontSize: font.title, fontWeight: '700', color: colors.text },
  sheetContent: { paddingTop: spacing.md, gap: spacing.sm },
  segmented: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.md, padding: 4, borderWidth: 1, borderColor: colors.border },
  segment: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  segmentText: { fontSize: font.body, fontWeight: '600', color: colors.textSecondary },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  selectedText: { color: colors.onPrimary },
  bleed: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  chip: { minHeight: 40, paddingHorizontal: spacing.lg, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 6 },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowSubtitle: { fontSize: 13, color: colors.textSecondary },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  infoLabel: { fontSize: font.body, color: colors.textSecondary },
  infoValue: { flex: 1, textAlign: 'right', fontSize: font.body, fontWeight: '600', color: colors.text },
  infoStrong: { fontSize: 20, fontWeight: '800' },
  empty: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  emptyText: { fontSize: font.body, color: colors.textSecondary, textAlign: 'center' },
  note: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.md },
  noteText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
}));
