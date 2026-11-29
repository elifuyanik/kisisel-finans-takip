# GitHub'a Yükleme Kuralları

Bu kurallar her `git push` öncesinde `pre-push` hook'u ile denetlenir.
**Engel** push'u durdurur, **uyarı** yalnızca bildirir.

## İlk yükleme

```bash
# claude-code-pratik klasöründe
npm --prefix finance-tracker install
npm --prefix finance-tracker run hooks:kur

git config user.name  "Adın"
git config user.email "GitHub e-posta adresin"

git add -A
git status                      # listeyi gözden geçir (G-10)
git commit -m "Kese: gelir ve gider paneli ilk sürüm"

git remote add origin https://github.com/KULLANICI/DEPO.git
git push -u origin main         # kontroller burada çalışır
```

GitHub'da depoyu **boş** oluştur (README, .gitignore veya lisans ekletme).

## Her push'tan önce

1. `npm run kontrol` (`finance-tracker` içinde) temiz geçsin.
2. `git status` ile ne gideceğine bak; yalnızca ilgili dosyaları commit et.
3. Commit başlığı ne yaptığını anlatsın.
4. `git push`.

## Kurallar

### G-01 — Gizli anahtar gönderilmez (engel)

API anahtarı, token, parola ve özel anahtar içeren **hiçbir commit** gönderilemez. Anahtarı sonraki commit'te silmek yetmez; geçmişte kalır.

**Çözüm**
1. Anahtar bir yere gönderildiyse ya da paylaşıldıysa önce **iptal edip yenisini üret**.
2. Son commit'teyse: dosyadan sil, `git add` ve `git commit --amend`.
3. Daha eski, henüz push edilmemiş bir commit'teyse: `git rebase -i origin/main` ile o commit'i `edit` yapıp düzelt. İlk push'tan önce `git rebase -i --root`.
4. Anahtarı ortam değişkeninde ya da proje dışındaki ayar dosyasında tut.

Tarama bilinen desenlere dayanır; her sırrı yakalayacağı garanti değildir. Yanlış alarm olursa değeri kodda parçalı yaz ya da elle doğruladıktan sonra G-09'a bak.

### G-02 — Yasak dosyalar (engel)

| Eklenmez | Neden |
|---|---|
| `.env`, `.env.*` (`.env.example` hariç) | gizli ayarlar |
| `*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa` vb. | anahtar dosyaları |
| `node_modules/` | `npm install` ile üretilir |
| `finance-tracker/build/` ve `dist/` (yalnızca `dist/Hooks/` girer) | derleme çıktısı |
| `.claude/settings.local.json` | kişisel ayar |
| `.DS_Store` | işletim sistemi dosyası |

**Çözüm:** `git rm --cached <dosya>`, `.gitignore`'a ekle, commit'i düzelt (G-01 adım 2–3). Dosya geçmişte kaldığı sürece push durur.

### G-03 — Dosya boyutu (50 MB üstü engel, 5 MB üstü uyarı)

**Çözüm:** Görseli küçült ya da dosyayı depo dışında tut. GitHub 100 MB üstünü zaten reddeder.

### G-04 — Birleştirme çakışması işareti (engel)

**Çözüm:** `<<<<<<<` ve `>>>>>>>` satırlarının arasını elle birleştir, işaretleri sil, commit et.

### G-05 — `main` dalı korunur (engel)

`main` / `master` silinemez ve zorla (`--force`) push edilemez.

**Çözüm:** Geride kaldıysan `git pull --rebase`, sonra `git push`. Geçmişi değiştirmen gerekiyorsa ayrı bir dalda çalış.

### G-06 — Commit mesajı

- `WIP`, `fixup!`, `squash!`, `amend!` ile başlayan commit gönderilmez (engel).
- Başlık 10–72 karakter olsun (uyarı).

**Çözüm:** `git commit --amend` ya da `git rebase -i` ile başlığı düzelt veya birleştir.

İyi: `İşlem listesine kategori süzgeci eklendi` — Kötü: `düzeltme`, `WIP`

### G-07 — Gönderilen içerik tüm kontrollerden geçer (engel)

Hook, çalışma klasörünü değil **push edilen commit'in içeriğini** geçici bir klasöre açar ve şunları çalıştırır: [uyumluluk kuralları](UYUMLULUK_KURALLARI.md), güvenlik taraması, tip kontrolü, lint, testler, derleme.

Bu yüzden "bende çalışıyor" yetmez: düzeltmeyi commit etmeden push edersen engel sürer.

**Çözüm:** Hatadaki kural numarasına bak, düzelt, commit et, yeniden push et.

### G-08 — Commit edilmemiş değişiklik (uyarı)

Bu değişiklikler push'a dahil değildir. Unuttuysan commit et.

## Elle uyulacak kurallar

### G-09 — `--no-verify` kullanılmaz

`git push --no-verify` tüm kontrolleri atlar. Yalnızca yanlış alarmı kendin doğruladıysan ve nedenini biliyorsan kullan. Hook yerelde çalışır; GitHub tarafında bir denetim değildir.

### G-10 — İlk push'tan önce içeriği gözden geçir

Deponun kökü `claude-code-pratik` olduğu için uygulamayla birlikte **spec dosyası ve `linkedn-cv-optimizer-project-brief.md` de yüklenir**. İstemediğin dosyayı ilk commit'ten önce `.gitignore`'a ekle. Depoyu herkese açık yapacaksan belgelerde kişisel bilgi olmadığını kontrol et.

### G-11 — Dal adı

Yeni iş için `ozellik/kisa-ad` ya da `duzeltme/kisa-ad` dalı aç; bitince `main`'e birleştir.
