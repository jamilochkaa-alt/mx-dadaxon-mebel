import { kontakt } from '../data/site'
import { useTil } from '../i18n'
import { qongiroq } from '../savat'
import Ariza from './Ariza'

const tashqi = 'tugma rounded-full border border-krem/30 px-6 py-3 font-semibold hover:bg-krem hover:text-toq'

export default function Boglanish() {
  const { t } = useTil()
  return (
    <section id="boglanish" className="mx-auto max-w-6xl px-5 py-24 text-center md:py-32">
      <h2 className="font-display text-4xl font-semibold md:text-6xl">{t.forma.sarlavha}</h2>
      <div data-ochil data-joy-ber className="mt-10 mb-20">
        <Ariza />
      </div>
      <div data-ochil className="mx-auto max-w-2xl rounded-[2.5rem] bg-toq px-5 py-12 text-krem shadow-xl md:px-12 md:py-16">
        <h3 className="font-display text-3xl font-semibold text-balance md:text-5xl">{t.aloqa.sarlavha}</h3>
        <p className="mt-3 text-krem/75 md:text-lg">{t.aloqa.matn}</p>
        <a
          href={kontakt.tel}
          onClick={qongiroq}
          className="tugma mt-8 inline-block rounded-full bg-oltin px-6 py-4 text-[clamp(1.25rem,6vw,2.25rem)] font-bold whitespace-nowrap text-toq tabular-nums hover:bg-krem md:px-10"
        >
          {kontakt.telefon}
        </a>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={kontakt.telegram} target="_blank" rel="noreferrer" className={tashqi}>
            {t.aloqa.telegram}
          </a>
          <a href={kontakt.instagram} target="_blank" rel="noreferrer" className={tashqi}>
            Instagram
          </a>
        </div>
        <p className="mt-8 border-t border-oltin/30 pt-6 text-krem/75">{t.aloqa.manzil}</p>
      </div>
    </section>
  )
}
