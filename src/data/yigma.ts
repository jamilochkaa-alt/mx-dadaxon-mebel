import type { Rang } from './ranglar'
import { ranglar, type MaterialTuri, type Tur } from './ranglar'

// "O'zing yig'" va bosh ekrandagi 3D mebelning hamma sozlamasi
export type Yigma = {
  tur: Tur
  eni: number
  boyi: number
  rang: Rang
  rang2: Rang
  material: MaterialTuri
  tutqich: 'yashirin' | 'qora' | 'tilla'
  chiroq: boolean
  // kupe
  eshik: number
  eshikTuri: 'oynali' | 'rangli' | 'aralash' | 'shisha' | 'oyna'
  chiziq: boolean
  ichi: 'aralash' | 'kiyim' | 'javon'
  profil: 'qora' | 'tilla' | 'kumush'
  // oshxona
  qavat: 2 | 3
  shakl: 'togri' | 'burchak'
  yon: number
  penal: boolean
  tosh: 'oq' | 'qora' | 'yogoch'
  // tv
  ustun: 'ikki' | 'bir' | 'yoq'
  tepa: boolean
  reyka: boolean
  // dahliz
  oyna: boolean
  orindiq: boolean
}

const rang = (id: string) => ranglar.find((r) => r.id === id)!

const umumiy: Yigma = {
  tur: 'kupe', eni: 280, boyi: 265, rang: rang('krem'), rang2: rang('krem'), material: 'LMDF', tutqich: 'yashirin', chiroq: true,
  eshik: 4, eshikTuri: 'oynali', chiziq: true, ichi: 'aralash', profil: 'qora',
  qavat: 2, shakl: 'togri', yon: 180, penal: true, tosh: 'oq',
  ustun: 'ikki', tepa: true, reyka: true, oyna: true, orindiq: true,
}

export const boshlangich: Record<Tur, Yigma> = {
  kupe: { ...umumiy, eni: 260, boyi: 250, eshik: 2, rang: rang('qora') },
  oshxona: { ...umumiy, tur: 'oshxona', eni: 340, boyi: 270, qavat: 3, rang: rang('zaytun'), rang2: rang('krem') },
  tv: { ...umumiy, tur: 'tv', eni: 360, boyi: 260, rang: rang('krem'), rang2: rang('yongoq') },
  dahliz: { ...umumiy, tur: 'dahliz', eni: 220, boyi: 260, rang: rang('kulrang'), rang2: rang('eman') },
}

export const boshKupe: Yigma = { ...umumiy, eni: 260, boyi: 236, eshik: 2, rang: rang('qora') }

export function chegara(y: Yigma): { eni: [number, number]; boyi: [number, number] } {
  if (y.tur === 'kupe') return { eni: [Math.max(120, y.eshik * 50), Math.min(500, y.eshik * 110)], boyi: [200, 300] }
  if (y.tur === 'oshxona') return { eni: [180, 500], boyi: y.qavat === 3 ? [250, 300] : [200, 245] }
  if (y.tur === 'tv') return { eni: [220, 500], boyi: [200, 300] }
  return { eni: [140, 350], boyi: [200, 300] }
}

// Bir tanlov boshqasiga ta'sir qilsa, o'lchamlarni chegaraga qaytaradi
export function moslab(y: Yigma): Yigma {
  const c = chegara(y)
  const q = (n: number, [a, b]: [number, number]) => Math.min(b, Math.max(a, n))
  return { ...y, eni: q(y.eni, c.eni), boyi: q(y.boyi, c.boyi) }
}
