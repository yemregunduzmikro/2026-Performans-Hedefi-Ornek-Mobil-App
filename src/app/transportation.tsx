import { Card, ListRow, Screen } from '../components/ui';
import { transportation } from '../mock/data';

export default function TransportationScreen() {
  return (
    <Screen>
      {Object.entries(transportation).map(([title, items]) => (
        <Card key={title} title={title}>
          {items.map((item) => <ListRow key={item} title={item} />)}
        </Card>
      ))}
    </Screen>
  );
}
