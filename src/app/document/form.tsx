import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, EmptyState, Field, InfoRow, Note, Screen, Select } from '../../components/ui';
import { docTypes } from '../../documentTypes';
import { useStore } from '../../store/AppStore';
import { useFeedback } from '../../store/Feedback';
import { createStyles } from '../../store/Theme';
import { font, spacing } from '../../theme';
import type { Currency, DocType, EDocument } from '../../types';
import { calculateTotals } from '../../utils/documents';
import { createEttn, createId, formatDate, formatMoney, parseDate, parseNumber } from '../../utils/format';

/** Sayılar yazılırken "12," gibi ara değerler kaybolmasın diye formda metin olarak tutulur. */
interface LineForm {
  id: string;
  name: string;
  unit: string;
  quantity: string;
  price: string;
  vatRate: string;
}

function createDraft(type: DocType): EDocument {
  const now = new Date().toISOString();
  return {
    id: createId(), type, box: 'draft', draftNo: `TSL${String(Date.now()).slice(-9)}`, ettn: createEttn(),
    scenario: docTypes[type].scenarios[0], invoiceType: docTypes[type].kinds[0],
    createdAt: now, documentDate: now, partyTitle: '', partyTaxNo: '', currency: 'TRY', lines: [],
    status: 'Taslak', isRead: true, flagged: false, cancelled: false,
  };
}

const toOptions = (items: string[]) => items.map((x) => ({ value: x, label: x }));

