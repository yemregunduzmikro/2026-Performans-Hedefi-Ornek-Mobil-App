import { useState } from 'react';
import { Button, Card, EmptyState, Field, ListRow, Screen, SearchBar, Segmented, Sheet } from '../components/ui';
import { useStore } from '../store/AppStore';
import { useFeedback } from '../store/Feedback';
import type { Product } from '../types';
import { createId, formatMoney, includesText, parseNumber } from '../utils/format';

type Form = Omit<Product, 'price' | 'vatRate'> & { price: string; vatRate: string };

export default function ProductsScreen() {
  const { products, saveProduct, removeProduct } = useStore();
  const { toast, confirm } = useFeedback();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<Form | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const visible = products.filter((p) => includesText(`${p.name} ${p.code}`, query));

  const open = (p?: Product) => {
    setSubmitted(false);
    setForm(p ? { ...p, price: String(p.price), vatRate: String(p.vatRate) } : { id: createId(), code: '', name: '', unit: 'Adet', price: '', vatRate: '20' });
  };
  const patch = (change: Partial<Form>) => setForm((f) => f && { ...f, ...change });
  const errors = {
    name: form && form.name.trim().length < 3 ? 'En az 3 karakter olmalıdır' : undefined,
    code: form && !form.code.trim() ? 'Zorunlu alan' : undefined,
    unit: form && !form.unit.trim() ? 'Zorunlu alan' : undefined,
  };
  const shown: Partial<typeof errors> = submitted ? errors : {};

  const save = () => {
    setSubmitted(true);
    if (!form || Object.values(errors).some(Boolean)) return;
    saveProduct({ ...form, price: parseNumber(form.price), vatRate: parseNumber(form.vatRate) });
    setForm(null);
    toast('Ürün/hizmet kaydedildi.');
  };
  const isExisting = products.some((p) => p.id === form?.id);

  return (
    <Screen>
      <SearchBar value={query} onChange={setQuery} placeholder="Ürün/hizmet adı veya kodu ara" />
      <Button title="Yeni ürün/hizmet" icon="add" onPress={() => open()} />
      <Card title={`${visible.length} ürün/hizmet`}>
        {visible.map((p) => (
          <ListRow key={p.id} icon="cube-outline" tint="purple" title={p.name} subtitle={`${p.code} · ${formatMoney(p.price)} / ${p.unit} · KDV %${p.vatRate}`} onPress={() => open(p)} />
        ))}
        {visible.length === 0 && <EmptyState text="Aramanıza uygun ürün/hizmet bulunamadı." />}
      </Card>
      <Sheet visible={!!form} title={isExisting ? 'Ürün/hizmet düzenle' : 'Yeni ürün/hizmet'} onClose={() => setForm(null)}>
        {form && (
          <>
            <Field label="Ürün/hizmet adı *" value={form.name} onChangeText={(name) => patch({ name })} error={shown.name} />
            <Field label="Ürün/hizmet kodu *" value={form.code} onChangeText={(code) => patch({ code })} error={shown.code} />
            <Field label="Birim *" value={form.unit} onChangeText={(unit) => patch({ unit })} error={shown.unit} />
            <Field label="Birim fiyat" value={form.price} onChangeText={(price) => patch({ price })} keyboardType="decimal-pad" />
            <Segmented value={form.vatRate} onChange={(vatRate) => patch({ vatRate })} options={['0', '1', '10', '20'].map((v) => ({ value: v, label: `KDV %${v}` }))} />
            <Button title="Kaydet" onPress={save} />
            {isExisting && (
              <Button
                title="Sil" variant="outline" icon="trash-outline"
                onPress={() => {
                  const { id, name } = form;
                  setForm(null);
                  confirm({ title: 'Ürün/hizmeti sil', message: `${name} silinecek.`, action: 'Sil', destructive: true, onConfirm: () => removeProduct(id) });
                }}
              />
            )}
          </>
        )}
      </Sheet>
    </Screen>
  );
}
