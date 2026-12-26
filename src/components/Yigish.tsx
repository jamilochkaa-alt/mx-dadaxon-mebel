import { useEffect, useRef, useState, type ReactNode } from 'react'
import { materiallar, turlar, type Rang, type Tur } from '../data/ranglar'
import { boshlangich, chegara, moslab, type Yigma } from '../data/yigma'
import { useTil } from '../i18n'
import type { Holat } from '../uch/sahna'
import { Ranglar, Tugmalar } from './Tanlov'
import Uch from './Uch'

type Kalit = 'eshikTuri' | 'ichi' | 'profil' | 'shakl' | 'tosh' | 'ustun' | 'tutqich'
type HaYoq = 'chiziq' | 'chiroq' | 'penal' | 'tepa' | 'reyka' | 'oyna' | 'orindiq'

const royxat: { [K in Kalit]: readonly Yigma[K][] } = {
  eshikTuri: ['oynali', 'aralash', 'rangli', 'shisha', 'oyna'],
  ichi: ['aralash', 'kiyim', 'javon'],
  profil: ['qora', 'tilla', 'kumush'],
  shakl: ['togri', 'burchak'],
  tosh: ['oq', 'qora', 'yogoch'],
  ustun: ['ikki', 'bir', 'yoq'],
  tutqich: ['yashirin', 'qora', 'tilla'],
}

// Har bir mebel turida qaysi tanlovlar chiqadi
const tanlovlar: Record<Tur, { kalit: Kalit[]; haYoq: HaYoq[]; ikkiRang: boolean }> = {
  kupe: { kalit: ['eshikTuri', 'profil', 'ichi'], haYoq: ['chiziq', 'chiroq'], ikkiRang: false },
  oshxona: { kalit: ['shakl', 'tosh', 'tutqich'], haYoq: ['penal', 'chiroq'], ikkiRang: true },
  tv: { kalit: ['ustun', 'tutqich'], haYoq: ['tepa', 'reyka', 'chiroq'], ikkiRang: true },
  dahliz: { kalit: ['tutqich'], haYoq: ['oyna', 'orindiq', 'chiroq'], ikkiRang: true },
}

function Qism({ nom, qiymat, children }: { nom: string; qiymat?: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-3 font-semibold">
        {nom}
        {qiymat && <span className="font-normal">: {qiymat}</span>}
      </p>
      {children}
    </div>
  )
}

