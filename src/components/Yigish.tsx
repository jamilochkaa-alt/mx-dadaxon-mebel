import { useState } from 'react'
import { materiallar, olcham, ranglar, turlar, type MaterialTuri, type Tur } from '../data/ranglar'
import { useTil } from '../i18n'
import { telegramHavola } from '../telegram'
import Mebel from './Mebel'
import { Ranglar, Tugmalar } from './Tanlov'

// "O'zing yig'": mijoz tanlaydi, chizma o'zgaradi, tayyor buyurtma Telegramga ketadi
export default function Yigish() {
  const { t, til } = useTil()
  const y = t.yigish
  const [tur, setTur] = useState<Tur>('kupe')
  const [eni, setEni] = useState(olcham.kupe.eni[2])
  const [boyi, setBoyi] = useState(olcham.kupe.boyi[2])
  const [rang, setRang] = useState(ranglar[2])
  const [material, setMaterial] = useState<MaterialTuri>('LDSP')

  function turTanla(x: Tur) {
    setTur(x)
    setEni(olcham[x].eni[2])
    setBoyi(olcham[x].boyi[2])
  }

  const havola = telegramHavola(
    [
      y.xabar,
      `${y.tur}: ${y.turlar[tur]}`,
      `${y.eni}: ${eni} ${y.sm}`,
      `${y.boyi}: ${boyi} ${y.sm}`,
      `${y.rang}: ${rang.nomi[til]}`,
      `${y.material}: ${y.materiallar[material]}`,
    ].join('\n'),
  )

  const surgich = (nom: string, [kichik, katta]: [number, number, number], qiymat: number, ozgartir: (n: number) => void) => (
    <label className="block">
      <span className="flex items-baseline justify-between font-semibold">
        {nom} <span className="text-2xl font-bold tabular-nums">{qiymat} {y.sm}</span>
      </span>
      <input type="range" min={kichik} max={katta} step={5} value={qiymat} onChange={(e) => ozgartir(+e.target.value)} className="surgich mt-1" />
    </label>
  )

  return (
    <section id="yigish" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <h2 className="font-display text-4xl font-semibold md:text-6xl">{y.sarlavha}</h2>
      <p className="mt-4 max-w-xl text-toq/75">{y.matn}</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        <div className="sticky top-[6.2rem] z-5 self-start overflow-hidden rounded-3xl bg-qum shadow-lg shadow-krem lg:top-24">
          <Mebel tur={tur} eni={eni} boyi={boyi} rang={rang} material={material} olchamli={y.sm} className="devor w-full text-toq" />
        </div>
        <div className="grid content-start gap-7">
          <div>
            <p className="mb-3 font-semibold">{y.tur}</p>
            <Tugmalar royxat={turlar} tanlangan={tur} tanla={turTanla} nom={(x) => y.turlar[x]} />
          </div>
          {surgich(y.eni, olcham[tur].eni, eni, setEni)}
          {surgich(y.boyi, olcham[tur].boyi, boyi, setBoyi)}
          <div>
            <p className="mb-3 font-semibold">
              {y.rang}: <span className="font-normal">{rang.nomi[til]}</span>
            </p>
            <Ranglar rang={rang} setRang={setRang} />
          </div>
          <div>
            <p className="mb-3 font-semibold">{y.material}</p>
            <Tugmalar royxat={materiallar} tanlangan={material} tanla={setMaterial} nom={(x) => y.materiallar[x]} />
          </div>
          <div>
            <a href={havola} target="_blank" rel="noreferrer" className="block rounded-full bg-oltin px-8 py-4 text-center font-bold text-toq transition hover:bg-toq hover:text-krem">
              {y.yubor}
            </a>
            <p className="mt-3 text-sm text-toq/75">{y.izoh}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
