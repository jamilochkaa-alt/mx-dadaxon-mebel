import { mahsulotlar, toifalar, type Toifa } from '../data/site'
import { useTil } from '../i18n'
import { arizaOch } from '../savat'
import Chizma from './Chizma'

const filtrlar = ['Barchasi', ...toifalar] as const

type Filtr = 'Barchasi' | Toifa

// Mebellar birma-bir, tinch ketma-ketlikda chiqadi: hech narsa ustma-ust tushmaydi
export default function Katalog({ tanlangan, setTanlangan }: { tanlangan: Filtr; setTanlangan: (f: Filtr) => void }) {
  const { til, t } = useTil()
  const royxat = mahsulotlar.filter((m) => tanlangan === 'Barchasi' || m.toifa === tanlangan)

  return (
    <section id="katalog" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.katalog}</h2>
      <p className="mt-4 max-w-xl text-matn/70">{t.katalogIzoh}</p>
      <div className="mt-8 flex flex-wrap gap-x-7 gap-y-1 border-b border-matn/15">
        {filtrlar.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={f === tanlangan}
            onClick={() => setTanlangan(f)}
            className={`-mb-px min-h-11 cursor-pointer border-b-2 py-3 text-sm font-semibold transition ${
              f === tanlangan ? 'border-oltin-toq text-matn' : 'border-transparent text-matn/65 hover:text-matn'
            }`}
          >
            {f === 'Barchasi' ? t.barchasi : t.toifa[f]}
          </button>
        ))}
      </div>
      <div className="mt-12 grid gap-y-16 md:mt-16 md:gap-y-20">
        {royxat.map((m, i) => (
          <article key={m.id} data-ochil className="grid items-center gap-x-14 gap-y-5 md:grid-cols-12">
            <div
              className={`overflow-hidden rounded-3xl bg-toq ${m.tik ? 'aspect-4/5 md:col-span-5' : 'aspect-3/2 md:col-span-7'} ${
                i % 2 ? 'md:order-2' : ''
              } ${m.tik && i % 2 ? 'md:col-start-8' : ''}`}
            >
              {m.rasm ? (
                <img
                  src={m.rasm}
                  alt={m.nomi[til]}
                  loading="lazy"
                  style={m.joy ? { objectPosition: m.joy } : undefined}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center p-6">
                  <Chizma toifa={m.toifa} className="w-full text-oltin" />
                </div>
              )}
            </div>
            <div className={m.tik ? 'md:col-span-6' : 'md:col-span-5'}>
              <h3 className="font-display text-3xl font-semibold md:text-5xl">{m.nomi[til]}</h3>
              <p className="mt-2 max-w-md text-matn/75 md:mt-4 md:text-lg">{m.tavsif[til]}</p>
              <button
                type="button"
                onClick={(e) => arizaOch({ id: `katalog-${m.id}`, nomi: m.nomi[til], matn: `${t.katalogdan}: ${m.nomi[til]}`, rasm: m.rasm }, e.currentTarget.closest('article')?.firstElementChild)}
                className="tugma mt-5 min-h-11 cursor-pointer rounded-full border border-matn/25 px-6 text-sm font-semibold hover:border-matn md:mt-7"
              >
                {t.katalogTugma}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
