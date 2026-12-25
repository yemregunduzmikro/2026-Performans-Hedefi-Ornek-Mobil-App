import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { logoSvg } from '../components/logoSvg';
import { Button, Card, Field, Note } from '../components/ui';
import { useStore } from '../store/AppStore';
import { createStyles } from '../store/Theme';
import { brand, font, radius, spacing } from '../theme';

export default function LoginScreen() {
  const styles = useStyles();
  const { signIn } = useStore();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const emailError = !/^\S+@\S+\.\S+$/.test(email) ? 'Geçerli bir e-posta adresi giriniz' : undefined;
  const passwordError = !password ? 'Parola giriniz' : undefined;

  const submit = () => {
    setSubmitted(true);
    if (!emailError && !passwordError) signIn();
  };

  return (
    <LinearGradient colors={brand.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.root}>
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <SvgXml xml={logoSvg} width={177} height={58} />
          <Text style={styles.subtitle}>e-Belgeleriniz cebinizde</Text>
        </View>
        <Card style={styles.card}>
          <Text style={styles.title}>Giriş Yap</Text>
          <Field label="e-Posta Adresi" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={submitted ? emailError : undefined} />
          <Field label="Parola" value={password} onChangeText={setPassword} secureTextEntry onSubmitEditing={submit} error={submitted ? passwordError : undefined} />
          <Button title="Giriş Yap" onPress={submit} />
          <Note text="Demo uygulamasıdır. Herhangi bir parola yazabilirsiniz; hiçbir yere gönderilmez. Gerçek parolanızı kullanmayın." />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.xl },
  brand: { alignItems: 'center', gap: spacing.sm },
  subtitle: { color: brand.textSoft, fontSize: font.body },
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', padding: spacing.xl, borderRadius: radius.xl },
  title: { fontSize: font.large, fontWeight: '800', color: colors.text },
}));
