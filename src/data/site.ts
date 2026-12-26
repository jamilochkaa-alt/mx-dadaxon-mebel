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
  rasm?: string // public/rasmlar/ ichiga rasm qo'yib: 'rasmlar/oshxona-1.jpg'
  joy?: string // rasm kesilganda qaysi qismi ko'rinishi: '50% 30%' (x y)
}

// "Ishlarimiz" bo'limidagi qisqa videolar: public/video/ ichiga qo'yiladi.
// belgi — faqat namuna uchun yozuv (variantlarni ajratish), tayyor sayt uchun o'chiriladi.
export const videolar: { src: string; poster: string; nomi: Record<Til, string>; belgi?: string }[] = [
  {
    src: 'video/ish-a.mp4',
    poster: 'video/ish-a.jpg',
    nomi: { uz: 'Devor bo‘ylab shkaf', ru: 'Шкаф во всю стену' },
  },
  {
    src: 'video/ish-b.mp4',
    poster: 'video/ish-b.jpg',
    nomi: { uz: 'Yotoqxona va shkaflar', ru: 'Спальня и шкафы' },
  },
]

// Tartib muhim: 3-, 4-, 5-o'rindagi kartalar tik (4:5), qolganlari yotiq (4:3).
// Telefondan olingan tik rasmlar 3–5-o'ringa qo'yiladi.
export const mahsulotlar: Mahsulot[] = [
  {
    id: 1,
    rasm: 'rasmlar/oshxona.jpg',
    toifa: 'Oshxona',
    nomi: { uz: 'Oshxona mebeli', ru: 'Кухонная мебель' },
    tavsif: {
      uz: 'O‘lchamingizga mos shkaf va javonlar.',
      ru: 'Шкафы и полки по вашим размерам.',
    },
  },
  {
    id: 4,
    rasm: 'rasmlar/tv-tumba.jpg',
    toifa: 'Mehmonxona',
    nomi: { uz: 'TV tumba va javonlar', ru: 'ТВ-тумба и полки' },
    tavsif: {
      uz: 'Mehmonxona devori uchun yaxlit yechim.',
      ru: 'Цельное решение для стены в гостиной.',
    },
  },
  {
    id: 3,
    rasm: 'rasmlar/shkaf-video.jpg',
    toifa: 'Yotoqxona',
    nomi: { uz: 'Shkaf', ru: 'Шкаф' },
    tavsif: {
      uz: 'Devor bo‘ylab, yoritilgan javonli shkaf.',
      ru: 'Шкаф во всю стену с подсвеченными полками.',
    },
  },
  {
    id: 2,
    rasm: 'rasmlar/yotoqxona-video.jpg',
    toifa: 'Yotoqxona',
    nomi: { uz: 'Yotoqxona to‘plami', ru: 'Спальный гарнитур' },
    tavsif: {
      uz: 'Karavot, tumbalar va devor shkaflari.',
      ru: 'Кровать, тумбы и шкафы вдоль стены.',
    },
  },
  {
    id: 6,
    rasm: 'rasmlar/dahliz-video.jpg',
    toifa: 'Dahliz',
    nomi: { uz: 'Dahliz mebeli', ru: 'Мебель для прихожей' },
    tavsif: {
      uz: 'Kiyim ilgich, poyabzal javoni va shkaf.',
      ru: 'Вешалка, обувница и шкаф.',
    },
  },
  {
    id: 5,
    rasm: 'rasmlar/bolalar.jpg',
    toifa: 'Bolalar xonasi',
    nomi: { uz: 'Bolalar xonasi mebeli', ru: 'Мебель для детской' },
    tavsif: {
      uz: 'Karavot, shkaf va o‘yinchoq javonlari.',
      ru: 'Кровать, шкаф и полки для игрушек.',
    },
  },
  {
    id: 7,
    rasm: 'rasmlar/ofis.jpg',
    toifa: 'Ofis',
    nomi: { uz: 'Ofis shkaflari', ru: 'Офисные шкафы' },
    tavsif: { uz: 'Hujjat shkaflari va javonlar.', ru: 'Шкафы для документов и стеллажи.' },
  },
]
