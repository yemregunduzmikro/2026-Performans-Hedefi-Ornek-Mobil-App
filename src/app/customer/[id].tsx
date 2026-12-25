import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Button, Card, Field, ListRow, Screen } from '../../components/ui';
import { docTypes } from '../../documentTypes';
import { useStore } from '../../store/AppStore';
import { useFeedback } from '../../store/Feedback';
import type { Customer } from '../../types';
import { calculateTotals } from '../../utils/documents';
import { createId, formatDate, formatMoney } from '../../utils/format';

/** /customer/new yeni kayıt, /customer/<id> düzenleme. */
export default function CustomerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; title?: string; taxNo?: string }>();
  const { customers, documents, saveCustomer, removeCustomer } = useStore();
  const { toast, confirm } = useFeedback();
  const existing = customers.find((c) => c.id === params.id);
  const [form, setForm] = useState<Customer>(existing ?? {
    id: createId(), title: params.title ?? '', taxNo: params.taxNo ?? '', taxOffice: '', email: '', phone: '', city: '', district: '', address: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const errors: Partial<Record<keyof Customer, string>> = {
    taxNo: !/^\d{10,11}$/.test(form.taxNo) ? '10 haneli VKN veya 11 haneli TCKN giriniz'
      : customers.some((c) => c.taxNo === form.taxNo && c.id !== form.id) ? 'Bu VKN/TCKN zaten kayıtlı' : undefined,
    title: !form.title.trim() ? 'Zorunlu alan' : undefined,
    city: !form.city.trim() ? 'Zorunlu alan' : undefined,
    district: !form.district.trim() ? 'Zorunlu alan' : undefined,
  };
  const field = (key: keyof Customer) => ({
    value: form[key],
    onChangeText: (text: string) => setForm((f) => ({ ...f, [key]: text })),
    error: submitted ? errors[key] : undefined,
  });

  const save = () => {
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return toast('Lütfen zorunlu alanları kontrol ediniz.');
    saveCustomer(form);
    toast('Müşteri kaydedildi.');
    router.back();
  };

  const related = existing ? documents.filter((d) => d.partyTaxNo === existing.taxNo).slice(0, 5) : [];

  return (
    <Screen footer={<Button title="Kaydet" style={{ flex: 1 }} onPress={save} />}>
      <Stack.Screen options={{ title: existing ? 'Müşteri Bilgileri' : 'Yeni Müşteri' }} />
      <Card title="Müşteri bilgileri">
        <Field label="VKN/TCKN *" {...field('taxNo')} keyboardType="number-pad" maxLength={11} />
        <Field label="Unvan / Ad Soyad *" {...field('title')} />
        <Field label="Vergi dairesi" {...field('taxOffice')} />
        <Field label="e-Posta" {...field('email')} keyboardType="email-address" autoCapitalize="none" />
        <Field label="Telefon" {...field('phone')} keyboardType="phone-pad" />
      </Card>
      <Card title="Adres bilgileri">
        <Field label="İl *" {...field('city')} />
        <Field label="İlçe *" {...field('district')} />
        <Field label="Adres" {...field('address')} multiline />
      </Card>
      {related.length > 0 && (
        <Card title="Son belgeler">
          {related.map((d) => (
            <ListRow
              key={d.id}
              icon={docTypes[d.type].icon}
              tint={docTypes[d.type].tint}
              title={d.gibNo ?? d.draftNo}
              subtitle={`${formatDate(d.documentDate)} · ${formatMoney(calculateTotals(d.type, d.lines).payable, d.currency)}`}
              onPress={() => router.push(`/document/${d.id}`)}
            />
          ))}
        </Card>
      )}
      {existing && (
        <Button
          title="Müşteriyi sil" variant="outline" icon="trash-outline"
          onPress={() => confirm({
            title: 'Müşteriyi sil', message: `${existing.title} listenizden silinecek.`, action: 'Sil', destructive: true,
            onConfirm: () => {
              removeCustomer(existing.id);
              toast('Müşteri silindi.');
              router.back();
            },
          })}
        />
      )}
    </Screen>
  );
}
