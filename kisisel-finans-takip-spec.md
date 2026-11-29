# Kişisel Finans Takip Uygulaması — Panel (Dashboard) Spesifikasyonu

> Bu dosya Claude Code için hazırlanmış bir görev tanımıdır. Önce bu dosyayı baştan sona oku, sonra "Çalışma Sırası" bölümündeki adımları takip et.

## 1. Amaç

Kullanıcının **gelir ve giderlerini girebildiği**, girilen verileri **pasta (pie/donut) grafikte görebildiği** basit bir kişisel finans takip uygulamasının **tek bir paneli (dashboard)** yapılacak.

Bu aşamada sadece bu panel istenmektedir. Başka bir sisteme bağlanmaya gerek yoktur. Uygulama **tamamen lokalde** çalışacak; nasıl yazıldığını ve çalıştığını yerelde inceleyeceğiz.

## 2. Kapsam

### Kapsam içi
- Gelir / gider ekleme formu
- Eklenen kayıtların listesi (silme ve düzenleme dahil)
- Kategori bazlı **pasta grafik** (donut tarzı tercih edilir)
- Özet kartları: Toplam Gelir, Toplam Gider, Net Bakiye
- Gelir / Gider arasında geçiş (pasta grafik hangisini gösterecek)
- Ay bazlı filtre (seçili ayın verileri)
- Verilerin tarayıcıda kalıcı saklanması (`localStorage`)
- Kaliteli, modern, duyarlı (responsive) arayüz

### Kapsam dışı (şimdilik yapma)
- Kullanıcı girişi / kayıt (auth)
- Backend, veritabanı sunucusu, harici API
- Çoklu para birimi, banka entegrasyonu, bütçe hedefleri, raporlar
- Mobil uygulama

## 3. Teknoloji Önerisi

Aşağıdakiler varsayılan öneridir; daha iyi bir gerekçen varsa değiştirip README'de belirt.

- **Vite + React + TypeScript**
- **Tailwind CSS** (stil), mümkünse **shadcn/ui** bileşenleri
- **Recharts** (pasta grafik)
- **lucide-react** (ikonlar)
- Durum yönetimi: React state + küçük bir custom hook (`useTransactions`), `localStorage` senkronizasyonu
- Tarih işlemleri: `date-fns` (veya yerel `Intl`)
- Dil: **Türkçe arayüz**, para birimi **₺ (TRY)**, `Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })`

## 4. Veri Modeli

```ts
type TransactionType = 'income' | 'expense';

interface Transaction {
  id: string;            // crypto.randomUUID()
  type: TransactionType;
  title: string;         // örn. "Market alışverişi"
  amount: number;        // her zaman pozitif; işareti type belirler
  category: string;      // kategori id'si
  date: string;          // ISO tarih (YYYY-MM-DD)
  note?: string;
  createdAt: string;     // ISO datetime
}
```

### Varsayılan kategoriler

| Tür | Kategoriler |
|---|---|
| Gider | Market, Kira, Faturalar, Ulaşım, Yeme-İçme, Sağlık, Eğlence, Alışveriş, Eğitim, Diğer |
| Gelir | Maaş, Ek Gelir, Yatırım, Hediye, Diğer |

Her kategorinin sabit bir **rengi** ve **ikonu** olsun; pasta grafik, liste ve form aynı renkleri kullansın.

### Saklama
- `localStorage` anahtarı: `finance-tracker:transactions:v1`
- Okuma/yazma hatalarını `try/catch` ile yakala (bozuk JSON, dolu depolama).
- İlk açılışta boş durum (empty state) göster; **örnek veri (seed)** yüklemek için küçük bir "Örnek veri yükle" butonu ekle.

## 5. Ekran Düzeni (Tek Sayfa Panel)

