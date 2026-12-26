import { useTil } from '../i18n'
import Chizma from './Chizma'

export default function Hero() {
  const { t } = useTil()
  return (
    <section className="bg-toq text-krem">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 data-ochil className="font-display text-5xl font-medium leading-[1.02] tracking-tight md:text-7xl">
            {t.hero.boshi} <em className="text-oltin">{t.hero.urgu}</em> {t.hero.oxiri}
          </h1>
          <p data-ochil style={{ '--kechikish': '150ms' } as React.CSSProperties} className="mt-8 max-w-md text-lg leading-relaxed text-krem/75">{t.hero.matn}</p>
          <div data-ochil style={{ '--kechikish': '300ms' } as React.CSSProperties} className="mt-10 flex flex-wrap gap-4">
            <a href="#boglanish" className="tugma rounded-full bg-oltin px-8 py-4 font-semibold text-toq hover:bg-krem">
              {t.hero.buyurtma}
            </a>
            <a href="#katalog" className="tugma rounded-full border border-krem/35 px-8 py-4 font-semibold hover:border-oltin hover:text-oltin">
              {t.hero.katalog}
            </a>
          </div>
        </div>
        <div data-ochil style={{ '--kechikish': '250ms' } as React.CSSProperties} className="rounded-t-full border border-oltin/40 px-6 pb-8 pt-20 sm:px-10">
          <Chizma toifa="Oshxona" jonli className="w-full text-oltin" />
        </div>
      </div>
    </section>
  )
}
