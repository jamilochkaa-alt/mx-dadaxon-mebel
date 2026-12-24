import { useState } from 'react'
import { materiallar, ranglar, type MaterialTuri } from '../data/ranglar'
import { useTil } from '../i18n'
import Mebel from './Mebel'
import { Ranglar } from './Tanlov'

// Material ko'rgazmasi: rang yoki material bosilsa, oshxona o'sha ko'rinishga kiradi
export default function Material() {
  const { t, til } = useTil()
  const [rang, setRang] = useState(ranglar[6])
  const [material, setMaterial] = useState<MaterialTuri>('Akril')
  return (
    <section id="material" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <h2 className="font-display text-4xl font-semibold md:text-6xl">{t.material.sarlavha}</h2>
      <p className="mt-4 max-w-xl text-toq/75">{t.material.kirish}</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-12">
        <div className="sticky top-[6.2rem] z-5 self-start overflow-hidden rounded-3xl bg-qum lg:static lg:order-last lg:self-start">
          <Mebel tur="oshxona" eni={400} boyi={245} rang={rang} material={material} className="devor w-full" />
        </div>
        <div>
          <Ranglar rang={rang} setRang={setRang} />
          <p className="mt-3 text-sm text-toq/75">
            {rang.nomi[til]}. {t.material.rangIzoh}
          </p>
          <div className="mt-7 grid gap-3">
            {materiallar.map((m, i) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === material}
                onClick={() => setMaterial(m)}
                className={`cursor-pointer rounded-2xl border px-5 py-4 text-left transition ${m === material ? 'border-toq bg-toq text-krem' : 'border-toq/25 hover:border-toq'}`}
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
