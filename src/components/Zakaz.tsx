import { useTil } from '../i18n'
import { arizaOch } from '../savat'

export default function Zakaz() {
  const { t } = useTil()
  return (
    <section id="buyurtma" className="bg-qum">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-20 lg:flex-row lg:items-center lg:justify-between">
        <div data-ochil className="max-w-2xl">
          <h2 className="font-display text-4xl font-semibold md:text-5xl">{t.zakaz.sarlavha}</h2>
          <p className="mt-4 text-lg leading-relaxed text-matn/75">{t.zakaz.matn}</p>
        </div>
        <button type="button" onClick={() => arizaOch()} className="tugma shrink-0 cursor-pointer rounded-full bg-toq px-8 py-4 font-semibold text-krem hover:bg-oltin hover:text-toq dark:bg-oltin dark:text-toq dark:hover:bg-krem">
          {t.zakaz.tugma}
        </button>
      </div>
    </section>
  )
}
