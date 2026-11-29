export const SECTIONS = [
  { id: 'ozet', label: 'Genel Bakış' },
  { id: 'dagilim', label: 'Kategori Dağılımı' },
  { id: 'yeni-islem', label: 'Yeni İşlem' },
  { id: 'islemler', label: 'İşlemler' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']

export const SECTION_IDS: readonly string[] = SECTIONS.map((s) => s.id)
