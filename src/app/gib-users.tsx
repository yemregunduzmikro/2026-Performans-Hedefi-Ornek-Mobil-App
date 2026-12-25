import { useState } from 'react';
import { Badge, Button, Card, EmptyState, Field, InfoRow, Note, Screen } from '../components/ui';
import { customers } from '../mock/data';
import { includesText } from '../utils/format';

export default function GibUsersScreen() {
  const [taxNo, setTaxNo] = useState('');
  const [title, setTitle] = useState('');
  const [search, setSearch] = useState<{ taxNo: string; title: string } | null>(null);
  const results = search ? customers.filter((c) => c.taxNo.includes(search.taxNo.trim()) && includesText(c.title, search.title)) : [];
  const canSearch = !!(taxNo.trim() || title.trim());

  return (
    <Screen>
      <Note text="Bu ekranı kullanarak GİB’te kayıtlı kullanıcıları arayabilirsiniz. Sonuçlar örnek veridir." />
      <Card>
        <Field label="TCKN/VKN" value={taxNo} onChangeText={setTaxNo} keyboardType="number-pad" maxLength={11} />
        <Field label="Unvan / Ad Soyad" value={title} onChangeText={setTitle} />
        <Button title="Ara" icon="search" onPress={() => canSearch && setSearch({ taxNo, title })} style={!canSearch && { opacity: 0.4 }} />
      </Card>
      {results.map((c) => (
        <Card key={c.id} title={c.title} right={<Badge text="Aktif" tone="success" />}>
          <InfoRow label="VKN/TCKN" value={c.taxNo} />
          <InfoRow label="Hesap tipi" value="Özel" />
          <InfoRow label="Etiket" value="urn:mail:defaultpk@example.com" />
        </Card>
      ))}
      {search && results.length === 0 && <EmptyState text="Kayıtlı kullanıcı bulunamadı." />}
    </Screen>
  );
}
