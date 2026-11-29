// Tüm hook'ların paylaştığı yardımcılar. Ek bağımlılık yoktur.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const HOOK_KLASORU = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** finance-tracker/ */
export const UYGULAMA = resolve(HOOK_KLASORU, '..', '..')
/** Git deposunun kökü (claude-code-pratik/) */
export const DEPO = resolve(UYGULAMA, '..')
/** Uygulamanın depo köküne göre adı. */
export const UYGULAMA_ADI = relative(DEPO, UYGULAMA)

const ATLANAN = new Set(['.git', 'node_modules', 'build'])

/** Git hook'larının bıraktığı GIT_* değişkenleri alt süreçleri yanıltmasın. */
export function temizOrtam() {
  const env = { ...process.env }
  for (const ad of Object.keys(env)) {
    if (/^GIT_(DIR|WORK_TREE|INDEX_FILE|PREFIX|COMMON_DIR|OBJECT_DIRECTORY)$/.test(ad)) delete env[ad]
  }
  return env
}

export function calistir(komut, argumanlar, secenekler = {}) {
  const sonuc = spawnSync(komut, argumanlar, {
    encoding: 'utf8',
    maxBuffer: 128 * 1024 * 1024,
    env: temizOrtam(),
    ...secenekler,
  })
  return {
    kod: sonuc.status ?? 1,
    cikti: sonuc.stdout ?? '',
    hata: `${sonuc.stderr ?? ''}${sonuc.error ? sonuc.error.message : ''}`,
  }
}

export function git(argumanlar, secenekler = {}) {
  return calistir('git', ['-c', 'core.quotePath=false', ...argumanlar], { cwd: DEPO, ...secenekler })
}

/** Depodaki (ignore edilmeyen) dosyalar, köke göre "/" ayraçlı. */
export function depoDosyalari(kok = DEPO) {
  const sonuc = calistir(
    'git',
    ['-c', 'core.quotePath=false', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: kok },
  )
  if (sonuc.kod === 0) {
    return sonuc.cikti.split('\0').filter((yol) => yol && existsSync(join(kok, yol)))
  }
  return gez(kok).map((yol) => relative(kok, yol).split(sep).join('/'))
}

/** Bir klasörü özyinelemeli gezer; derleme ve bağımlılık klasörleri atlanır. */
export function gez(klasor) {
  if (!existsSync(klasor)) return []
  const liste = []
  for (const girdi of readdirSync(klasor, { withFileTypes: true })) {
    if (ATLANAN.has(girdi.name)) continue
    const yol = join(klasor, girdi.name)
    if (girdi.isDirectory()) liste.push(...gez(yol))
    else if (girdi.isFile()) liste.push(yol)
  }
  return liste
}

export const oku = (yol) => readFileSync(yol, 'utf8')
export const okuJson = (yol) => JSON.parse(oku(yol))
export const dosyaVar = (yol) => existsSync(yol) && statSync(yol).isFile()

/** @returns {{kural: string, duzey: 'engel'|'uyari', mesaj: string}} */
export const engel = (kural, mesaj) => ({ kural, duzey: 'engel', mesaj })
export const uyari = (kural, mesaj) => ({ kural, duzey: 'uyari', mesaj })

const KURAL_DOSYASI = { G: 'GITHUB_KURALLARI.md', U: 'UYUMLULUK_KURALLARI.md' }

export function raporMetni(bulgular) {
  const sirali = [...bulgular].sort((a, b) => a.duzey.localeCompare(b.duzey) || a.kural.localeCompare(b.kural))
  const satirlar = sirali.map(
    (b) => `${b.duzey === 'engel' ? '✖ ENGEL' : '! uyarı'}  [${b.kural}] ${b.mesaj}`,
  )
  const dosyalar = [...new Set(sirali.map((b) => KURAL_DOSYASI[b.kural[0]]).filter(Boolean))]
  if (dosyalar.length) {
    satirlar.push('', `Çözüm adımları: ${dosyalar.map((d) => `${UYGULAMA_ADI}/dist/Hooks/${d}`).join(', ')}`)
  }
  return satirlar.join('\n')
}

export const engelVar = (bulgular) => bulgular.some((b) => b.duzey === 'engel')
