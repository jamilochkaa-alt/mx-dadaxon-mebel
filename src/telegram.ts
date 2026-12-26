import { kontakt } from './data/site'

// Server yo'q: xabar mijozning Telegramida tayyor bo'lib ochiladi
export const telegramHavola = (matn: string) =>
  `https://t.me/+${kontakt.telefon.replace(/\D/g, '')}?text=${encodeURIComponent(matn)}`
