import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Button, Card, EmptyState, ListRow, Screen, SearchBar } from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { includesText } from '../../utils/format';

export default function CustomersScreen() {
  const router = useRouter();
  const { customers } = useStore();
  const [query, setQuery] = useState('');
  const visible = customers.filter((c) => includesText(`${c.title} ${c.taxNo}`, query));
  return (
    <Screen>
      <SearchBar value={query} onChange={setQuery} placeholder="VKN/TCKN veya unvan ara" />
      <Button title="Yeni Müşteri" icon="add" onPress={() => router.push('/customer/new')} />
      <Card title={`${visible.length} müşteri`}>
        {visible.map((c) => (
          <ListRow key={c.id} icon="business-outline" title={c.title} subtitle={`${c.taxNo} · ${c.city}`} onPress={() => router.push(`/customer/${c.id}`)} />
        ))}
        {visible.length === 0 && <EmptyState text="Aramanıza uygun müşteri bulunamadı." />}
      </Card>
    </Screen>
  );
}