```
┌──────────────────────────────────────────────────────────────┐
│ Header: Logo/Başlık            [Ay seçici ‹ Kasım 2026 ›]    │
├──────────────────────────────────────────────────────────────┤
│ [Toplam Gelir] [Toplam Gider] [Net Bakiye]                   │
├───────────────────────────────┬──────────────────────────────┤
│ Pasta Grafik                  │ Yeni İşlem Formu             │
│ [Gider | Gelir] toggle        │ - Tür (Gelir/Gider segment)  │
│ Donut + ortada toplam         │ - Başlık                     │
│ Yanında kategori legend'ı     │ - Tutar                      │
│ (renk, ad, tutar, yüzde)      │ - Kategori                   │
│                               │ - Tarih                      │
│                               │ - Not (opsiyonel)            │
│                               │ [Ekle]                       │
├───────────────────────────────┴──────────────────────────────┤
│ Son İşlemler listesi (tarihe göre azalan, silme/düzenleme)   │
└──────────────────────────────────────────────────────────────┘
```

Mobilde tek sütuna düş: özet kartları → form → grafik → liste.

### Davranışlar
- Form doğrulama: başlık zorunlu, tutar `> 0`, kategori ve tarih zorunlu. Hataları alanın altında göster.
- Başarılı eklemede form sıfırlansın, küçük bir toast/animasyon ile geri bildirim verilsin.
- Tür (Gelir/Gider) değişince kategori listesi ilgili türe göre değişsin.
- Silmeden önce onay iste (basit bir onay diyaloğu; `window.confirm` kullanma).
- Liste öğesine tıklayınca düzenleme aynı form üzerinde (veya modal'da) açılabilsin.
- Ay seçici değişince özet kartları, pasta grafik ve liste seçili aya göre güncellensin.
- Seçili ay için kayıt yoksa grafikte anlamlı bir boş durum göster ("Bu ay henüz gider eklemedin").

## 6. Pasta Grafik Detayları

- Kategori bazlı toplamlar hesaplanır; sadece `> 0` olanlar çizilir.
- **Donut** biçimi: ortada seçili türün toplamı (örn. "₺12.450 / Toplam Gider").
- Dilim üzerine gelince tooltip: kategori adı, tutar, yüzde.
- Sağda/altta özel legend: renk noktası, kategori adı, tutar, yüzde; tutara göre azalan sıralı.
- Giriş animasyonu yumuşak olsun (aşırıya kaçma).
- Erişilebilirlik: renk tek başına anlam taşımasın; legend'da ad ve yüzde de yazsın. Renk paleti hem açık hem koyu temada okunur olsun.

## 7. Tasarım Yönergeleri

Renk, tipografi ve genel görsel dil konusunda karar **sende**; ancak şu çıtayı tut:

- Jenerik "şablon" görünümünden kaçın; kendine ait, tutarlı bir kimlik oluştur.
- **Açık ve koyu tema** desteği (sistem tercihine göre varsayılan + manuel geçiş).
- Tasarım token'larını (renk, radius, gölge, boşluk) CSS değişkenleri / Tailwind config üzerinden tanımla.
- Gelir için yeşil tonları, gider için kırmızı/turuncu tonları anlamsal renk olarak kullan; kategori renkleri bunlardan ayrı, uyumlu bir palet olsun.
- Rakamlar için tabular (sabit genişlikli) sayı fontu özelliği kullan (`font-variant-numeric: tabular-nums`).
- Boşluk, hiyerarşi ve okunabilirlik öncelikli; kartlar, ince kenarlıklar ve yumuşak gölgeler tercih edilir.
- Mikro etkileşimler: hover, focus ring, buton basma durumu, liste öğesi giriş/çıkış animasyonu.
- Klavye ile tam kullanılabilirlik ve görünür focus durumu.
- Tasarım kararlarını (palet, font, gerekçe) README'ye kısa bir bölümde yaz.

## 8. MCP ile Arayüz Kalitesi

Kullanıcı, arayüzü yüksek kalitede yapman için bir **MCP** sağlayacak. Bu MCP'yi aşağıdaki bilgilerle kuracaksın.

> **MCP bilgileri (kullanıcı dolduracak):**
>
> - MCP adı: `_______________`
> - Kurulum komutu / URL: `_______________`
> - Gerekli anahtar / token (varsa): `_______________`
> - Notlar: `_______________`

Yapılacaklar:
1. Yukarıdaki bilgiler dolduysa MCP'yi kur ve Claude Code'a ekle (`claude mcp add ...`). Bilgiler boşsa **dur ve kullanıcıdan iste**; tahmin yürütme.
2. MCP'nin sunduğu araçları listele ve arayüz üretiminde (bileşenler, tema, grafik stili) kullan.
3. MCP kullanılamazsa ya da hata verirse bunu belirt, ardından Bölüm 7'deki yönergelerle devam et.

## 9. Önerilen Dosya Yapısı

```
finance-tracker/
├─ src/
│  ├─ components/
│  │  ├─ SummaryCards.tsx
│  │  ├─ CategoryPieChart.tsx
│  │  ├─ TransactionForm.tsx
│  │  ├─ TransactionList.tsx
│  │  ├─ MonthPicker.tsx
│  │  └─ ThemeToggle.tsx
│  ├─ hooks/useTransactions.ts
│  ├─ lib/{categories.ts, format.ts, storage.ts}
│  ├─ types.ts
│  ├─ App.tsx
│  └─ main.tsx
├─ index.html
├─ package.json
└─ README.md
```

## 10. Kabul Kriterleri

- [ ] `npm install && npm run dev` ile sorunsuz açılıyor.
- [ ] Gelir ve gider eklenebiliyor, listede görünüyor, silinebiliyor ve düzenlenebiliyor.
- [ ] Sayfa yenilense de veriler duruyor (`localStorage`).
- [ ] Pasta grafik, seçili ay ve seçili türe (Gelir/Gider) göre doğru toplamları gösteriyor.
- [ ] Özet kartlarındaki Toplam Gelir, Toplam Gider ve Net Bakiye doğru hesaplanıyor.
- [ ] Form doğrulaması çalışıyor (boş başlık, `0` veya negatif tutar kabul edilmiyor).
- [ ] Açık/koyu tema çalışıyor; grafik renkleri her ikisinde de okunur.
- [ ] Mobil, tablet ve masaüstünde düzen bozulmuyor.
- [ ] Konsolda hata veya uyarı yok; `npm run build` ve tip kontrolü (`tsc --noEmit`) temiz geçiyor.
- [ ] README: kurulum, çalıştırma, mimari özeti ve tasarım kararları var.

## 11. Çalışma Sırası

1. Bu dosyayı oku. Bölüm 8'deki MCP bilgileri boşsa kullanıcıdan iste.
2. Projeyi iskeletle (Vite + React + TS + Tailwind), bağımlılıkları kur.
3. Tipleri, kategorileri, format yardımcılarını ve `useTransactions` hook'unu yaz.
4. Bileşenleri sırayla yap: özet kartları → form → liste → pasta grafik → ay seçici → tema.
5. MCP ile arayüzü cilala (boşluklar, tipografi, animasyonlar, boş durumlar).
6. Tarayıcıda dene: ekle, düzenle, sil, ay değiştir, tema değiştir, sayfayı yenile.
7. Build, tip kontrolü ve kabul kriterlerini doğrula; README'yi yaz.
8. Sonunda ne yaptığını kısaca özetle ve varsa açık kalan noktaları listele.

## 12. Açık Noktalar

- Orijinal talepte "içerisinde DAViData'nın olduğu bir panel" ifadesi geçiyor. Bu, "verilerin görüntülendiği panel" olarak yorumlandı. Eğer **DAViData** belirli bir kütüphane, servis veya veri kaynağıysa, kullanıcıdan netleştirmesini iste ve entegrasyonu ona göre planla.