export default function DocumentFormScreen() {
  const styles = useStyles();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; type?: DocType }>();
  const { documents, customers, products, saveDocument, sendDocument } = useStore();
  const { toast, confirm } = useFeedback();

  const [doc, setDoc] = useState<EDocument>(() =>
    documents.find((d) => d.id === params.id && d.box === 'draft') ??
    createDraft(params.type && docTypes[params.type] ? params.type : 'EInvoice'));
  const [date, setDate] = useState(formatDate(doc.documentDate));
  const [lines, setLines] = useState<LineForm[]>(() =>
    doc.lines.map((l) => ({ ...l, quantity: String(l.quantity), price: String(l.price), vatRate: String(l.vatRate) })));
  const [submitted, setSubmitted] = useState(false);

  const info = docTypes[doc.type];
  const isDespatch = doc.type === 'EDespatch';
  const patch = (change: Partial<EDocument>) => setDoc((d) => ({ ...d, ...change }));
  const patchLine = (id: string, change: Partial<LineForm>) => setLines((list) => list.map((l) => (l.id === id ? { ...l, ...change } : l)));

  const parsedDate = parseDate(date);
  const parsedLines = lines.map((l) => ({ ...l, quantity: parseNumber(l.quantity), price: parseNumber(l.price), vatRate: parseNumber(l.vatRate) }));
  const totals = calculateTotals(doc.type, parsedLines);

  const errors = {
    party: !doc.partyTaxNo ? `${info.party} seçiniz` : undefined,
    date: !parsedDate ? 'Tarihi GG.AA.YYYY biçiminde giriniz' : undefined,
    lines: lines.length === 0 ? 'En az bir ürün/hizmet ekleyiniz'
      : parsedLines.some((l) => l.quantity <= 0 || l.price <= 0) ? 'Miktar ve birim fiyat sıfırdan büyük olmalı' : undefined,
    plate: isDespatch && !doc.plate?.trim() ? 'Plaka giriniz' : undefined,
    driver: isDespatch && !doc.driver?.trim() ? 'Şoför bilgisi giriniz' : undefined,
  };
  const messages = Object.values(errors).filter(Boolean);
  const shown: Partial<typeof errors> = submitted ? errors : {};
  const result = (): EDocument => ({ ...doc, documentDate: parsedDate ?? doc.documentDate, lines: parsedLines });

  // Portaldaki gibi: eksik bilgi taslak kaydını engellemez, yalnızca uyarır.
  const saveDraft = () => {
    saveDocument(result());
    toast(messages.length ? `Taslak kaydedildi. Eksik: ${messages.join(', ')}` : 'Taslak kaydedildi.');
    router.back();
  };

  const send = () => {
    setSubmitted(true);
    if (messages.length) return toast(messages[0]!);
    confirm({
      title: `${info.title} gönderilsin mi?`,
      message: `${doc.partyTitle} için ${formatMoney(totals.payable, doc.currency)} tutarındaki belge gönderilecek ve 1 kontör düşülecek.`,
      action: 'Gönder',
      onConfirm: () => {
        sendDocument(result());
        toast('Belge kuyruğa alındı.');
        router.dismissTo(`/documents/${doc.type}?box=out`);
      },
    });
  };

  return (
    <Screen
      footer={
        <>
          <Button title="Taslak kaydet" variant="outline" style={styles.flex} onPress={saveDraft} />
          <Button title="Gönder" icon="send" style={styles.flex} onPress={send} />
        </>
      }
    >
      <Stack.Screen options={{ title: params.id ? `${info.title} Düzenle` : `Yeni ${info.title}` }} />
      <Card title="Temel bilgiler">
        {info.scenarios.length > 1 && <Select label="Senaryo *" value={doc.scenario ?? ''} options={toOptions(info.scenarios)} onChange={(scenario) => patch({ scenario })} />}
        {info.kinds.length > 1 && <Select label="Tip *" value={doc.invoiceType ?? ''} options={toOptions(info.kinds)} onChange={(invoiceType) => patch({ invoiceType })} />}
        <Select
          label={`${info.party} bilgisi *`}
          value={doc.partyTaxNo}
          searchable
          error={shown.party}
          options={customers.map((c) => ({ value: c.taxNo, label: `${c.title} (${c.taxNo})` }))}
          onChange={(taxNo) => patch({ partyTaxNo: taxNo, partyTitle: customers.find((c) => c.taxNo === taxNo)?.title ?? '' })}
        />
      </Card>
      <Card title={isDespatch ? 'İrsaliye bilgileri' : 'Belge bilgileri'}>
        <Field label="Belge tarihi *" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" keyboardType="numbers-and-punctuation" error={shown.date} />
        {info.hasVat && <Select label="Para birimi *" value={doc.currency} options={toOptions(['TRY', 'USD', 'EUR'])} onChange={(c) => patch({ currency: c as Currency })} />}
        {isDespatch && <Field label="Plaka *" value={doc.plate ?? ''} onChangeText={(plate) => patch({ plate })} autoCapitalize="characters" error={shown.plate} />}
        {isDespatch && <Field label="Şoför *" value={doc.driver ?? ''} onChangeText={(driver) => patch({ driver })} error={shown.driver} />}
      </Card>
      <Card title="Ürün/Hizmet bilgileri">
        {lines.map((line) => (
          <View key={line.id} style={styles.line}>
            <View style={styles.row}>
              <Text style={styles.lineName}>{line.name}</Text>
              <Button title="Sil" variant="ghost" onPress={() => setLines((list) => list.filter((l) => l.id !== line.id))} />
            </View>
            <View style={styles.row}>
              <View style={styles.flex}><Field label={`Miktar (${line.unit})`} value={line.quantity} onChangeText={(quantity) => patchLine(line.id, { quantity })} keyboardType="decimal-pad" /></View>
              <View style={styles.flex}><Field label="Birim fiyat" value={line.price} onChangeText={(price) => patchLine(line.id, { price })} keyboardType="decimal-pad" /></View>
            </View>
            {info.hasVat && <Select label="KDV oranı" value={line.vatRate} options={['0', '1', '10', '20'].map((v) => ({ value: v, label: `%${v}` }))} onChange={(vatRate) => patchLine(line.id, { vatRate })} />}
          </View>
        ))}
        {lines.length === 0 && <EmptyState text="Henüz ürün/hizmet eklenmedi." />}
        <Select
          label="Ürün/Hizmet ekle"
          value=""
          searchable
          placeholder="Listeden seçiniz"
          error={shown.lines}
          options={products.map((p) => ({ value: p.id, label: `${p.name} - ${formatMoney(p.price)}` }))}
          onChange={(id) => {
            const p = products.find((x) => x.id === id);
            if (p) setLines((list) => [...list, { id: createId(), name: p.name, unit: p.unit, quantity: '1', price: String(p.price), vatRate: String(p.vatRate) }]);
          }}
        />
      </Card>
      <Card title="Not">
        <Field label="Belge notu" value={doc.note ?? ''} onChangeText={(note) => patch({ note })} multiline maxLength={250} />
      </Card>
      <Card title="Toplamlar">
        <InfoRow label={doc.type === 'ESelfEmploye' ? 'Brüt ücret' : 'Mal/Hizmet toplamı'} value={formatMoney(totals.net, doc.currency)} />
        {info.withholding > 0 && <InfoRow label={`Stopaj (%${info.withholding})`} value={formatMoney(-totals.withholding, doc.currency)} />}
        {info.hasVat && <InfoRow label="Hesaplanan KDV" value={formatMoney(totals.vat, doc.currency)} />}
        <InfoRow label="Ödenecek tutar" value={formatMoney(totals.payable, doc.currency)} strong />
        {info.withholding > 0 && <Note text="Stopaj oranı örnektir; gerçek belgelerde kullanılmamalıdır." />}
      </Card>
    </Screen>
  );
}

const useStyles = createStyles((colors) => StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  line: { gap: spacing.sm, borderBottomWidth: 1, borderColor: colors.border, paddingBottom: spacing.lg },
  lineName: { flex: 1, fontSize: font.body, fontWeight: '600', color: colors.text },
}));
