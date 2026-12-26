import { useState } from 'react'
import { boshKupe } from '../data/yigma'
import { mahsulotlar, toifalar, type Toifa } from '../data/site'
import { boshSurat } from '../data/tel'
import { useTil } from '../i18n'
import type { Holat } from '../uch/sahna'
import Uch from './Uch'

// Bosh ekrandagi 3D kupe: avval chap, keyin o'ng tomoni ochiladi. Eshigi ochilgach, pastda xonalar qatori chiqadi
export default function Shkaf({ tanla }: { tanla: (t: Toifa) => void }) {
  const { t } = useTil()
  const [holat, setHolat] = useState<Holat>('yopiq')
  const ochiq = holat !== 'yopiq'
  const almash = () => setHolat(holat === 'yopiq' ? 'ochiq' : holat === 'ochiq' ? 'ong' : 'yopiq')
  return (
    <div className="max-lg:-mx-5">
      <div className="relative">
        <Uch y={boshKupe} holat={holat} bosilsa={almash} ozgardi={setHolat} korsat="belgi" tel={boshSurat[holat === 'eshiksiz' ? 'ochiq' : holat]} nom={t.yigish.turlar.kupe} rasm={`rasmlar/kupe-${ochiq ? 'ochiq' : 'yopiq'}.jpg`} className="aspect-[1/0.92] sm:aspect-[1/0.8] lg:aspect-square lg:rounded-3xl" />
        <button
          type="button"
          aria-expanded={ochiq}
          onClick={almash}
          className={`mt-4 min-h-12 cursor-pointer max-lg:ml-5 rounded-full px-6 font-bold shadow-lg transition ${ochiq ? 'bg-krem text-toq' : 'bg-oltin text-toq'}`}
        >
          {holat === 'yopiq' ? t.shkaf.och : holat === 'ochiq' ? t.shkaf.ong : t.shkaf.yop}
        </button>
      </div>
      <div inert={!ochiq} className={`xonalar ${ochiq ? 'xonalar-ochiq' : ''}`}>
        <div className="overflow-hidden">
          <p className="px-5 pt-6 font-semibold lg:px-0">{t.shkaf.xona}</p>
          <ul className="menyu flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pt-3 pb-1 lg:grid lg:grid-cols-6 lg:px-0">
            {toifalar.map((x) => (
              <li key={x} className="w-28 shrink-0 snap-start lg:w-auto">
                <button type="button" onClick={() => tanla(x)} className="group w-full cursor-pointer text-left">
                  <img src={mahsulotlar.find((m) => m.toifa === x)?.rasm} alt="" className="aspect-3/4 w-full rounded-2xl object-cover transition duration-300 group-hover:brightness-110" />
                  <span className="mt-2 block text-sm font-semibold">{t.toifa[x]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
