// Kontaktlar va mahsulotlar shu faylda. Sayt matnlari: src/i18n.ts
import type { Til } from '../i18n'

export const kontakt = {
  telefon: '+998 97 738 88 66',
  tel: 'tel:+998977388866',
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
  tik?: boolean // telefonda tik olingan surat (4:5), qolganlari yotiq (3:2)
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

// "Oldin va keyin": uchala surat bir xil burchakdan. ichi — eshigi ochiq holati (bo'lsa).
// oldin suratlari haqiqiy "keyin" kadridan tiklangan, saytda shunday deb yozilgan.
export const juftlar: { oldin: string; keyin: string; ichi?: string; nomi: Record<Til, string> }[] = [
  {
    oldin: 'rasmlar/shkaf-oldin.webp',
    keyin: 'rasmlar/shkaf-keyin.webp',
    ichi: 'rasmlar/shkaf-ochiq.webp',
    nomi: { uz: 'Yotoqxona shkafi', ru: 'Шкаф в спальне' },
  },
  {
    oldin: 'rasmlar/dahliz-oldin.webp',
    keyin: 'rasmlar/dahliz-keyin.webp',
    nomi: { uz: 'Dahliz', ru: 'Прихожая' },
  },
]

// Katalogda shu tartibda, birma-bir chiqadi: avval o'zimizning ishlarimiz, keyin namunalar.
export const mahsulotlar: Mahsulot[] = [
  {
    id: 3,
    tik: true,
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
    tik: true,
    joy: '50% 45%',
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
    tik: true,
    rasm: 'rasmlar/dahliz-video.jpg',
    toifa: 'Dahliz',
    nomi: { uz: 'Dahliz mebeli', ru: 'Мебель для прихожей' },
    tavsif: {
      uz: 'Kiyim ilgich, poyabzal javoni va shkaf.',
      ru: 'Вешалка, обувница и шкаф.',
    },
  },
  {
    id: 4,
    tik: true,
    joy: '50% 78%',
    rasm: 'rasmlar/tv-video.jpg',
    toifa: 'Mehmonxona',
    nomi: { uz: 'Osma TV tumba', ru: 'Подвесная ТВ-тумба' },
    tavsif: {
      uz: 'Devorga osilgan, tortmali TV tumba.',
      ru: 'Подвесная ТВ-тумба с ящиками.',
    },
  },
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
