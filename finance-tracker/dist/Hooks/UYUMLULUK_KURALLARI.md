# Uyumluluk Kuralları ve Sorun Giderme

Hata çıktısındaki numarayı (`[U-06]` gibi) burada bul.
Komutlar `finance-tracker` klasöründe çalıştırılır.

## Ortam ve bağımlılıklar

| No | Düzey | Kural | Çözüm |
|---|---|---|---|
| U-00 | engel | Denetimin kendisi çalışabilmeli | Mesajdaki dosya silinmiş ya da bozulmuş olabilir (ör. geçersiz JSON). Düzelt. |
| U-01 | engel | Kurulu Node, `package.json` → `engines.node` aralığında (en az 22.12) | Node'u güncelle: `brew upgrade node` ya da `nvm install 22`. |
| U-02 | uyarı | Paketler kurulu Node sürümünü destekliyor | Paketin uyumlu sürümünü seç ya da Node'un LTS sürümüne geç. |
| U-03 | engel | `engines` alt sınırı, test komutunun istediği sürümden (22.6) eski olamaz | `engines.node` değerini yükselt, sonra `npm install --package-lock-only`. |
| U-04 | engel | Yalnızca npm; `package-lock.json` `package.json` ile aynı | `npm install`, iki dosyayı birlikte commit et. `yarn.lock` / `pnpm-lock.yaml` sil. |
| U-05 | engel | Kurulu paketler eksiksiz ve kilit dosyasıyla aynı | `npm install`. Düzelmezse `rm -rf node_modules && npm ci`. |

### Paket eklerken veya güncellerken

1. Tek tek güncelle; her adımdan sonra `npm run kontrol`.
2. Ana sürüm (major) güncellemesinde paketin geçiş notlarını oku.
3. `peerDependencies` hatasını `--force` ya da `--legacy-peer-deps` ile bastırma; uyumlu sürümü seç.
4. `npm audit` çalıştır.

## Dosyalar ve işletim sistemleri

| No | Düzey | Kural | Çözüm |
|---|---|---|---|
| U-06 | engel | İçe aktarma ve varlık yolları, dosya adıyla **büyük/küçük harf dahil** aynı | Yolu düzelt. Dosya adını değiştireceksen: `git mv Eski.ts gecici.ts && git mv gecici.ts eski.ts`. |
| U-07 | engel / uyarı | Dosya adları taşınabilir: yalnız harf farkı olan ikiz yok, `< > : " \| ? *` yok (engel); boşluk ve Türkçe karakter (uyarı) | Küçük harf, rakam ve tire kullan. |
| U-08 | `.sh` ve hook: engel, diğer: uyarı | Satır sonu LF | `git add --renormalize .` ya da editörde satır sonunu LF yap. |

macOS harf büyüklüğünü ayırt etmez; Linux sunucuları ve GitHub Actions ayırt eder. U-06 "bende açılıyor, yayında açılmıyor" hatasını önler.

## Projeye özgü kurallar

| No | Düzey | Kural | Çözüm |
|---|---|---|---|
| U-09 | engel | Depolama anahtarı `finance-tracker:transactions:v1` kalır | Veri biçimi değişecekse eski anahtarı okuyup yeni biçime çeviren bir geçiş yaz, testini ekle, bu kuralı güncelle. |
| U-10 | engel | Her renk token'ı hem açık hem koyu temada; her kategorinin `--cat-<id>` rengi var | `src/index.css` içindeki iki bloğa da ekle. |
| U-11 | engel | Uygulama dış ağa istek atmaz, dış script / stil / font yüklemez | Kaynağı npm paketi olarak kur ya da `public/` altına koy. Normal `<a href>` bağlantıları serbesttir. |
| U-12 | engel | `alert`, `confirm`, `prompt` kullanılmaz | `components/ui/ConfirmDialog` ya da `Toast` kullan. |
| U-13 | engel | `localStorage` erişimi `try/catch` içinde | Gizli sekmede ve dolu depolamada hata fırlatır; sar ve varsayılan değere düş. |
| U-14 | uyarı | `crypto.randomUUID` güvenli bağlam ister | Aşağıya bak. |
| U-15 | engel | `vite.config.ts` → `outDir` `dist/` değil | `outDir: 'build'` kalsın; aksi halde derleme `dist/Hooks` klasörünü siler. |

U-11, U-12 ve U-13 metin taramasıdır: dolaylı çağrıları görmez; U-13 dosyada `try` olup olmadığına bakar. Kod incelemesinde ayrıca dikkat et.

### U-14 — Telefonda ağ üzerinden açınca ekleme çalışmıyorsa

`crypto.randomUUID` yalnızca `https://` ve `localhost` adreslerinde vardır. Paneli `http://192.168.…` gibi bir adresten açarsan işlem ekleme ve örnek veri yükleme hata verir. Seçenekler:

- Yayına HTTPS ile al (GitHub Pages, Netlify, Vercel HTTPS sunar).
- Yerel ağda deneyeceksen HTTPS'li sunucu kullan.
- Ya da `randomUUID` yokken `crypto.getRandomValues` ile kimlik üreten bir yedek ekle.

## Derleme ve kod

| No | Düzey | Kontrol | Elle çalıştır | Sık nedenler |
|---|---|---|---|---|
| U-16 | engel | Derleme ve iki sayfanın çıktısı | `npm run build` | Sayfa `vite.config.ts` girişlerinden çıkarılmış; olmayan dosya içe aktarılmış. |
| U-17 | engel | Tip kontrolü | `npm run typecheck` | Göreli içe aktarmada `.ts` / `.tsx` uzantısı yazılmalı; tipler `import type` ile alınmalı (`verbatimModuleSyntax`); `enum` ve `namespace` kullanılamaz (`erasableSyntaxOnly`). |
| U-18 | engel | Lint | `npm run lint` | Hook'ların koşullu çağrılması. |
| U-19 | engel | Testler | `npm test` | Hesaplama davranışı değişti: hata mı, beklenen değişiklik mi karar ver; testi yalnızca ikincisinde güncelle. |

## Tarayıcı uyumluluğu (elle)

Otomatik denetlenmez. Arayüz değiştiyse yayın öncesinde:

- [ ] Chrome, Safari ve Firefox'ta panel ve `/tanitim/` açılıyor, konsol temiz.
- [ ] 320 px genişlikte yatay taşma yok.
- [ ] Açık ve koyu temada metin ve grafik okunuyor.
- [ ] Klavyeyle ekleme, düzenleme, silme yapılabiliyor.

## Hook'larla ilgili sorunlar

| Belirti | Çözüm |
|---|---|
| Push sırasında hiç kontrol çalışmıyor | `npm run hooks:kur`; `git config core.hooksPath` çıktısı `finance-tracker/dist/Hooks/git` olmalı. |
| `permission denied` | `chmod +x finance-tracker/dist/Hooks/git/pre-push` ve değişikliği commit et. |
| `Node.js bulunamadı` | Node kur ya da Git arayüzü yerine terminalden push et. |
| Claude Code hook'ları çalışmıyor | Claude Code'u `claude-code-pratik` klasöründe aç; `/hooks` menüsünden yüklendiklerini kontrol et ya da oturumu yeniden başlat. |
| Kural yanlış alarm veriyor | Kuralı `lib/` altında düzelt, testini ekle, `npm run hooks:test`. |
