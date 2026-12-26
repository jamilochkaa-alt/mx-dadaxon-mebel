import type { Til } from '../i18n'

// Mebel ranglari: "O'zing yig'" va "Ranglar" bo'limi shulardan foydalanadi.
// Nomlari laminat kataloglaridan (Kronospan, Egger). Yog'och naqshli va oq ranglar ishlatilmaydi
export type Rang = { id: string; hex: string; nomi: Record<Til, string> }

export const ranglar: Rang[] = [
  { id: 'kashemir', hex: '#c9beb0', nomi: { uz: 'Kashemir', ru: 'Кашемир' } },
  { id: 'krembej', hex: '#e5dac6', nomi: { uz: 'Krem bej', ru: 'Кремовый беж' } },
  { id: 'qumbej', hex: '#dcc8ac', nomi: { uz: 'Qum bej', ru: 'Песочный' } },
  { id: 'makiato', hex: '#b9a48e', nomi: { uz: 'Makiato', ru: 'Макиато' } },
  { id: 'kapuchino', hex: '#a08a73', nomi: { uz: 'Kapuchino', ru: 'Капучино' } },
  { id: 'latte', hex: '#83715e', nomi: { uz: 'Latte', ru: 'Латте' } },
  { id: 'taup', hex: '#a39a8e', nomi: { uz: 'Taup', ru: 'Тауп' } },
  { id: 'shalfey', hex: '#a0a68f', nomi: { uz: 'Shalfey', ru: 'Шалфей' } },
  { id: 'dudli', hex: '#65715b', nomi: { uz: 'Dudli yashil', ru: 'Дымчато-зелёный' } },
  { id: 'shokolad', hex: '#4c3b33', nomi: { uz: 'To‘q shokolad', ru: 'Тёмный шоколад' } },
  { id: 'antratsit', hex: '#464748', nomi: { uz: 'Antratsit', ru: 'Антрацит' } },
  { id: 'qora', hex: '#1e1d1c', nomi: { uz: 'Qora', ru: 'Чёрный' } },
]

// Oshxona uchun tayyor juftliklar: [pastki, tepa]
export const juftliklar = [
  ['dudli', 'krembej'],
  ['kapuchino', 'kashemir'],
  ['shokolad', 'qumbej'],
  ['shalfey', 'krembej'],
  ['antratsit', 'kashemir'],
  ['latte', 'makiato'],
].map((j) => j.map((id) => ranglar.find((r) => r.id === id)!))

export const turlar = ['oshxona', 'kupe', 'tv', 'dahliz'] as const
export type Tur = (typeof turlar)[number]
