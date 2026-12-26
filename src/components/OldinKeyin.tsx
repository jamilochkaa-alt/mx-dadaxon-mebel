import { useEffect, useRef, useState } from 'react'
import { juftlar } from '../data/site'
import { useTil } from '../i18n'

const qatlam = 'absolute inset-0 size-full object-cover'
const harakatsiz = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Ekranga kirganda bo'sh xona o'zi tayyor xonaga aylanadi, keyin chiziqni mijoz suradi
function Juftlik({ juft }: { juft: (typeof juftlar)[number] }) {
  const { t, til } = useTil()
  const [joy, setJoy] = useState(100)
  const [ochiq, setOchiq] = useState(false)
  const quti = useRef<HTMLDivElement>(null)
  const kadr = useRef(0)
  const joyi = useRef(100)

  const qoy = (x: number) => {
    joyi.current = x
    setJoy(x)
  }
  const sur = (oxiri: number, vaqt: number, keyin?: () => void) => {
    cancelAnimationFrame(kadr.current)
    if (harakatsiz()) {
      qoy(oxiri)
      return keyin?.()
    }
    const boshi = joyi.current
    const boshlandi = performance.now()
    const qadam = (hozir: number) => {
      const p = Math.min(1, (hozir - boshlandi) / vaqt)
      qoy(boshi + (oxiri - boshi) * (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2))
      if (p < 1) kadr.current = requestAnimationFrame(qadam)
      else keyin?.()
    }
    kadr.current = requestAnimationFrame(qadam)
  }

  useEffect(() => {
    const k = new IntersectionObserver(
      ([l]) => {
        if (!l.isIntersecting) return
        k.disconnect()
        // avval mebel to'liq ochiladi, keyin chiziq o'rtaga qaytadi
        sur(4, 2400, () => sur(40, 1400))
      },
      { threshold: 0.55 },
    )
    k.observe(quti.current!)
    return () => {
      k.disconnect()
      cancelAnimationFrame(kadr.current)
    }
  }, [])

  const yorliq = 'pointer-events-none absolute top-4 rounded-full bg-black/60 px-3.5 py-1 text-sm font-semibold text-white transition-opacity duration-300'
  return (
    <figure>
      <div ref={quti} className="solishtir relative aspect-2/3 overflow-hidden rounded-3xl bg-toq">
        <img src={juft.oldin} alt={`${juft.nomi[til]}: ${t.oldin.oldin}`} loading="lazy" className={qatlam} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${joy}%)` }}>
          <img src={juft.keyin} alt={`${juft.nomi[til]}: ${t.oldin.keyin}`} loading="lazy" className={qatlam} />
          {juft.ichi && (
            <img src={juft.ichi} alt="" loading="lazy" className={`${qatlam} transition-opacity duration-700 ${ochiq ? '' : 'opacity-0'}`} />
          )}
        </div>
        <span className={`${yorliq} left-4 ${joy < 24 ? 'opacity-0' : ''}`}>{t.oldin.oldin}</span>
        <span className={`${yorliq} right-4 ${joy > 72 ? 'opacity-0' : ''}`}>{t.oldin.keyin}</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${joy}%` }}>
          <span className="absolute left-1/2 top-1/2 flex size-12 -translate-1/2 items-center justify-center rounded-full bg-white text-toq shadow-lg">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(joy)}
          aria-label={`${juft.nomi[til]}: ${t.oldin.oldin} / ${t.oldin.keyin}`}
          onChange={(e) => {
            cancelAnimationFrame(kadr.current)
            qoy(+e.target.value)
          }}
        />
      </div>
      <figcaption className="mt-4 flex min-h-11 items-center justify-between gap-4">
        <span className="font-display text-2xl font-semibold">{juft.nomi[til]}</span>
        {juft.ichi && (
          <button data-joy-ber
            type="button"
            aria-pressed={ochiq}
            onClick={() => {
              setOchiq(!ochiq)
              sur(ochiq ? 40 : 0, 1100)
            }}
            className="tugma min-h-11 cursor-pointer rounded-full bg-toq px-5 text-sm font-semibold text-krem"
          >
            {ochiq ? t.oldin.yop : t.oldin.och}
          </button>
        )}
      </figcaption>
    </figure>
  )
}

export default function OldinKeyin() {
  const { t } = useTil()
  return (
    <section id="oldin" className="bg-qum">
      <div className="mx-auto grid max-w-6xl gap-x-8 gap-y-10 px-5 py-20 md:grid-cols-2 md:py-28 lg:grid-cols-3">
        <div className="md:col-span-2 lg:col-span-1 lg:self-center">
          <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.oldin.sarlavha}</h2>
          <p className="mt-4 max-w-md text-lg text-matn/75">{t.oldin.matn}</p>
          <p className="mt-4 max-w-md text-sm text-matn/65">{t.oldin.izoh}</p>
        </div>
        {juftlar.map((j) => (
          <Juftlik key={j.keyin} juft={j} />
        ))}
      </div>
    </section>
  )
}
