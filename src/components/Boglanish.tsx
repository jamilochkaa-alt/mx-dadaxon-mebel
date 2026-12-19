import { kontakt } from '../data/site'
import { useTil } from '../i18n'
import Ariza from './Ariza'

const raqam = `tel:${kontakt.telefon.replace(/\s/g, '')}`
const tashqi = 'rounded-full border border-toq/30 px-8 py-4 font-semibold transition hover:bg-toq hover:text-krem'

export default function Boglanish() {
  const { t } = useTil()
  return (
    <section id="boglanish" className="mx-auto max-w-6xl px-5 py-24 text-center md:py-32">
      <h2 className="font-display text-4xl font-semibold md:text-6xl">{t.forma.sarlavha}</h2>
      <div className="mt-10 mb-20">
        <Ariza />
      </div>
      <h3 className="font-display text-3xl font-semibold">{t.aloqa.sarlavha}</h3>
      <p className="mt-4 text-toq/70">{t.aloqa.matn}</p>
      <a
        href={raqam}
        className="mt-10 inline-block font-display text-5xl font-semibold tabular-nums text-oltin-toq underline-offset-8 hover:underline md:text-7xl"
      >
        {kontakt.telefon}
      </a>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <a href={kontakt.telegram} target="_blank" rel="noreferrer" className={tashqi}>
          {t.aloqa.telegram}
        </a>
        <a href={kontakt.instagram} target="_blank" rel="noreferrer" className={tashqi}>
          Instagram
        </a>
      </div>
      <p className="mt-10 text-toq/70">{t.aloqa.manzil}</p>
    </section>
  )
}
