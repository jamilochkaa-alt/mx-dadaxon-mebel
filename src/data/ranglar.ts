import type { Til } from '../i18n'

// Mebel ranglari: "O'zing yig'" va material ko'rgazmasi shulardan foydalanadi
export type Rang = { id: string; hex: string; yogoch?: boolean; nomi: Record<Til, string> }

export const ranglar: Rang[] = [
  { id: 'oq', hex: '#f1efe9', nomi: { uz: 'Oq', ru: 'Белый' } },
  { id: 'krem', hex: '#e2d5c0', nomi: { uz: 'Krem', ru: 'Кремовый' } },
  { id: 'eman', hex: '#c79f6d', yogoch: true, nomi: { uz: 'Eman', ru: 'Дуб' } },
  { id: 'yongoq', hex: '#7a5238', yogoch: true, nomi: { uz: 'Yong‘oq', ru: 'Орех' } },
  { id: 'kulrang', hex: '#9a9f9c', nomi: { uz: 'Kulrang', ru: 'Серый' } },
  { id: 'grafit', hex: '#43484a', nomi: { uz: 'Grafit', ru: 'Графит' } },
  { id: 'zaytun', hex: '#66735c', nomi: { uz: 'Zaytun', ru: 'Оливковый' } },
  { id: 'kok', hex: '#4a6780', nomi: { uz: 'Ko‘k', ru: 'Синий' } },
]

export const materiallar = ['LDSP', 'LMDF', 'Akril'] as const
export type MaterialTuri = (typeof materiallar)[number]

export const turlar = ['kupe', 'oshxona', 'tv', 'dahliz'] as const
export type Tur = (typeof turlar)[number]

// Santimetrda: eng kichik, eng katta, boshlang'ich
export const olcham: Record<Tur, { eni: [number, number, number]; boyi: [number, number, number] }> = {
  kupe: { eni: [120, 400, 220], boyi: [200, 280, 240] },
  oshxona: { eni: [180, 420, 300], boyi: [200, 270, 230] },
  tv: { eni: [160, 400, 280], boyi: [180, 270, 220] },
  dahliz: { eni: [100, 260, 170], boyi: [200, 270, 230] },
}
