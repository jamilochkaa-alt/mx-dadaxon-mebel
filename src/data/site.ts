// Kontaktlar va mahsulotlar shu faylda. Sayt matnlari: src/i18n.ts
import type { Til } from '../i18n'

export const kontakt = {
  telefon: '+998 97 738 88 66',
  telegram: 'https://t.me/mx_dadaxon_mebel',
  instagram: 'https://instagram.com/mx_dadaxon_mebel',
}

export const toifalar = ['Oshxona', 'Yotoqxona', 'Mehmonxona', 'Bolalar xonasi', 'Dahliz', 'Ofis'] as const

export type Toifa = (typeof toifalar)[number]

export type Mahsulot = {
  id: number
  toifa: Toifa
  nomi: Record<Til, string>
  tavsif: Record<Til, string>
  rasm?: string // public/rasmlar/ ichiga rasm qo'yib: '/rasmlar/oshxona-1.jpg'
}

export const mahsulotlar: Mahsulot[] = [
  {
    id: 1,
    rasm: '/rasmlar/oshxona.jpg',
    toifa: 'Oshxona',
    nomi: { uz: 'Oshxona mebeli', ru: 'Кухонная мебель', en: 'Kitchen furniture' },
    tavsif: {
      uz: 'O‘lchamingizga mos shkaf va javonlar.',
      ru: 'Шкафы и полки по вашим размерам.',
      en: 'Cabinets and shelves made to your measurements.',
    },
  },
  {
    id: 2,
    rasm: '/rasmlar/yotoqxona.jpg',
    toifa: 'Yotoqxona',
    nomi: { uz: 'Yotoqxona to‘plami', ru: 'Спальный гарнитур', en: 'Bedroom set' },
    tavsif: { uz: 'Karavot, tumbalar va komod.', ru: 'Кровать, тумбы и комод.', en: 'Bed, nightstands and dresser.' },
  },
  {
    id: 3,
    rasm: '/rasmlar/shkaf-kupe.jpg',
    toifa: 'Yotoqxona',
    nomi: { uz: 'Shkaf-kupe', ru: 'Шкаф-купе', en: 'Sliding wardrobe' },
    tavsif: {
      uz: 'Joyni tejaydigan suriladigan eshikli shkaf.',
      ru: 'Шкаф с раздвижными дверями, который экономит место.',
      en: 'A space-saving wardrobe with sliding doors.',
    },
  },
  {
    id: 4,
    rasm: '/rasmlar/tv-tumba.jpg',
    toifa: 'Mehmonxona',
    nomi: { uz: 'TV tumba va javonlar', ru: 'ТВ-тумба и полки', en: 'TV unit and shelving' },
    tavsif: {
      uz: 'Mehmonxona devori uchun yaxlit yechim.',
      ru: 'Цельное решение для стены в гостиной.',
      en: 'One complete solution for your living room wall.',
    },
  },
  {
    id: 5,
    rasm: '/rasmlar/bolalar.jpg',
    toifa: 'Bolalar xonasi',
    nomi: { uz: 'Bolalar xonasi mebeli', ru: 'Мебель для детской', en: 'Kids’ room furniture' },
    tavsif: {
      uz: 'Karavot, shkaf va o‘yinchoq javonlari.',
      ru: 'Кровать, шкаф и полки для игрушек.',
      en: 'Bed, wardrobe and toy shelves.',
    },
  },
  {
    id: 6,
    rasm: '/rasmlar/dahliz.jpg',
    toifa: 'Dahliz',
    nomi: { uz: 'Dahliz mebeli', ru: 'Мебель для прихожей', en: 'Hallway furniture' },
    tavsif: {
      uz: 'Kiyim ilgich, poyabzal javoni va shkaf.',
      ru: 'Вешалка, обувница и шкаф.',
      en: 'Coat rack, shoe cabinet and wardrobe.',
    },
  },
  {
    id: 7,
    rasm: '/rasmlar/ofis.jpg',
    toifa: 'Ofis',
    nomi: { uz: 'Ofis shkaflari', ru: 'Офисные шкафы', en: 'Office cabinets' },
    tavsif: { uz: 'Hujjat shkaflari va javonlar.', ru: 'Шкафы для документов и стеллажи.', en: 'File cabinets and shelving.' },
  },
]
