# e-Portal Mobil (demo)

e-Portal web uygulamasının ekranlarını React Native'e taşıyan öğrenme projesi. **Bütün veriler sahtedir**, hiçbir sunucuya bağlanmaz. Uygulama yeniden başlatılınca veriler sıfırlanır.

## Çalıştırma

```
npm start
```

- Telefonda: Expo Go ile QR kodu okutun (bilgisayar ve telefon aynı ağda olmalı).
- Tarayıcıda: `npm run web`

Giriş ekranına herhangi bir parola yazabilirsiniz.

Expo, Node 22.13+ ister. Sistemde eski Node olsa da `node-win-x64` paketi sayesinde `npm` komutları projedeki Node 22 ile çalışır. Sisteme güncel Node kurunca bu paketi kaldırabilirsiniz.

## Ekran görüntüleri

Görüntüler uygulamanın web sürümünden, telefon boyutunda (390×844) alındı.

### Giriş ve ana sekmeler

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/giris.png" width="200" alt="Giriş ekranı"><br>Giriş</td>
    <td align="center"><img src="docs/screenshots/ana-sayfa.png" width="200" alt="Genel Bakış ekranı"><br>Genel Bakış</td>
    <td align="center"><img src="docs/screenshots/ana-sayfa-gece.png" width="200" alt="Genel Bakış (gece teması) ekranı"><br>Genel Bakış (gece teması)</td>
    <td align="center"><img src="docs/screenshots/e-belgeler.png" width="200" alt="e-Belgeler ekranı"><br>e-Belgeler</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/olustur.png" width="200" alt="Yeni Belge ekranı"><br>Yeni Belge</td>
    <td align="center"><img src="docs/screenshots/musteriler.png" width="200" alt="Müşteriler ekranı"><br>Müşteriler</td>
    <td align="center"><img src="docs/screenshots/menu.png" width="200" alt="Menü ekranı"><br>Menü</td>
  </tr>
</table>

### Belge ve müşteri

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/belge-listesi.png" width="200" alt="Belge listesi ekranı"><br>Belge listesi</td>
    <td align="center"><img src="docs/screenshots/belge-detayi.png" width="200" alt="Belge detayı ekranı"><br>Belge detayı</td>
    <td align="center"><img src="docs/screenshots/belge-formu.png" width="200" alt="Belge formu ekranı"><br>Belge formu</td>
    <td align="center"><img src="docs/screenshots/musteri-detayi.png" width="200" alt="Müşteri bilgileri ekranı"><br>Müşteri bilgileri</td>
  </tr>
</table>

### İşlemler

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/urunler.png" width="200" alt="Ürün-Hizmet İşlemleri ekranı"><br>Ürün-Hizmet İşlemleri</td>
    <td align="center"><img src="docs/screenshots/raporlar.png" width="200" alt="Raporlar ekranı"><br>Raporlar</td>
    <td align="center"><img src="docs/screenshots/gib-raporlari.png" width="200" alt="GİB Raporları ekranı"><br>GİB Raporları</td>
    <td align="center"><img src="docs/screenshots/gib-kullanicilari.png" width="200" alt="GİB Kayıtlı Kullanıcılar ekranı"><br>GİB Kayıtlı Kullanıcılar</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/zarf-sorgulama.png" width="200" alt="Zarf Durum Sorgulama ekranı"><br>Zarf Durum Sorgulama</td>
    <td align="center"><img src="docs/screenshots/sevkiyat.png" width="200" alt="Sevkiyat Bilgileri ekranı"><br>Sevkiyat Bilgileri</td>
    <td align="center"><img src="docs/screenshots/transferler.png" width="200" alt="Transfer e-Belgeler ekranı"><br>Transfer e-Belgeler</td>
    <td align="center"><img src="docs/screenshots/figopara.png" width="200" alt="Figopara Entegrasyonu ekranı"><br>Figopara Entegrasyonu</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/duyurular.png" width="200" alt="GİB Duyuruları ekranı"><br>GİB Duyuruları</td>
  </tr>
</table>

### Ayarlar

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/firma-profili.png" width="200" alt="Firma Profili ekranı"><br>Firma Profili</td>
    <td align="center"><img src="docs/screenshots/belge-on-eki.png" width="200" alt="Belge Ön Eki ekranı"><br>Belge Ön Eki</td>
    <td align="center"><img src="docs/screenshots/kullanicilar.png" width="200" alt="Kullanıcı İşlemleri ekranı"><br>Kullanıcı İşlemleri</td>
    <td align="center"><img src="docs/screenshots/belge-dizayn.png" width="200" alt="e-Belge Dizayn ekranı"><br>e-Belge Dizayn</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/bildirim-ayarlari.png" width="200" alt="e-Posta ve SMS Ayarları ekranı"><br>e-Posta ve SMS Ayarları</td>
    <td align="center"><img src="docs/screenshots/hesabim.png" width="200" alt="Hesabım ve Güvenlik ekranı"><br>Hesabım ve Güvenlik</td>
  </tr>
</table>

## Klasörler

| Yol | İçerik |
|---|---|
| `src/app` | Ekranlar. Dosya adı = adres (Expo Router) |
| `src/components` | Ortak bileşenler (`ui.tsx`), belge kartı, işlem menüsü |
| `src/documentTypes.ts` | Belge tiplerinin özellikleri ve durum metinleri |
| `src/mock/data.ts` | Mock veriler |
| `src/store` | Uygulama durumu (React Context) ve bildirimler |
| `src/theme.ts` | Gündüz ve gece renkleri, boşluk ve yazı boyutları |
| `src/store/Theme.tsx` | Tema seçimi (`useTheme`) ve temaya bağlı stiller (`createStyles`) |

## Okuma sırası

1. `src/app/notices.tsx`: en basit ekran (component, props, `map`)
2. `src/app/(tabs)/customers.tsx`: `useState` ile arama
3. `src/app/documents/[type].tsx`: `FlatList`, filtre, adres parametresi
4. `src/store/AppStore.tsx`: Context ile ortak durum
5. `src/app/document/form.tsx`: form, doğrulama, hesaplama
