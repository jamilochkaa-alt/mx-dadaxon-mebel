import { mahsulotlar, type Toifa } from '../data/site'
import { useTil } from '../i18n'

// Uy bo'ylab sayr: pastga tushgan sari xonalar bir-birining ustiga chiqadi
export default function Sayr({ tanla }: { tanla: (t: Toifa) => void }) {
  const { t, til } = useTil()
  const xonalar = mahsulotlar.filter((m, i) => mahsulotlar.findIndex((x) => x.toifa === m.toifa) === i)
  return (
    <section id="sayr" className="bg-toq">
      <div className="mx-auto max-w-6xl px-5 py-16 text-krem md:py-20">
        <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.sayr.sarlavha}</h2>
        <p className="mt-4 max-w-xl text-krem/80">{t.sayr.matn}</p>
      </div>
      {xonalar.map((m, i) => (
        <article key={m.id} className="xona sticky overflow-hidden bg-toq">
          <img src={m.rasm} alt={m.nomi[til]} loading={i ? 'lazy' : undefined} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-12 pr-32 text-white">
            <h3 className="font-display text-5xl font-semibold md:text-7xl">{t.toifa[m.toifa]}</h3>
            <p className="mt-2 max-w-md text-lg">{m.tavsif[til]}</p>
            <button type="button" onClick={() => tanla(m.toifa)} className="mt-5 cursor-pointer rounded-full bg-oltin px-7 py-3.5 font-bold text-toq transition hover:bg-white">
              {t.sayr.tugma}
            </button>
          </div>
        </article>
      ))}
    </section>
  )
}
