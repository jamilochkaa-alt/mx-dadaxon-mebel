import { useEffect, useRef, useState } from 'react'
import { juftlar } from '../data/site'
import { useTil } from '../i18n'

// 2-variant (faqat namunada): surish shart emas, xona o'zi bosqichma-bosqich o'zgaradi
export default function OldinKeyinB() {
  const { t, til } = useTil()
  const [bosqich, setBosqich] = useState(0)
  const [ozi, setOzi] = useState(true)
  const [korinadi, setKorinadi] = useState(false)
  const quti = useRef<HTMLDivElement>(null)
  const j = juftlar[0]
  const kadrlar = [
    { src: j.oldin, nom: t.oldin.oldin },
    { src: j.keyin, nom: t.oldin.keyin },
    { src: j.ichi!, nom: til === 'uz' ? 'Ichi' : 'Внутри' },
  ]

  useEffect(() => {
    const k = new IntersectionObserver(([l]) => setKorinadi(l.isIntersecting), { threshold: 0.4 })
    k.observe(quti.current!)
    return () => k.disconnect()
  }, [])

  useEffect(() => {
    if (!ozi || !korinadi || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const s = window.setTimeout(() => setBosqich((b) => (b + 1) % 3), bosqich ? 3600 : 2200)
    return () => window.clearTimeout(s)
  }, [ozi, korinadi, bosqich])

  return (
    <section className="bg-toq text-krem">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 px-5 py-20 md:grid-cols-2 md:py-28">
        <div ref={quti} className="relative mx-auto aspect-2/3 w-full max-w-md overflow-hidden rounded-3xl">
          {kadrlar.map((k, i) => (
            <img
              key={k.src}
              src={k.src}
              alt={`${j.nomi[til]}: ${k.nom}`}
              className="absolute inset-0 size-full object-cover"
              style={{
                clipPath: i <= bosqich ? 'inset(0 0 0 0)' : i === 1 ? 'inset(100% 0 0 0)' : 'inset(0 0 0 0)',
                opacity: i <= bosqich || i === 1 ? 1 : 0,
                transition: 'clip-path 1.8s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.9s ease',
              }}
            />
          ))}
        </div>
        <div>
          <h2 className="font-display text-4xl font-semibold md:text-6xl">{t.oldin.sarlavha}</h2>
          <p className="mt-4 max-w-md text-lg text-krem/80">{t.oldin.matn.split('.')[0]}.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {kadrlar.map((k, i) => (
              <button
                key={k.nom}
                type="button"
                aria-pressed={bosqich === i}
                onClick={() => {
                  setOzi(false)
                  setBosqich(i)
                }}
                className={`tugma min-h-11 cursor-pointer rounded-full border px-6 font-semibold ${bosqich === i ? 'border-oltin bg-oltin text-toq' : 'border-krem/30'}`}
              >
                {k.nom}
              </button>
            ))}
          </div>
          <p className="mt-6 max-w-md text-sm text-krem/70">{t.oldin.izoh}</p>
        </div>
      </div>
    </section>
  )
}
