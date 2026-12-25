import { Card, InfoRow, Screen } from '../components/ui';
import { company } from '../mock/data';

export default function CompanyScreen() {
  return (
    <Screen>
      <Card title={company.title}>
        <InfoRow label="VKN" value={company.taxNo} />
        <InfoRow label="Vergi dairesi" value={company.taxOffice} />
        <InfoRow label="Mersis no" value={company.mersis} />
        <InfoRow label="Ticaret sicil no" value={company.tradeRegistry} />
        <InfoRow label="Nace kodu" value={company.nace} />
      </Card>
      <Card title="Adres bilgileri">
        <InfoRow label="Adres" value={company.address} />
        <InfoRow label="Telefon" value={company.phone} />
        <InfoRow label="e-Posta" value={company.email} />
      </Card>
      <Card title="Banka hesap bilgisi">
        {company.banks.map((b) => <InfoRow key={b.iban} label={b.name} value={b.iban} />)}
      </Card>
    </Screen>
  );
}
