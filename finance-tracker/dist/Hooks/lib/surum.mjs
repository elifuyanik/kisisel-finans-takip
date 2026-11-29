// package.json "engines" alanlarını değerlendirmek için küçük bir semver aralığı denetleyicisi.

function parcala(metin) {
  const temiz = metin.trim().replace(/^v/, '').split(/[-+]/)[0]
  return [0, 1, 2].map((i) => {
    const parca = temiz.split('.')[i]
    return parca === undefined || parca === '' || /^[x*]$/i.test(parca) ? null : Number(parca)
  })
}

const tam = (p) => p.map((n) => n ?? 0)

export function karsilastir(a, b) {
  const x = tam(parcala(a))
  const y = tam(parcala(b))
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1
  return 0
}

/** Kısmi sürümün kapsadığı aralığın hemen üstü: "1" → 2.0.0, "1.4" → 1.5.0 */
function sonraki([major, minor, patch]) {
  if (minor === null) return [major + 1, 0, 0]
  if (patch === null) return [major, minor + 1, 0]
  return [major, minor, patch + 1]
}

function kosul(ifade) {
  const [, islec = '', surum] = ifade.match(/^(>=|<=|>|<|=|\^|~)?(.*)$/)
  const p = parcala(surum)
  if (p[0] === null) return () => true
  const alt = tam(p).join('.')
  const ust = sonraki(p).join('.')
  const enAz = (v, s) => karsilastir(v, s) >= 0
  const altinda = (v, s) => karsilastir(v, s) < 0
  const kismi = p.includes(null)

  switch (islec) {
    case '>=':
      return (v) => enAz(v, alt)
    case '>':
      return (v) => (kismi ? enAz(v, ust) : karsilastir(v, alt) > 0)
    case '<':
      return (v) => altinda(v, alt)
    case '<=':
      return (v) => (kismi ? altinda(v, ust) : karsilastir(v, alt) <= 0)
    case '~': {
      const sinir = p[1] === null ? [p[0] + 1, 0, 0] : [p[0], p[1] + 1, 0]
      return (v) => enAz(v, alt) && altinda(v, sinir.join('.'))
    }
    case '^': {
      const [major, minor, patch] = p
      let sinir
      if (major > 0 || minor === null) sinir = [major + 1, 0, 0]
      else if (minor > 0 || patch === null) sinir = [0, minor + 1, 0]
      else sinir = [0, 0, patch + 1]
      return (v) => enAz(v, alt) && altinda(v, sinir.join('.'))
    }
    default:
      return (v) => (kismi ? enAz(v, alt) && altinda(v, ust) : karsilastir(v, alt) === 0)
  }
}

export function karsilar(surum, aralik) {
  return String(aralik)
    .split('||')
    .some((dal) => {
      const tire = dal.trim().match(/^(\S+)\s+-\s+(\S+)$/)
      const ifadeler = tire
        ? [`>=${tire[1]}`, `<=${tire[2]}`]
        : dal
            .trim()
            .replace(/(>=|<=|>|<|=|\^|~)\s+/g, '$1')
            .split(/[\s,]+/)
            .filter(Boolean)
      return ifadeler.every((ifade) => kosul(ifade)(surum))
    })
}
