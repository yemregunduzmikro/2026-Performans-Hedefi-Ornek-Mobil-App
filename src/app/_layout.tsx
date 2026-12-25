import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationTheme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '../store/AppStore';
import { FeedbackProvider } from '../store/Feedback';
import { ThemeProvider, useTheme } from '../store/Theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StoreProvider>
          <FeedbackProvider>
            <Navigation />
          </FeedbackProvider>
        </StoreProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Navigation() {
  const { signedIn } = useStore();
  const { colors, isDark } = useTheme();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: { ...base.colors, background: colors.background, card: colors.card, text: colors.text, border: colors.border, primary: colors.accent },
  };
  return (
    <NavigationTheme value={navigationTheme}>
    {/* Giriş ekranı iki temada da koyu olduğu için orada saat ve pil simgeleri açık renk olmalı. */}
    <StatusBar style={!signedIn || isDark ? 'light' : 'dark'} />
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Ana Sayfa' }} />
        <Stack.Screen name="documents/[type]" options={{ title: 'e-Belgeler' }} />
        <Stack.Screen name="document/[id]" options={{ title: 'Belge Detayı' }} />
        <Stack.Screen name="document/form" options={{ title: 'Yeni Belge' }} />
        <Stack.Screen name="customer/[id]" options={{ title: 'Müşteri' }} />
        <Stack.Screen name="products" options={{ title: 'Ürün-Hizmet İşlemleri' }} />
        <Stack.Screen name="reports" options={{ title: 'Raporlar' }} />
        <Stack.Screen name="gib-reports" options={{ title: 'GİB Raporları' }} />
        <Stack.Screen name="gib-users" options={{ title: 'GİB Kayıtlı Kullanıcılar' }} />
        <Stack.Screen name="envelope" options={{ title: 'Zarf Durum Sorgulama' }} />
        <Stack.Screen name="transportation" options={{ title: 'Sevkiyat Bilgileri' }} />
        <Stack.Screen name="transfers" options={{ title: 'Transfer e-Belgeler' }} />
        <Stack.Screen name="notices" options={{ title: 'GİB Duyuruları' }} />
        <Stack.Screen name="company" options={{ title: 'Firma Profili' }} />
        <Stack.Screen name="users" options={{ title: 'Kullanıcı İşlemleri' }} />
        <Stack.Screen name="prefixes" options={{ title: 'Belge Ön Eki' }} />
        <Stack.Screen name="notifications" options={{ title: 'e-Posta ve SMS Ayarları' }} />
        <Stack.Screen name="design" options={{ title: 'e-Belge Dizayn' }} />
        <Stack.Screen name="figopara" options={{ title: 'Figopara Entegrasyonu' }} />
        <Stack.Screen name="profile" options={{ title: 'Hesabım ve Güvenlik' }} />
      </Stack.Protected>
    </Stack>
    </NavigationTheme>
  );
}