// "O'zing yig'": hamma tanlov 3D mebelni darrov o'zgartiradi, buyurtma Telegramga ketadi
export default function Yigish() {
  const { t, til } = useTil()
  const k = t.yigish
  const [hamma, setHamma] = useState(boshlangich)
  const [tur, setTur] = useState<Tur>('kupe')
  const [holat, setHolat] = useState<Holat>('yopiq')
  const y = hamma[tur]
  const c = chegara(y)
  const s = tanlovlar[tur]
  // Bosilgan narsa darrov ko'rinsin: ichki tanlovda eshiksiz, tashqi tanlovda yopiq holat
  const ozgar = (o: Partial<Yigma>) => {
    setHamma((h) => ({ ...h, [tur]: moslab({ ...h[tur], ...o }) }))
    if (tur === 'kupe' && !('eni' in o || 'boyi' in o)) setHolat('ichi' in o || 'chiroq' in o ? 'eshiksiz' : 'yopiq')
  }
  // Tanlovlar ustida dumaloq belgi tugmalarni yopmasin
  const joy = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const kuzat = new IntersectionObserver(([e]) => document.documentElement.toggleAttribute('data-yigish', e.isIntersecting), { rootMargin: '-55% 0px -5% 0px' })
    kuzat.observe(joy.current!)
    return () => kuzat.disconnect()
  }, [])
  const rangNom = { kupe: [k.rang, ''], oshxona: [k.pastRang, k.tepaRang], tv: [k.rang, k.panelRang], dahliz: [k.rang, k.panelRang] }[tur]

  const satrlar = [
    k.xabar,
    `${k.tur}: ${k.turlar[tur]}`,
    `${k.eni}: ${y.eni} ${k.sm}`,
    `${k.boyi}: ${y.boyi} ${k.sm}`,
    tur === 'kupe' && `${k.eshik}: ${y.eshik}`,
    tur === 'oshxona' && `${k.qavat}: ${k.qavatlar[y.qavat]}`,
    tur === 'oshxona' && y.shakl === 'burchak' && `${k.yon}: ${y.yon} ${k.sm}`,
    ...s.kalit.map((x) => `${k.nomlar[x]}: ${(k[x] as Record<string, string>)[y[x]]}`),
    `${rangNom[0]}: ${y.rang.nomi[til]}`,
    s.ikkiRang && `${rangNom[1]}: ${y.rang2.nomi[til]}`,
    `${k.material}: ${k.materiallar[y.material]}`,
    ...s.haYoq.map((x) => `${k.haYoq[x]}: ${y[x] ? k.bor : k.yoq}`),
  ].filter(Boolean)
  // tanlov ariza formasiga tushadi, u yerdan Telegram botga ketadi
  const yubor = () => window.dispatchEvent(new CustomEvent('zakaz', { detail: satrlar.join('\n') }))

  const surgich = (nom: string, [kichik, katta]: [number, number], qiymat: number, qoy: (n: number) => void, izoh?: string) => (
    <label className="block">
      <span className="flex items-baseline justify-between font-semibold">
        <span>
          {nom} {izoh && <span className="text-sm font-normal text-oltin-toq">{izoh}</span>}
        </span>
        <span className="text-2xl font-bold tabular-nums">
          {qiymat} {k.sm}
        </span>
      </span>
      <input type="range" min={kichik} max={katta} step={5} value={qiymat} onChange={(e) => qoy(+e.target.value)} className="surgich" />
    </label>
  )
  const guruh = (x: Kalit) => (
    <Qism key={x} nom={k.nomlar[x]}>
      <Tugmalar
        royxat={royxat[x] as readonly string[]}
        tanlangan={y[x] as string}
        tanla={(v) => ozgar({ [x]: v })}
        nom={(v) => (k[x] as Record<string, string>)[v]}
      />
    </Qism>
  )

  return (
    <section id="yigish" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <h2 data-ochil className="font-display text-4xl font-semibold md:text-6xl">{k.sarlavha}</h2>
      <p className="mt-4 max-w-xl text-matn/75">{k.matn}</p>
      <div className="mt-8">
        <Tugmalar
          royxat={turlar}
          tanlangan={tur}
          tanla={(x) => {
            setTur(x)
            setHolat('yopiq')
          }}
          nom={(x) => k.turlar[x]}
        />
      </div>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div className="sticky top-[5.6rem] z-5 -mx-5 self-start bg-fon pb-3 lg:top-24 lg:mx-0 lg:pb-0">
          <Uch y={y} holat={holat} nom={k.turlar[tur]} className="aspect-[1/0.82] max-h-[40svh] w-full lg:aspect-[1/0.86] lg:max-h-none lg:rounded-3xl" />
          <div className="pointer-events-none absolute inset-x-4 bottom-6 flex flex-wrap items-end justify-between gap-2 lg:bottom-4">
            <span className="rounded-full bg-black/60 px-3 py-1.5 text-sm font-semibold text-white">{k.aylantir}</span>
            {tur === 'kupe' && (
              <span className="pointer-events-auto flex overflow-hidden rounded-full bg-white text-sm font-semibold shadow-lg">
                {(['yopiq', 'ochiq', 'eshiksiz'] as const).map((h) => (
                  <button key={h} type="button" aria-pressed={holat === h} onClick={() => setHolat(h)} className={`min-h-10 cursor-pointer px-3.5 ${holat === h ? 'bg-toq text-krem' : 'text-black'}`}>
                    {k.holat[h]}
                  </button>
                ))}
              </span>
            )}
          </div>
        </div>
        <div ref={joy} className="grid content-start gap-7">
          {tur === 'oshxona' && (
            <Qism nom={k.qavat}>
              <Tugmalar royxat={['3', '2']} tanlangan={String(y.qavat)} tanla={(v) => ozgar(v === '3' ? { qavat: 3, boyi: 270 } : { qavat: 2, boyi: 220 })} nom={(v) => k.qavatlar[v as '2' | '3']} />
            </Qism>
          )}
          {tur === 'kupe' && (
            <Qism nom={k.eshik}>
              <Tugmalar royxat={['2', '3', '4', '5']} tanlangan={String(y.eshik)} tanla={(v) => ozgar({ eshik: +v })} nom={(v) => v} />
            </Qism>
          )}
          {surgich(k.eni, c.eni, y.eni, (eni) => ozgar({ eni }))}
          {surgich(k.boyi, c.boyi, y.boyi, (boyi) => ozgar({ boyi }), y.boyi >= 260 ? k.shiftgacha : undefined)}
          {tur === 'oshxona' && guruh('shakl')}
          {tur === 'oshxona' && y.shakl === 'burchak' && surgich(k.yon, [120, 300], y.yon, (yon) => ozgar({ yon }))}
          <Qism nom={rangNom[0]} qiymat={y.rang.nomi[til]}>
            <Ranglar rang={y.rang} setRang={(rang: Rang) => ozgar({ rang })} />
          </Qism>
          {s.ikkiRang && (
            <Qism nom={rangNom[1]} qiymat={y.rang2.nomi[til]}>
              <Ranglar rang={y.rang2} setRang={(rang2: Rang) => ozgar({ rang2 })} />
            </Qism>
          )}
          <Qism nom={k.material}>
            <Tugmalar royxat={materiallar} tanlangan={y.material} tanla={(material) => ozgar({ material })} nom={(x) => k.materiallar[x]} />
          </Qism>
          {s.kalit.filter((x) => x !== 'shakl').map(guruh)}
          <div className="border-t border-matn/15">
            {s.haYoq.map((x) => (
              <label key={x} className="flex min-h-14 cursor-pointer items-center justify-between gap-4 border-b border-matn/15 font-semibold">
                {k.haYoq[x]}
                <input type="checkbox" role="switch" checked={y[x]} onChange={(e) => ozgar({ [x]: e.target.checked })} className="kalit" />
              </label>
            ))}
          </div>
          <div>
            <button type="button" onClick={yubor} className="tugma block w-full cursor-pointer rounded-full bg-oltin px-8 py-4 text-center font-bold text-toq hover:bg-toq hover:text-krem">
              {k.yubor}
            </button>
            <p className="mt-3 text-sm text-matn/75">{k.izoh}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
