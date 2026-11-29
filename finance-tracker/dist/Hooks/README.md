# Hook'lar

Projeyi her değişiklikten sonra ve GitHub'a göndermeden önce denetler.

## Kurulum

Depoyu klonladıktan sonra bir kez, `finance-tracker` klasöründe:

```bash
npm install
npm run hooks:kur
```

Claude Code hook'ları `.claude/settings.json` içinde tanımlıdır; ayrıca kurulum gerekmez.

## Ne zaman ne çalışır

| An | Çalışan | Kontrol | Sorun varsa |
|---|---|---|---|
| Claude bir dosya değiştirince | `claude-hook.mjs sonrasi` | hızlı | Rapor Claude'a döner, Claude düzeltir |
| Claude işini bitirirken (proje değiştiyse) | `claude-hook.mjs bitis` | tam | Claude bir tur daha düzeltmeye devam eder; yine olmazsa sana bildirilir |
| `git push` | `git/pre-push` → `push-oncesi.mjs` | commit geçmişi + tam | Push durur |
| Sen dosya kaydedince (isteğe bağlı) | `npm run kontrol:izle` | hızlı | Terminalde gösterilir |

- **Hızlı:** uyumluluk kuralları, tip kontrolü, lint.
- **Tam:** hızlı + bağımlılık denetimi, güvenlik taraması, testler, derleme.

## Komutlar

```bash
npm run kontrol          # tam kontrol
npm run kontrol:hizli    # hızlı kontrol
npm run kontrol:izle     # kaydettikçe kontrol
npm run hooks:test       # hook'ların kendi testleri
```

## Dosyalar

```
Hooks/
├─ GITHUB_KURALLARI.md       G kuralları
├─ UYUMLULUK_KURALLARI.md    U kuralları ve sorun giderme
├─ kur.sh                    git hook kurulumu
├─ calistir.sh               Node'u bulup betik çalıştırır
├─ git/pre-push
├─ push-oncesi.mjs
├─ claude-hook.mjs
├─ kontrol.mjs, izle.mjs
├─ lib/                      kurallar (ortak, güvenlik, uyumluluk, sürüm, kontroller)
└─ test/hooks.test.mjs
```

`dist/` normalde derleme klasörüdür; bu projede derleme `build/` klasörüne yazılır ve `dist/` altında yalnızca `Hooks/` tutulur. `.gitignore` buna göre ayarlıdır.

## Kapatmak

- Git: `git config --unset core.hooksPath`
- Claude Code: `.claude/settings.json` içindeki `hooks` bölümünü sil.
