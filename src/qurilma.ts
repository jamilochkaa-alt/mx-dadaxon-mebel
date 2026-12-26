import { kompyuter } from './savat'

// Telefon va planshetda 3D o'zi ishga tushmaydi: avval undan olingan tayyor surat turadi, odam tekkanda 3D ochiladi.
// Aks holda kuchsiz telefon sahifa ochilishi bilan 3D hisoblab, bosishga javob bermay qolardi
export const telefon = !kompyuter()

const nav = navigator as { deviceMemory?: number; connection?: { saveData?: boolean } }
export const tejamkor = !!nav.connection?.saveData // odam internetni tejash rejimini yoqqan

// Juda kuchsiz telefon: xotirasi oz yoki bitta qisqa hisob uzoq cho'ziladi
let natija: boolean | undefined
export function sust() {
  if (natija !== undefined) return natija
  let engTez = Infinity
  let x = 0
  for (let k = 0; k < 4; k++) {
    const boshi = performance.now()
    for (let i = 1; i < 1e5; i++) x += Math.sin(i) / i
    engTez = Math.min(engTez, performance.now() - boshi)
  }
  return (natija = (nav.deviceMemory ?? 8) <= 2 || engTez > 7 || Number.isNaN(x))
}
