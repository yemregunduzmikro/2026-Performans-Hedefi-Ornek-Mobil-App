import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/ui';
import { font, radius, spacing } from '../theme';
import { createStyles } from './Theme';

interface ConfirmOptions {
  title: string;
  message: string;
  action: string;
  destructive?: boolean;
  onConfirm: () => void;
}

interface FeedbackValue {
  toast: (message: string) => void;
  confirm: (options: ConfirmOptions) => void;
}

const FeedbackContext = createContext<FeedbackValue | null>(null);

/** Kısa bilgi mesajı ve onay penceresi. Alert.alert web'de çalışmadığı için kendi bileşenimiz. */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const [message, setMessage] = useState<string | null>(null);
  const [dialog, setDialog] = useState<ConfirmOptions | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const toast = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(null), 2800);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(() => ({ toast, confirm: setDialog }), [toast]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {dialog && (
        <View style={styles.overlay} accessibilityViewIsModal>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setDialog(null)} accessibilityLabel="Kapat" />
          <View style={styles.dialog}>
            <Text style={styles.title}>{dialog.title}</Text>
            <Text style={styles.message}>{dialog.message}</Text>
            <View style={styles.actions}>
              <Button title="Vazgeç" variant="outline" style={styles.flex} onPress={() => setDialog(null)} />
              <Button
                title={dialog.action}
                variant={dialog.destructive ? 'danger' : 'primary'}
                style={styles.flex}
                onPress={() => {
                  setDialog(null);
                  dialog.onConfirm();
                }}
              />
            </View>
          </View>
        </View>
      )}
      {message && (
        <View style={styles.toast} pointerEvents="none" accessibilityLiveRegion="polite">
          <Text style={styles.toastText}>{message}</Text>
        </View>
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error('useFeedback, FeedbackProvider içinde kullanılmalı');
  return value;
}

const useStyles = createStyles((colors) => StyleSheet.create({
  flex: { flex: 1 },
  overlay: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xl,
  },
  dialog: { width: '100%', maxWidth: 420, backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.md },
  title: { fontSize: font.title, fontWeight: '700', color: colors.text },
  message: { fontSize: font.body, lineHeight: 20, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  toast: {
    position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: 96, alignSelf: 'center',
    boxShadow: '0px 8px 24px rgba(0,0,0,0.25)', backgroundColor: colors.toast, borderRadius: radius.md, padding: spacing.lg,
  },
  toastText: { fontWeight: '600', color: colors.onPrimary, fontSize: font.body, textAlign: 'center' },
}));
