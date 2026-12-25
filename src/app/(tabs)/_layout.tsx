import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '../../documentTypes';
import { useTheme } from '../../store/Theme';

/** Seçili sekmede dolu, diğerlerinde çizgi ikon. */
const icon = (name: IconName) => ({ color, focused }: { color: ColorValue; focused: boolean }) => (
  <Ionicons name={(focused ? name : `${name}-outline`) as IconName} size={24} color={color as string} />
);

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { fontSize: 24, fontWeight: '800' },
        headerTitleAlign: 'left',
        headerTintColor: colors.text,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: { height: 66 + insets.bottom, paddingTop: 6, backgroundColor: colors.card, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Genel Bakış', headerShown: false, tabBarIcon: icon('grid') }} />
      <Tabs.Screen name="documents" options={{ title: 'e-Belge', headerTitle: 'e-Belgeler', tabBarIcon: icon('documents') }} />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Oluştur',
          headerTitle: 'Yeni Belge',
          tabBarAccessibilityLabel: 'Oluştur',
          tabBarLabel: () => null,
          tabBarIcon: () => (
            <View style={[styles.create, { backgroundColor: colors.chartIn }]}>
              <Ionicons name="add" size={30} color="#FFFFFF" />
            </View>
          ),
        }}
      />
      <Tabs.Screen name="customers" options={{ title: 'Müşteriler', tabBarIcon: icon('people') }} />
      <Tabs.Screen name="menu" options={{ title: 'Menü', tabBarIcon: icon('apps') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  create: { width: 50, height: 50, borderRadius: 18, marginTop: 14, alignItems: 'center', justifyContent: 'center' },
});
