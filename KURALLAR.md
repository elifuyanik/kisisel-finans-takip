# Proje Kuralları — Kaliteli Çalışma + Düşük Token Kullanımı

> Bu dosya Claude Code için bağlayıcıdır. Her oturumun başında oku, her kod yazma işleminden sonra "Kontrol Prosedürü" bölümünü uygula. Dosyayı `CLAUDE.md` içinden `@KURALLAR.md` ile referans vermek en kolay yoldur.

## A. Token Tasarrufu Kuralları

1. **Az oku:** Önce sadece ilgili dosyayı aç. Büyük dosyada `offset/limit` veya `grep` kullan; tüm projeyi gezme.
2. **Tekrar okuma:** Az önce yazdığın veya düzenlediğin dosyayı doğrulamak için yeniden okuma. Araç hata vermediyse değişiklik uygulanmıştır.
3. **Küçük değişiklik:** Dosyayı baştan yazmak yerine yalnızca değişen kısmı düzenle (`Edit`). Sadece yeni dosya için tam yazım yap.
4. **Toplu çalış:** Birbirinden bağımsız araç çağrılarını aynı anda yap. Aynı dosyada birden çok düzenlemeyi mümkünse tek adımda topla.
5. **Sessiz çalış:** Adım adım anlatma yapma, "şunu yapacağım" cümleleri kurma. Sonunda en fazla 3-5 satırlık özet ver.
6. **Kısa çıktı:** Komut çıktılarını kısıtla (`| head -n 30`, `--silent`, `--quiet`). Uzun log'ları olduğu gibi okuma, `grep` ile süz.
7. **Kod tekrarı yok:** Cevapta, yazdığın kodu tekrar yapıştırma. Dosyada olan şeyi sohbette gösterme.
8. **Gereksiz bağımlılık ekleme:** Yeni paket eklemeden önce standart kütüphane veya mevcut paketlerle çözülüp çözülemeyeceğine bak. Her ek paket hem projeyi hem sonraki okuma maliyetini büyütür.
9. **Soru sormadan önce düşün:** Makul bir varsayılan varsa onu seç ve özetin sonunda tek satırla belirt. Soruyu sadece gerçekten engelleyici belirsizlikte sor.
10. **Kapsam dışına çıkma:** İstenmeyen refactor, ek özellik, ekstra dokümantasyon veya "bonus" dosya üretme.
11. **Dosyaları küçük tut:** Bir dosya ~200 satırı geçiyorsa böl. Küçük dosyalar sonraki oturumlarda daha az token harcatır.
12. **Bağlamı koru:** Uzun işlerde aynı bilgiyi tekrar tekrar arama; önemli kararları `README.md` veya kısa bir `NOTLAR.md` içine bir kez yaz.

## B. Proje Kalite Kuralları

1. **Basit tut:** Mevcut spesifikasyondaki kapsamı aşma. Gereksiz soyutlama, katman ve "ileride lazım olur" kodu yazma.
2. **Tip güvenliği:** TypeScript `strict` açık; `any` yok. Ortak tipler `types.ts` içinde.
3. **Tek sorumluluk:** Bir bileşen/fonksiyon tek iş yapsın. İş mantığı (hesaplama, format) UI'dan ayrı, `lib/` altında olsun.
4. **Tekrar yok:** Aynı kod iki yerde varsa ortak fonksiyona çıkar. Renk, kategori ve metin sabitleri tek yerde tanımlı olsun.
5. **Performans:** Pahalı hesaplamalar (kategori toplamları vb.) `useMemo` ile; gereksiz render'dan kaçın. Büyük liste gerekmedikçe sanallaştırma ekleme.
6. **Hata yönetimi:** `localStorage` okuma/yazma ve kullanıcı girdisi `try/catch` ve doğrulama ile korunsun. Sessizce hata yutma.
7. **Erişilebilirlik:** Etiketli form alanları, klavye ile kullanım, görünür focus, renkten bağımsız bilgi (metin/yüzde).
8. **Temiz kod:** Kullanılmayan import, değişken, yorum satırına alınmış kod ve `console.log` bırakma.
9. **İsimlendirme:** Anlaşılır, tutarlı isimler. Dosya/bileşen adları PascalCase, fonksiyon/değişken adları camelCase.
10. **Çalışır halde bırak:** Her görev sonunda `npm run build` ve tip kontrolü (`tsc --noEmit`) hatasız geçmeli.

## C. Kontrol Prosedürü (Her Kod Yazımından Sonra Zorunlu)

Her kod yazma/düzenleme işleminden sonra, **bir sonraki adıma geçmeden önce** aşağıdaki listeyi kendine sor ve cevabı **tek satırda** raporla. Bu kontrol için ek dosya okuma yapma; yazdığın koda ve bu listeye bak.

**Kontrol soruları:**

| # | Soru |
|---|---|
| 1 | Sadece istenen kapsamı mı yaptım? (A10, B1) |
| 2 | Dosyaları gereksiz yere yeniden okudum veya baştan yazdım mı? (A2, A3) |
| 3 | Yeni bağımlılık ekledim mi, gerçekten gerekli miydi? (A8) |
| 4 | `any`, kullanılmayan kod veya `console.log` kaldı mı? (B2, B8) |
| 5 | Tekrar eden kod var mı, mantık UI'dan ayrı mı? (B3, B4) |
| 6 | Hata ve boş durumlar ele alındı mı? (B6) |
| 7 | Dosya ~200 satırı geçti mi? (A11) |
| 8 | Build ve tip kontrolü geçiyor mu? (B10) |

**Rapor formatı (en fazla 2 satır):**

```
Kural kontrolü: ✅ Tamam
```
veya
```
Kural kontrolü: ❌ #4 (kullanılmayan import), #7 (App.tsx 240 satır) → düzeltiyorum
```

- ❌ varsa önce düzelt, sonra tekrar tek satırla "✅ Tamam" de.
- Ayrıntılı açıklama yapma; yalnızca ihlal edilen madde numaralarını yaz.
- Build/tip kontrolünü her küçük düzenlemede değil, bir görev (özellik/bileşen) bittiğinde çalıştır; ara adımlarda 8. soruyu "sonra" olarak işaretle.

## D. Oturum Sonu Özeti (Kısa)

Görev bitince en fazla şu 3 satırı yaz:

1. **Ne yapıldı:** tek cümle
2. **Nasıl doğrulandı:** build / tip kontrolü / elle denendi
3. **Varsayım veya açık nokta:** varsa tek satır
