import { juftliklar, ranglar, type Rang } from '../data/ranglar'
import { useTil } from '../i18n'

// Rang ustidagi yozuv o'qiladigan bo'lsin: och rangda qora, to'q rangda oq
function yozuv(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#1c1a18' : '#ffffff'
}
const halqa = (bor: boolean) => (bor ? 'ring-3 ring-oltin-toq ring-offset-3 ring-offset-fon' : 'hover:scale-[1.03]')

// Har bir rang cho'zinchoq dumaloq, nomi ichida yozilgan
export function Ranglar({ rang, setRang }: { rang: Rang; setRang: (r: Rang) => void }) {
  const { til } = useTil()
  return (
    <div className="flex flex-wrap gap-2.5">
      {ranglar.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={r.id === rang.id}
          onClick={() => setRang(r)}
          style={{ backgroundColor: r.hex, color: yozuv(r.hex) }}
          className={`min-h-11 grow cursor-pointer rounded-full border border-matn/20 px-4 text-sm font-semibold whitespace-nowrap transition ${halqa(r.id === rang.id)}`}
        >
          {r.nomi[til]}
        </button>
      ))}
    </div>
  )
}

// Ikki rangli tayyor juftliklar: chapda tepa shkaflar, o'ngda pastkilari rangi
export function Juftliklar({ past, tepa, tanla }: { past: Rang; tepa: Rang; tanla: (past: Rang, tepa: Rang) => void }) {
  const { til } = useTil()
  return (
    <div className="flex flex-wrap gap-2.5">
      {juftliklar.map(([p, q]) => (
        <button
          key={p.id + q.id}
          type="button"
          aria-pressed={p.id === past.id && q.id === tepa.id}
          onClick={() => tanla(p, q)}
          className={`flex min-h-11 grow cursor-pointer overflow-hidden rounded-full border border-matn/20 text-sm font-semibold max-sm:text-xs whitespace-nowrap transition ${halqa(p.id === past.id && q.id === tepa.id)}`}
        >
          {[q, p].map((r) => (
            <span key={r.id} style={{ backgroundColor: r.hex, color: yozuv(r.hex) }} className="grid grow place-items-center px-3.5 max-sm:px-2">
              {r.nomi[til]}
            </span>
          ))}
        </button>
      ))}
    </div>
  )
}

type P<T extends string> = { royxat: readonly T[]; tanlangan: T; tanla: (x: T) => void; nom: (x: T) => string }

export function Tugmalar<T extends string>({ royxat, tanlangan, tanla, nom }: P<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {royxat.map((x) => (
        <button
          key={x}
          type="button"
          aria-pressed={x === tanlangan}
          onClick={() => tanla(x)}
          className={`min-h-11 cursor-pointer rounded-full border px-5 py-2 text-sm font-semibold transition ${
            x === tanlangan ? 'border-toq bg-toq text-krem dark:border-oltin' : 'border-matn/25 hover:border-toq'
          }`}
        >
          {nom(x)}
        </button>
      ))}
    </div>
  )
}
