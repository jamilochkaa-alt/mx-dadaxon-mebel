import { useSyncExternalStore, type MouseEvent } from 'react'

// Mijoz tanlagan mebellar: katalogdan yoki "O'zingiz yig'ing"dan. Hammasi bitta arizaga yoziladi
export type Tanlov = { id: string; nomi: string; matn: string; rasm?: string }

const ENG_KOP = 5
let royxat: Tanlov[] = []
const tinglovchilar = new Set<() => void>()
const qoy = (yangi: Tanlov[]) => {
  royxat = yangi
  tinglovchilar.forEach((f) => f())
}
const tingla = (f: () => void) => {
  tinglovchilar.add(f)
  return () => tinglovchilar.delete(f)
}

export const useSavat = () => useSyncExternalStore(tingla, () => royxat)
export const savatdanOl = (id: string) => qoy(royxat.filter((x) => x.id !== id))
export const savatniBoshat = () => qoy([])

// MX dumalog'ini ochib, ichida arizani ko'rsatadi. manba: tanlov shu joydan dumaloqqa uchib kiradi
export type ArizaOch = { manba?: Element | null; rasm?: string }
export function arizaOch(tanlov?: Tanlov, manba?: Element | null) {
  if (tanlov) qoy([...royxat.filter((x) => x.id !== tanlov.id), tanlov].slice(-ENG_KOP))
  dispatchEvent(new CustomEvent<ArizaOch>('ariza-och', { detail: { manba, rasm: tanlov?.rasm } }))
}

// Telefonda raqam bosilsa terish oynasi ochiladi. Kompyuterda qo'ng'iroq qilib bo'lmaydi,
// shuning uchun u yerda MX ichida raqam katta bo'lib chiqadi
export const kompyuter = () => matchMedia('(hover: hover) and (pointer: fine)').matches
export function qongiroq(e: MouseEvent) {
  if (!kompyuter()) return
  e.preventDefault()
  dispatchEvent(new Event('raqam-och'))
}

// Nusxalash. Instagram yoki Telegram ichida ochilgan sahifada yangi usul taqiqlangan bo'ladi, o'shanda eskisi ishlatiladi
export async function nusxala(matn: string) {
  try {
    await navigator.clipboard.writeText(matn)
    return true
  } catch {
    const oldin = document.activeElement as HTMLElement | null
    const x = document.createElement('textarea')
    x.value = matn
    x.readOnly = true
    x.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px'
    document.body.append(x)
    x.select()
    const boldi = document.execCommand('copy')
    x.remove()
    oldin?.focus({ preventScroll: true })
    return boldi
  }
}
