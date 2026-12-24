import { useEffect, useState } from 'react'
import { mahsulotlar, toifalar, type Toifa } from '../data/site'
import { useTil } from '../i18n'

// Bosh ekrandagi shkaf: eshigi suriladi, ichida katalog bo'limlari
export default function Shkaf({ tanla }: { tanla: (t: Toifa) => void }) {
  const { t } = useTil()
  const [holat, setHolat] = useState<'yopiq' | 'qiya' | 'ochiq'>('yopiq')
  const ochiq = holat === 'ochiq'

  // Bir marta qiya ochilib, bosish mumkinligini bildiradi
  useEffect(() => {
    const a = setTimeout(() => setHolat((h) => (h === 'yopiq' ? 'qiya' : h)), 900)
    const b = setTimeout(() => setHolat((h) => (h === 'qiya' ? 'yopiq' : h)), 2300)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [])

  const siljish = { yopiq: 0, qiya: 16, ochiq: 90 }[holat]

  return (
    <div className="shkaf">
      <div className="shkaf-tom" />
      <div className="shkaf-ich">
        <ul inert={!ochiq} className="grid h-full grid-cols-2 grid-rows-3 gap-[3%] p-[4%]">
          {toifalar.map((x) => (
            <li key={x} className="shkaf-javon">
              <button type="button" onClick={() => tanla(x)} className="group relative block size-full cursor-pointer overflow-hidden text-left">
                <img src={mahsulotlar.find((m) => m.toifa === x)?.rasm} alt="" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-110" />
                <span className="absolute inset-x-0 bottom-0 bg-black/65 px-3 py-2 text-sm font-bold text-white">{t.toifa[x]}</span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setHolat('ochiq')}
          tabIndex={ochiq ? -1 : 0}
          aria-label={t.shkaf.och}
          className={`absolute inset-0 cursor-pointer ${ochiq ? 'pointer-events-none' : ''}`}
        >
          <span className="eshik eshik-chap" style={{ transform: `translateX(-${siljish}%)` }}>
            <i />
          </span>
          <span className="eshik eshik-ong" style={{ transform: `translateX(${siljish}%)` }}>
            <i />
          </span>
          <span className={`absolute inset-x-0 bottom-[12%] mx-auto w-fit rounded-full bg-oltin px-6 py-3 font-bold text-toq shadow-lg transition duration-300 ${ochiq ? 'opacity-0' : ''}`}>
            {t.shkaf.och}
          </span>
        </button>
      </div>
      <div className="shkaf-tag" />
      <p className="mt-3 h-11 text-center text-sm">
        {ochiq && (
          <button type="button" onClick={() => setHolat('yopiq')} className="cursor-pointer px-4 py-2 font-semibold text-krem/80 underline underline-offset-4 hover:text-oltin">
            {t.shkaf.yop}
          </button>
        )}
      </p>
    </div>
  )
}
