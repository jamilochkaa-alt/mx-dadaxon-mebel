import { useMemo, useState } from 'react'
import { ranglar } from '../data/ranglar'
import { rangSurat } from '../data/tel'
import { useTil } from '../i18n'
import { boshlangich } from '../data/yigma'
import { Ranglar } from './Tanlov'
import Uch from './Uch'

// Ranglar ko'rgazmasi: rang bosilsa, oshxona o'sha rangga kiradi
export default function Material() {
  const { t, til } = useTil()
  const m = t.material
  const [rang, setRang] = useState(ranglar.find((r) => r.id === 'dudli')!)
  const tel = useMemo(() => rangSurat(rang.id), [rang])
  const y = useMemo(() => ({ ...boshlangich.oshxona, eni: 300, rang, rang2: rang }), [rang])
  return (
    <section id="material" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{m.sarlavha}</h2>
      <p className="mt-4 max-w-xl text-matn/75">{m.kirish}</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-12">
        <div className="sticky top-[7.9rem] z-5 -mx-5 self-start bg-fon pb-3 lg:static lg:order-last lg:mx-0 lg:pb-0">
          <Uch y={y} nom={`${m.sarlavha}: ${rang.nomi[til]}`} korsat="belgi" tel={tel} kutish="rasmlar/oshxona-rang.jpg" className="aspect-[1/0.8] max-h-[46svh] w-full lg:max-h-none lg:rounded-3xl" />
        </div>
        <div>
          <div data-joy-ber>
            <Ranglar rang={rang} setRang={setRang} />
          </div>
          <p className="mt-7 text-matn/75">{m.rangIzoh}</p>
          <p className="mt-4">
            <b>{m.kromka}.</b> {m.kromkaMatn} <b>{m.uskuna}:</b> Altendorf, HOMAG.
          </p>
        </div>
      </div>
    </section>
  )
}
