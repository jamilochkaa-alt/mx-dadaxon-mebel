import { useMemo, useState } from 'react'
import { materiallar, ranglar, type MaterialTuri } from '../data/ranglar'
import { useTil } from '../i18n'
import { boshlangich } from '../data/yigma'
import { Ranglar } from './Tanlov'
import Uch from './Uch'

// Material ko'rgazmasi: rang yoki material bosilsa, oshxona o'sha ko'rinishga kiradi
export default function Material() {
  const { t, til } = useTil()
  const [rang, setRang] = useState(ranglar.find((r) => r.id === 'zaytun')!)
  const [material, setMaterial] = useState<MaterialTuri>('Akril')
  const y = useMemo(() => ({ ...boshlangich.oshxona, eni: 300, rang, rang2: rang, material }), [rang, material])
  return (
    <section id="material" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.material.sarlavha}</h2>
      <p className="mt-4 max-w-xl text-matn/75">{t.material.kirish}</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-12">
        <div className="sticky top-[5.6rem] z-5 -mx-5 self-start bg-fon pb-3 lg:static lg:order-last lg:mx-0 lg:pb-0">
          <Uch y={y} nom={t.material.sarlavha} className="aspect-[1/0.8] max-h-[46svh] w-full lg:max-h-none lg:rounded-3xl" />
        </div>
        <div>
          <Ranglar rang={rang} setRang={setRang} />
          <p className="mt-3 text-sm text-matn/75">
            {rang.nomi[til]}. {t.material.rangIzoh}
          </p>
          <div className="mt-7 grid gap-3">
            {materiallar.map((m, i) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === material}
                onClick={() => setMaterial(m)}
                className={`cursor-pointer rounded-2xl border px-5 py-4 text-left transition ${m === material ? 'border-toq bg-toq text-krem dark:border-oltin' : 'border-matn/25 hover:border-toq'}`}
              >
                <span className="block font-display text-2xl font-semibold">{t.material.royxat[i].nom}</span>
                <span className="opacity-85">{t.material.royxat[i].matn}</span>
              </button>
            ))}
          </div>
          <p className="mt-6">
            <b>{t.material.royxat[3].nom}.</b> {t.material.royxat[3].matn} <b>{t.material.uskuna}:</b> Altendorf, HOMAG.
          </p>
        </div>
      </div>
    </section>
  )
}
