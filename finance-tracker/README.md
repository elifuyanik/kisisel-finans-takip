# Kese — Gelir ve Gider Paneli

Tamamen tarayıcıda çalışan, tek sayfalık kişisel finans takip paneli. Backend, hesap ya da harici API yoktur; veriler yalnızca bu tarayıcının `localStorage` alanında durur.

## Kurulum ve çalıştırma

Node `22.12.0` veya üstü gerekir.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Komut | Ne yapar |
|---|---|
| `npm run build` | Tip kontrolü ve üretim derlemesi (`build/`) |
| `npm run preview` | Derlenen sürümü yerelde sunar |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Hesaplama, doğrulama ve saklama testleri (Node'un yerleşik test aracı) |
| `npm run lint` | oxlint |
| `npm run kontrol` | Tüm kurallar, testler ve derleme |

## Hook'lar ve kurallar

Klonladıktan sonra `npm run hooks:kur` çalıştır. Her `git push` öncesinde ve Claude Code değişikliklerinden sonra proje otomatik denetlenir. Ayrıntılar: [hook açıklaması](dist/Hooks/README.md), [GitHub kuralları](dist/Hooks/GITHUB_KURALLARI.md), [uyumluluk kuralları](dist/Hooks/UYUMLULUK_KURALLARI.md).

## Tanıtım sitesi

`npm run dev` çalışırken **http://localhost:5173/tanitim/** adresindedir; `npm run build` iki sayfayı birlikte üretir. Kaynak `src/site/` altındadır ve panelin bileşenlerini, token'larını kullanır. Canlı demo bellekteki örnek veriyle çalışır, kayıtlı işlemlere dokunmaz. Sitenin "Paneli aç" bağlantısı `src/site/config.ts` içindedir. Ekran görüntüleri `public/tanitim/` klasöründedir; arayüz değişirse yeniden alınmalıdır.

## Özellikler

- Gelir ve gider ekleme, düzenleme (satıra tıkla), onay diyaloğuyla silme
- Toplam Gelir, Toplam Gider ve Net Bakiye kartları: önceki aya göre değişim ve son 6 ayın mini trendi
- Seçili ay ve türe göre donut grafik: ortada toplam; dilim üzerine gelince (ya da ok tuşlarıyla) kategori, tutar ve yüzde; tutara göre sıralı açıklama listesi
- İşlem tablosu: arama (`/` kısayolu), Gelir / Gider süzgeci, sütuna göre sıralama, sayfalama
- Daraltılabilir kenar çubuğu (dar ekranda açılır menü) ve harcama oranı ölçeri
- Ay filtresi, açık / koyu / sistem teması, örnek veri yükleme
- Tutar alanı Türkçe yazımı anlar: `1.250,50`, `1250,5`, `1250.50`

## Mimari

```
src/
├─ components/
│  ├─ shell/          Sidebar, Header
│  ├─ ui/             Donut grafik, Sparkline, Dialog, Toast, SegmentedControl…
│  └─ …               SummaryCards, CategoryPieChart, TransactionForm, TransactionList
├─ hooks/             useTransactions, useTheme, useToday, useActiveSection, useSidebarCollapsed
├─ site/              Tanıtım sitesi (ikinci sayfa)
├─ lib/               categories, format, stats, validation, storage, seed (React'ten bağımsız)
├─ types.ts
├─ App.tsx            Sayfa durumu: seçili ay, grafik türü, arama, açık diyaloglar
└─ index.css          Tasarım token'ları ve animasyonlar
tests/lib.test.ts
dist/Hooks/           Git ve Claude Code hook'ları, kural dosyaları (derleme çıktısı `build/` altındadır)
```

- **Durum:** İşlem listesi `useTransactions` içinde tutulur; özetler, trend ve grafik verisi listeden hesaplanır, ayrıca saklanmaz.
- **Para:** Toplamlar kuruş (tam sayı) üzerinden alınır; kayan nokta hatası birikmez.
- **Tarih:** `YYYY-MM-DD` metni olarak, yerel saat dilimine göre işlenir.
- **Saklama:** Anahtar `finance-tracker:transactions:v1`. Bozuk veya geçersiz veri okunursa ham hali `…:v1:backup` anahtarına yedeklenir ve uyarı gösterilir. Yazma hatası da kullanıcıya bildirilir. Açık sekmeler `storage` olayıyla eşitlenir.
- **Tercihler:** Tema `finance-tracker:theme` ("Sistem" seçiliyken anahtar silinir), kenar çubuğu `finance-tracker:sidebar-collapsed`.

## 21st.dev bileşenleri

Arayüz, 21st MCP üzerinden alınan iki topluluk bileşeninden uyarlandı:

| Bileşen | Yazar | Nerede kullanıldı |
|---|---|---|
| [Dashboard Shell](https://21st.dev/@isaiahbjork/components/app-dashboard-shell) | isaiahbjork | `shell/Sidebar`, `shell/Header`, `SummaryCards`, `ui/Sparkline`, `ui/SegmentedControl`, `TransactionList` |
| [Donut Chart](https://21st.dev/@my/components/chart-donut) | my | `ui/chart-donut`, `CategoryPieChart` |

Kod olduğu gibi kopyalanmadı: metinler Türkçeleştirildi, veri modeline ve bu projenin token'larına bağlandı. Bileşenlerin yardımcı dosyaları (`app-block-kit`, `chart-donut-utils`) yanıtta gelmediği için karşılıkları projede yazıldı. MCP anahtarı proje dosyalarında yer almaz.

## Teknoloji seçimleri

Vite, React, TypeScript, Tailwind CSS 4, Motion, lucide-react. Spec'ten sapmalar:

- **Recharts yerine 21st Donut Chart (SVG + Motion).** Klasik tooltip yerine dilim bilgisi donut'un ortasında gösterilir.
- **shadcn/ui kullanılmadı.** Yerel `<dialog>` ve radio öğeleri odak tuzağı, Esc ve ok tuşu desteğini ek bağımlılık olmadan sağlıyor.
- **date-fns kullanılmadı.** Yerel `Intl` ve `Date` yeterli.
- **Tek `tsconfig.json`.** Böylece `tsc --noEmit` tüm kodu gerçekten denetliyor.
- **Spec'e ek olarak:** kenar çubuğu, arama, süzme, sıralama, sayfalama ve aylık trend.

## Tasarım kararları

- **Kimlik:** "Kese" — nötr açık gri zemin, ince kenarlıklı beyaz kartlar, tek vurgu rengi çivit.
- **Anlamsal renkler:** Gelir yeşil, gider kiremit kırmızısı. Kategori paleti bu iki tondan ayrıdır ve koyu temada açılır. Renk tek başına anlam taşımaz: her yerde ikon ve ad, tutarlarda `+` / `−`, değişimlerde ok vardır.
- **Tipografi:** Inter (`₺` glifini içerir); rakamlar `tabular-nums`. Font paketle gelir, internete istek atılmaz.
- **Token'lar:** Renk, radius ve gölgeler `src/index.css` içinde CSS değişkeni olarak tanımlı, Tailwind `@theme` ile eşlenmiştir.
- **Erişilebilirlik:** Tüm işlemler klavyeyle yapılır, odak halkası görünürdür, hata mesajları alanlara bağlıdır, grafiğin tablo karşılığı vardır, `prefers-reduced-motion` dikkate alınır.

## Açık noktalar

- "DAViData" ifadesi "verilerin görüntülendiği panel" olarak yorumlandı.
