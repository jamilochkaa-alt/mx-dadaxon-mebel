import { useEffect, useState } from 'react'
import { kontakt } from '../data/site'
import { useTil } from '../i18n'

const ikonlar = {
  telegram: 'M21 4 3 11.2l5.6 2.1M21 4l-3.2 15.5-6-4.6M21 4 8.6 13.3m0 0V19l3.2-4.1',
  telefon: 'M6 3h3.5l1.7 4.6-2.3 1.5a11 11 0 0 0 6 6l1.5-2.3L21 14.500V18a3 3 0 0 1-3 3C10 21 3 14 3 6a3 3 0 0 1 3-3Z',
  ariza: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
}

function Ikon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-6">
      <path d={d} />
    </svg>
  )
}

// Aylana yozuvli dumaloq "muhr": bosilsa aloqa tugmalari chiqadi
export default function Muhr() {
  const { t } = useTil()
  const [ochiq, setOchiq] = useState(false)

  useEffect(() => {
    if (!ochiq) return
    const yop = (e: KeyboardEvent) => e.key === 'Escape' && setOchiq(false)
    window.addEventListener('keydown', yop)
    return () => window.removeEventListener('keydown', yop)
  }, [ochiq])

  const tugmalar = [
    { nom: t.forma.sarlavha, href: '#boglanish', ikon: ikonlar.ariza },
    { nom: t.aloqa.qongiroq, href: `tel:${kontakt.telefon.replace(/\s/g, '')}`, ikon: ikonlar.telefon },
    { nom: 'Telegram', href: kontakt.telegram, ikon: ikonlar.telegram },
  ]

  return (
    <div className="muhr-joy fixed right-4 bottom-4 z-20 flex flex-col items-end gap-3 md:right-8 md:bottom-8">
      <ul id="muhr-menyu" className={`flex flex-col items-end gap-3 pr-2 ${ochiq ? '' : 'pointer-events-none invisible'}`}>
        {tugmalar.map((b, i) => (
          <li
            key={b.ikon}
            style={{ transitionDelay: ochiq ? `${(tugmalar.length - 1 - i) * 60}ms` : '0ms' }}
            className={`transition duration-300 ease-out ${ochiq ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
          >
            <a
              href={b.href}
              target={b.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              onClick={() => setOchiq(false)}
              className="group flex items-center gap-3 text-sm font-semibold"
            >
              <span className="rounded-full bg-toq px-4 py-2 text-krem shadow-lg">{b.nom}</span>
              <span className="flex size-14 items-center justify-center rounded-full border border-oltin bg-toq text-oltin shadow-lg transition group-hover:bg-oltin group-hover:text-toq">
                <Ikon d={b.ikon} />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <button
        type="button"
        aria-expanded={ochiq}
        aria-controls="muhr-menyu"
        aria-label={t.hero.buyurtma}
        onClick={() => setOchiq(!ochiq)}
        className="relative size-20 md:size-24 cursor-pointer rounded-full border border-oltin/60 bg-toq shadow-xl shadow-toq/30 transition hover:scale-105"
      >
        <svg viewBox="0 0 100 100" aria-hidden="true" className="muhr-aylana absolute inset-0 size-full">
          <path id="muhr-yol" d="M50 12a38 38 0 1 1-.01 0" fill="none" />
          <text className="fill-oltin text-[8.5px] font-bold uppercase">
            <textPath href="#muhr-yol" textLength="236" lengthAdjust="spacing">
              {t.hero.buyurtma} • MX Dadaxon •
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-[22%] flex items-center justify-center rounded-full bg-oltin font-display text-2xl font-semibold text-toq">
          {ochiq ? (
            <Ikon d="M6 6l12 12M18 6 6 18" />
          ) : (
            'MX'
          )}
        </span>
      </button>
    </div>
  )
}
