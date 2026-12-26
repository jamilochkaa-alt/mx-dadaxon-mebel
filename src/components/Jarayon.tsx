import { useEffect, useRef, useState } from 'react'
import { useTil } from '../i18n'

const chiziq = { fill: 'none', stroke: 'var(--color-krem)', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const taxta = '#c79f6d'

// Ustaxona sahnalari. Video tayyor bo'lgach, shu joyga video qo'yiladi
const sahnalar = [
  <g key="0">
    <rect x="195" y="30" width="190" height="330" rx="26" fill="#111" stroke="var(--color-krem)" strokeWidth="4" />
    <rect x="207" y="62" width="166" height="266" rx="6" fill="var(--color-krem)" />
    <g className="u-xabar">
      <rect x="219" y="82" width="126" height="86" rx="14" fill="#fff" />
      <path d="M236 152v-52h92v52zM282 100v52M273 122v9M291 122v9" fill="none" stroke="#24332b" strokeWidth="3" />
    </g>
    <g className="u-xabar u-2">
      <rect x="243" y="186" width="118" height="44" rx="14" fill="var(--color-oltin)" />
      <path d="M259 202h84M259 215h52" stroke="#24332b" strokeWidth="5" strokeLinecap="round" />
    </g>
    <g className="u-xabar u-3">
      <rect x="219" y="248" width="96" height="44" rx="14" fill="#fff" />
      <path d="M252 270l10 10 20-22" fill="none" stroke="#3e7a4e" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>,
  <g key="1">
    <path d="M60 345H540M110 345V60H490V345" {...chiziq} strokeOpacity=".45" />
    <g className="u-chizma" {...chiziq} stroke="var(--color-oltin)">
      <path pathLength="1" d="M150 340V105H450V340z" />
      <path pathLength="1" d="M250 105V340M350 105V340M240 200v40M260 200v40M360 200v40" />
    </g>
    <g>
      <rect className="u-ruletka" x="150" y="72" width="300" height="13" fill="#f2c94c" />
      <g className="u-ruletka-uy">
        <rect x="428" y="56" width="46" height="46" rx="10" fill="#c9442f" />
        <circle cx="451" cy="79" r="11" fill="#fff" />
      </g>
    </g>
  </g>,
  <g key="2">
    <path d="M40 262H560v18H40zM90 280v80M510 280v80" fill="#59645d" stroke="#59645d" strokeWidth="14" />
    <g className="u-taxta">
      <rect x="120" y="226" width="250" height="34" fill={taxta} />
      <path d="M130 238h220M130 249h190" stroke="#8d6538" strokeWidth="2" />
    </g>
    <g className="u-arra">
      <circle cx="372" cy="230" r="62" fill="#dfe3e1" />
      <path d={Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8
        const p = (r: number, b: number) => `${372 + r * Math.cos(b)} ${230 + r * Math.sin(b)}`
        return `M${p(60, a)}L${p(74, a + 0.12)}L${p(60, a + 0.24)}z`
      }).join('')} fill="#dfe3e1" />
      <circle cx="372" cy="230" r="15" fill="#c9442f" />
      <path d="M372 184v18M372 258v18M326 230h18M400 230h18" stroke="#8a918d" strokeWidth="6" strokeLinecap="round" />
    </g>
    <path d="M300 262h150v18H300z" fill="#59645d" />
    <path d="M300 150q72-62 144 0v14H300z" fill="var(--color-oltin)" />
    <g fill={taxta}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} className="u-qirindi" style={{ animationDelay: `${i * -0.17}s`, ['--dx' as string]: `${-40 - ((i * 37) % 90)}px`, ['--dy' as string]: `${-50 - ((i * 53) % 80)}px` }} x="318" y="222" width="8" height="5" />
      ))}
    </g>
  </g>,
  <g key="3">
    <path d="M50 345H550" {...chiziq} strokeOpacity=".45" />
    {[
      [170, 95, 14, 250, 'chap'],
      [416, 95, 14, 250, 'ong'],
      [170, 85, 260, 14, 'tepa'],
      [170, 331, 260, 14, 'past'],
      [184, 180, 232, 9, 'chap'],
      [184, 262, 232, 9, 'ong'],
    ].map(([x, y, w, h, q], i) => (
      <rect key={i} x={x} y={y} width={w} height={h} fill="#7a5238" className={`u-qism u-${q}`} style={{ animationDelay: `${i * 0.22}s` }} />
    ))}
    <g className="u-qism u-chap" style={{ animationDelay: '1.5s' }}>
      <rect x="184" y="99" width="115" height="232" fill={taxta} stroke="#5b3c28" />
      <rect x="288" y="190" width="4" height="46" fill="#24332b" />
    </g>
    <g className="u-qism u-ong" style={{ animationDelay: '1.7s' }}>
      <rect x="301" y="99" width="115" height="232" fill={taxta} stroke="#5b3c28" />
      <rect x="308" y="190" width="4" height="46" fill="#24332b" />
    </g>
  </g>,
]

export default function Jarayon() {
  const { t } = useTil()
  const [qadam, setQadam] = useState(0)
  const [ozi, setOzi] = useState(true)
  const joy = useRef<HTMLElement>(null)

  // Ko'rinib turganda o'zi almashadi, mijoz bossa to'xtaydi
  useEffect(() => {
    if (!ozi || !joy.current) return
    let vaqt = 0
    const kuzat = new IntersectionObserver(([e]) => {
      clearInterval(vaqt)
      if (e.isIntersecting) vaqt = window.setInterval(() => setQadam((q) => (q + 1) % 4), 4500)
    }, { threshold: 0.3 })
    kuzat.observe(joy.current)
    return () => {
      clearInterval(vaqt)
      kuzat.disconnect()
    }
  }, [ozi])

  return (
    <section id="jarayon" ref={joy} className="bg-toq text-krem">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{t.jarayon}</h2>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-12">
          <svg viewBox="0 0 600 390" aria-hidden="true" className="sticky top-[6.2rem] z-5 w-full self-start rounded-3xl bg-[color-mix(in_srgb,var(--color-toq)_75%,black)] lg:static lg:self-center">
            {sahnalar[qadam]}
          </svg>
          <ol className="grid gap-2">
            {t.qadamlar.map((q, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={i === qadam}
                  onClick={() => {
                    setOzi(false)
                    setQadam(i)
                  }}
                  className={`grid w-full cursor-pointer grid-cols-[2.5rem_1fr] rounded-2xl px-4 py-4 text-left transition ${i === qadam ? 'bg-krem text-toq' : 'hover:bg-krem/10'}`}
                >
                  <span className="text-2xl font-bold">{i + 1}</span>
                  <span>
                    <span className="block font-display text-2xl font-semibold">{q.nom}</span>
                    <span className="mt-1 block opacity-85">{q.matn}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
