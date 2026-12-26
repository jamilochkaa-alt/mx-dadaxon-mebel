import type { Toifa } from '../data/site'
import { useTil } from '../i18n'
import { arizaOch } from '../savat'
import Shkaf from './Shkaf'

export default function Hero({ tanla }: { tanla: (t: Toifa) => void }) {
  const { t } = useTil()
  return (
    <section className="overflow-hidden bg-toq text-krem">
      <div className="mx-auto grid max-w-6xl gap-x-14 gap-y-8 px-5 pb-12 pt-10 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1fr_1.05fr] lg:grid-rows-[1fr_auto_1fr] lg:py-12">
        <h1 data-ochil className="font-display text-5xl font-medium leading-[1.02] tracking-tight md:text-7xl lg:self-end">
          {t.hero.boshi} <em className="text-oltin">{t.hero.urgu}</em> {t.hero.oxiri}
        </h1>
        <div data-ochil style={{ '--kechikish': '200ms' } as React.CSSProperties} className="lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-center">
          <Shkaf tanla={tanla} />
        </div>
        <div data-ochil style={{ '--kechikish': '150ms' } as React.CSSProperties} className="lg:col-start-1 lg:row-start-2">
          <p className="max-w-md text-lg leading-relaxed text-krem/80">{t.hero.matn}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#yigish" className="tugma rounded-full bg-oltin px-8 py-4 font-semibold text-toq hover:bg-krem">
              {t.hero.yigish}
            </a>
            <button type="button" onClick={() => arizaOch()} className="tugma cursor-pointer rounded-full border border-krem/35 px-8 py-4 font-semibold hover:border-oltin hover:text-oltin">
              {t.hero.buyurtma}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
