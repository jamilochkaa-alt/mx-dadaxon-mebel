import { mahsulotlar, toifalar, type Toifa } from '../data/site'
import { useTil } from '../i18n'
import Chizma from './Chizma'

const filtrlar = ['Barchasi', ...toifalar] as const

type Filtr = 'Barchasi' | Toifa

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
            className={`-mb-px cursor-pointer border-b-2 py-3 text-sm font-semibold transition ${
              f === tanlangan ? 'border-oltin-toq text-matn' : 'border-transparent text-matn/60 hover:text-matn'
            }`}
          >
            {f === 'Barchasi' ? t.barchasi : t.toifa[f]}
          </button>
        ))}
      </div>
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-6 md:gap-x-6 md:gap-y-14">
        {royxat.map((m, i) => {
          // To'liq ro'yxatda qatorlar 2 / 3 / 2 bo'lib joylashadi
          const kichik = tanlangan === 'Barchasi' && i >= 2 && i <= 4
          return (
            <article key={m.id} data-ochil style={{ '--kechikish': `${(i % 3) * 120}ms` } as React.CSSProperties} className={`group ${royxat.length % 2 && i === 0 ? 'max-md:col-span-2' : ''} ${kichik ? 'md:col-span-2' : 'md:col-span-3'}`}>
              <div className={`overflow-hidden rounded-3xl bg-toq ${kichik ? 'aspect-4/5' : 'aspect-4/3'}`}>
                {m.rasm ? (
                  <img
                    src={m.rasm}
                    alt={m.nomi[til]}
                    loading="lazy"
                    style={m.joy ? { objectPosition: m.joy } : undefined}
                    className="size-full object-cover transition duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center p-6">
                    <Chizma
                      toifa={m.toifa}
                      className="w-full text-oltin transition duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                )}
              </div>
              <h3 className="mt-3 font-display text-xl md:mt-5 md:text-3xl font-semibold">{m.nomi[til]}</h3>
              <p className="mt-1 text-sm text-matn/70 md:text-base">{m.tavsif[til]}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
