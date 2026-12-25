import { Text } from 'react-native';
import { Card, Screen } from '../components/ui';
import { notices } from '../mock/data';
import { useTheme } from '../store/Theme';
import { font } from '../theme';
import { formatDate } from '../utils/format';

export default function NoticesScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      {notices.map((n) => (
        <Card key={n.id} title={n.title}>
          <Text style={{ fontSize: font.small, color: colors.textSecondary }}>{formatDate(n.date)}</Text>
          <Text style={{ fontSize: font.body, lineHeight: 21, color: colors.text }}>{n.body}</Text>
        </Card>
      ))}
    </Screen>
  );
}
