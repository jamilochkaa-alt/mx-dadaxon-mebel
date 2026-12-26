import type { Holat } from '../uch/sahna'
import type { Tur } from './ranglar'

// Telefonda 3D o'rnida turadigan tayyor suratlar. Hammasi shu saytdagi 3D ning o'zidan olingan:
// 3D ning boshlang'ich ko'rinishi o'zgarsa, suratlar ham qaytadan olinadi.
// nuqtalar: har bir eshik belgisining suratdagi joyi (foizda), ochiq: suratda ochiq turgan eshiklar,
// namoyish: qo'l belgisi ketma-ket ochib ko'rsatadigan suratlar
export type Tel = {
  surat: string
  nuqtalar: Record<number, readonly [number, number]>
  ochiq?: number[]
  namoyish?: { surat: string; bosadi: number; ochiq: number[] }[]
}

const boshNuqta: Tel['nuqtalar'] = { 1: [42.9, 52.9], 2: [61.7, 52.3] }
export const boshSurat: Record<Exclude<Holat, 'eshiksiz'>, Tel> = {
  yopiq: { surat: 'rasmlar/tel/bosh-yopiq.webp', nuqtalar: boshNuqta, ochiq: [] },
  ochiq: { surat: 'rasmlar/tel/bosh-ochiq.webp', nuqtalar: boshNuqta, ochiq: [1] },
  ong: { surat: 'rasmlar/tel/bosh-ong.webp', nuqtalar: boshNuqta, ochiq: [2] },
}

export const yigmaSurat: Record<Tur, Tel> = {
  kupe: {
    surat: 'rasmlar/tel/kupe-0.webp',
    nuqtalar: { 1: [42.9, 50.5], 2: [61.7, 50.1] },
    namoyish: [
      { surat: 'rasmlar/tel/kupe-1.webp', bosadi: 1, ochiq: [1] },
      { surat: 'rasmlar/tel/kupe-2.webp', bosadi: 2, ochiq: [2] },
    ],
  },
  oshxona: {
    surat: 'rasmlar/tel/oshxona-0.webp',
    nuqtalar: { 1: [38.1, 32.6], 2: [39.3, 75.6], 3: [30.1, 79.2], 4: [63.4, 58], 5: [70.8, 43.7] },
    namoyish: [
      { surat: 'rasmlar/tel/oshxona-1.webp', bosadi: 1, ochiq: [1] },
      { surat: 'rasmlar/tel/oshxona-2.webp', bosadi: 2, ochiq: [1, 2] },
    ],
  },
  tv: {
    surat: 'rasmlar/tel/tv-0.webp',
    nuqtalar: { 1: [27, 47.4], 2: [51.8, 79.8], 3: [51.1, 13.5], 4: [71.8, 47.2] },
    namoyish: [
      { surat: 'rasmlar/tel/tv-1.webp', bosadi: 1, ochiq: [1] },
      { surat: 'rasmlar/tel/tv-2.webp', bosadi: 2, ochiq: [1, 2] },
    ],
  },
  dahliz: {
    surat: 'rasmlar/tel/dahliz-0.webp',
    nuqtalar: { 1: [37.3, 47.3], 2: [50, 82.9], 3: [50, 13.7] },
    namoyish: [
      { surat: 'rasmlar/tel/dahliz-1.webp', bosadi: 1, ochiq: [1] },
      { surat: 'rasmlar/tel/dahliz-2.webp', bosadi: 2, ochiq: [1, 2] },
    ],
  },
}

const rangNuqta: Tel['nuqtalar'] = { 1: [42.3, 32.9], 2: [43.7, 75], 3: [33.9, 78.6], 4: [60.8, 58.1], 5: [68.4, 43.7] }
export const rangSurat = (id: string): Tel => ({ surat: `rasmlar/tel/rang-${id}.webp`, nuqtalar: rangNuqta, ochiq: [1] })
