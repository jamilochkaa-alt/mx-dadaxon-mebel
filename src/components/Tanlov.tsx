import { ranglar, type Rang } from '../data/ranglar'
import { useTil } from '../i18n'

export function Ranglar({ rang, setRang }: { rang: Rang; setRang: (r: Rang) => void }) {
  const { til } = useTil()
  return (
    <div className="flex flex-wrap gap-2.5">
      {ranglar.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={r.id === rang.id}
          aria-label={r.nomi[til]}
          title={r.nomi[til]}
          onClick={() => setRang(r)}
          style={{ background: r.hex }}
          className={`size-12 cursor-pointer rounded-xl border border-black/20 transition ${r.id === rang.id ? 'ring-3 ring-oltin-toq ring-offset-3 ring-offset-fon' : 'hover:scale-105'}`}
        />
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
