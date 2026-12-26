import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { kontakt } from '../data/site'
import { useTil } from '../i18n'
import { kompyuter, nusxala, qongiroq, useSavat, type ArizaOch } from '../savat'
import Ariza from './Ariza'

const ikonlar = {
  telegram: 'M21 4 3 11.2l5.6 2.1M21 4l-3.2 15.5-6-4.6M21 4 8.6 13.3m0 0V19l3.2-4.1',
  telefon: 'M6 3h3.5l1.7 4.6-2.3 1.5a11 11 0 0 0 6 6l1.5-2.3L21 14.5V18a3 3 0 0 1-3 3C10 21 3 14 3 6a3 3 0 0 1 3-3Z',
  ariza: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
  instagram: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17.2 6.8h.01',
}

type Ichi = 'menyu' | 'ariza' | 'raqam'

const nik = (havola: string) => '@' + havola.split('/').pop()
const tinch = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Aylanib turadigan tanga: bir tomonida belgi, orqasida MX
function Tanga({ ikon, className = '' }: { ikon: string; className?: string }) {
  return (
    <span className={`shkafcha-ikon ${className}`} aria-hidden="true">
      <span className="tanga">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d={ikon} />
        </svg>
        <b>MX</b>
      </span>
    </span>
  )
}

// Aylana bo'ylab yozilgan matn
function Halqa({ matn, className }: { matn: string; className: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={`muhr-aylana ${className}`}>
      <path id="muhr-yol" d="M50 12a38 38 0 1 1-.01 0" fill="none" />
      <text className="text-[8.5px] font-bold uppercase">
        <textPath href="#muhr-yol" textLength="236" lengthAdjust="spacing">
          {matn} • MX Dadaxon •
        </textPath>
      </text>
    </svg>
  )
}

// Tanlangan mebel turgan joyidan MX dumalog'ining ichiga uchib kiradi
// joy: dumaloq turgan burchak. U yonga berkinib turgan bo'lsa ham asl joyi olinadi
function uchir(manba: Element, joy: HTMLElement, nishon: HTMLElement, rasm?: string) {
  const b = manba.getBoundingClientRect()
  const eni = Math.min(b.width, 420)
  const boyi = Math.min(b.height, eni * 0.72)
  const x = b.left + (b.width - eni) / 2
  const y = Math.min(innerHeight - boyi - 20, Math.max(90, b.top + (b.height - boyi) / 2))
  const q = document.createElement('div')
  q.className = 'uchar'
  q.style.cssText = `left:${x}px;top:${y}px;width:${eni}px;height:${boyi}px`
  if (rasm) q.style.backgroundImage = `url("${rasm}")`
  document.body.append(q)
  const dx = joy.offsetLeft + joy.offsetWidth - nishon.offsetWidth / 2 - x - eni / 2
  const dy = joy.offsetTop + joy.offsetHeight - nishon.offsetHeight / 2 - y - boyi / 2
  return q
    .animate(
      [
        { transform: 'none', opacity: 0 },
        { transform: 'translateY(-14px) scale(1.02)', opacity: 1, offset: 0.2 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 30}px) scale(0.5)`, opacity: 1, offset: 0.62 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0.9 },
      ],
      { duration: 780, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' },
    )
    .finished.catch(() => {})
    .then(() => q.remove())
}

// Aylana yozuvli "muhr": bosilsa undan oynali kupe chiqadi, M va X yozilgan ko'zgu eshiklari
// ikki yonga suriladi. Ichida aloqa yo'llari yoki ariza turadi: buyurtma tugmalarining hammasi shu yerga olib keladi
export default function Muhr() {
  const { t } = useTil()
  const savat = useSavat()
  const [ochiq, setOchiq] = useState(false)
  const [ichi, setIchi] = useState<Ichi>('menyu')
  // tanlov uchib kelayotganda dumaloq ko'rinib turadi
  const [kutyapti, setKutyapti] = useState(false)
  const [chaqir, setChaqir] = useState(true)
  const [nusxa, setNusxa] = useState(false)
  const joy = useRef<HTMLDivElement>(null)
  const quti = useRef<HTMLDivElement>(null)
  const muhr = useRef<HTMLButtonElement>(null)
  const sarlavha = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!ochiq) return
    setChaqir(false)
    const tugma = (e: KeyboardEvent) => e.key === 'Escape' && setOchiq(false)
    const tashqari = (e: PointerEvent) => !joy.current?.contains(e.target as Node) && setOchiq(false)
    window.addEventListener('keydown', tugma)
    window.addEventListener('pointerdown', tashqari)
    return () => {
      window.removeEventListener('keydown', tugma)
      window.removeEventListener('pointerdown', tashqari)
    }
  }, [ochiq])

  // Tanlov va ariza tugmalari ustiga kelganda dumaloq chetga chiqib, ularni to'smaydi
  useEffect(() => {
    const kor = new Set<Element>()
    const kuzat = new IntersectionObserver(
      (r) => {
        r.forEach((e) => (e.isIntersecting ? kor.add(e.target) : kor.delete(e.target)))
        document.documentElement.toggleAttribute('data-joy-ber', kor.size > 0)
      },
      { rootMargin: '-55% 0px -5% 0px' },
    )
    document.querySelectorAll('body [data-joy-ber]').forEach((x) => kuzat.observe(x))
    return () => kuzat.disconnect()
  }, [])

  // Sahifadagi hamma "Buyurtma" tugmalari shu yerni ochadi
  useEffect(() => {
    const och = async (e: Event) => {
      const { manba, rasm } = (e as CustomEvent<ArizaOch>).detail
      setIchi('ariza')
      if (manba && !tinch()) {
        setKutyapti(true)
        await uchir(manba, joy.current!, muhr.current!, rasm)
        muhr.current?.animate([{ scale: '1' }, { scale: '1.16' }, { scale: '1' }], { duration: 380, easing: 'ease-out' })
      }
      setOchiq(true)
      setKutyapti(false)
    }
    const raqam = () => {
      setIchi('raqam')
      setOchiq(true)
    }
    window.addEventListener('ariza-och', och)
    window.addEventListener('raqam-och', raqam)
    return () => {
      window.removeEventListener('ariza-och', och)
      window.removeEventListener('raqam-och', raqam)
    }
  }, [])

  useEffect(() => {
    setNusxa(false)
    if (ochiq && ichi !== 'menyu') sarlavha.current?.focus({ preventScroll: true })
  }, [ochiq, ichi])

  // Menyu, ariza va raqam almashganda ko'zgu eshiklar yopilib, ortida ichi almashadi
  async function almash(yangi: Ichi) {
    const q = quti.current!
    if (tinch()) return setIchi(yangi)
    q.dataset.almash = ''
    await new Promise((r) => setTimeout(r, 380))
    const oldin = q.getBoundingClientRect()
    flushSync(() => setIchi(yangi))
    const keyin = q.getBoundingClientRect()
    await q
      .animate(
        [
          { width: `${oldin.width}px`, height: `${oldin.height}px` },
          { width: `${keyin.width}px`, height: `${keyin.height}px` },
        ],
        { duration: 340, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
      )
      .finished.catch(() => {})
    delete q.dataset.almash
  }

  const nusxaOl = async () => setNusxa(await nusxala(kontakt.telefon))

  const javonlar = [
    { nom: t.forma.sarlavha, izoh: t.hero.buyurtma, href: '#boglanish', ikon: ikonlar.ariza },
    { nom: t.aloqa.qongiroq, izoh: kontakt.telefon, href: kontakt.tel, ikon: ikonlar.telefon },
    { nom: t.aloqa.telegramga, izoh: nik(kontakt.telegram), href: kontakt.telegram, ikon: ikonlar.telegram },
    { nom: t.aloqa.instagramga, izoh: nik(kontakt.instagram), href: kontakt.instagram, ikon: ikonlar.instagram },
  ]

  return (
    <div
      ref={joy}
      data-ochiq={ochiq || undefined}
      data-kor={ochiq || kutyapti || undefined}
      data-chaqir={(chaqir && !kutyapti) || undefined}
      className="muhr-joy fixed right-4 bottom-4 flex flex-col items-end md:right-8 md:bottom-8"
    >
      <div ref={quti} id="muhr-menyu" data-ichi={ichi} className="shkafcha">
        <span className="shkafcha-muhr" aria-hidden="true">
          <Halqa matn={t.hero.buyurtma} className="size-full fill-current" />
        </span>
        {ichi === 'menyu' ? (
          <ul className="shkafcha-ich shkafcha-javon">
            {javonlar.map((j, i) => (
              <li key={j.ikon} style={{ '--n': i } as React.CSSProperties}>
                <a
                  href={j.href}
                  target={j.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  onClick={(e) => {
                    if (j.href === kontakt.tel) {
                      qongiroq(e)
                      if (e.defaultPrevented) almash('raqam')
                    }
                    if (i) return
                    e.preventDefault()
                    almash('ariza')
                  }}
                >
                  <Tanga ikon={j.ikon} />
                  <span>
                    <b className="block text-base/tight font-bold">{j.nom}</b>
                    <span className="mt-0.5 block text-sm/tight font-medium tabular-nums">{j.izoh}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="shkafcha-ich shkafcha-ariza">
            <div className="relative flex items-center gap-1 py-3 pr-6 pl-3">
              <button type="button" aria-label={t.muhr.orqaga} onClick={() => almash('menyu')} className="grid size-11 flex-none cursor-pointer place-items-center rounded-full hover:bg-matn/10">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-6">
                  <path d="m14 6-6 6 6 6" />
                </svg>
              </button>
              <h2 ref={sarlavha} tabIndex={-1} className={`mr-auto font-display font-semibold outline-none max-[389px]:text-2xl/none ${ichi === 'ariza' ? 'text-3xl/none' : 'text-[1.7rem]/none whitespace-nowrap'}`}>{ichi === 'ariza' ? t.forma.sarlavha : t.aloqa.qongiroq}</h2>
              <Tanga ikon={ichi === 'ariza' ? ikonlar.ariza : ikonlar.telefon} />
            </div>
            {ichi === 'ariza' ? (
              <div className="shkafcha-varaq">
                <Ariza className="grid-cols-1 gap-4" />
              </div>
            ) : (
              <div className="relative px-6 pt-3 pb-7 text-center">
                <a
                  href={kontakt.tel}
                  onClick={(e) => {
                    // kompyuterda raqamning o'zi bosilsa ham nusxalanadi, telefonda qo'ng'iroq ochiladi
                    if (!kompyuter()) return
                    e.preventDefault()
                    nusxaOl()
                  }}
                  className="block text-3xl font-bold whitespace-nowrap text-[#f8e4b4] tabular-nums">{kontakt.telefon}</a>
                <p className="mt-2 text-sm">{t.aloqa.telefondan}</p>
                <button type="button" onClick={nusxaOl} className="tugma mt-5 min-h-12 w-full cursor-pointer rounded-full bg-oltin px-6 font-semibold text-toq hover:bg-krem">
                  <span aria-live="polite">{nusxa ? t.aloqa.nusxalandi : t.aloqa.nusxa}</span>
                </button>
              </div>
            )}
          </div>
        )}
        <span className="shkafcha-oynalar" aria-hidden="true">
          <span className="oyna chap"><b>M</b></span>
          <span className="oyna ong"><b>X</b></span>
        </span>
      </div>

      <div className="relative">
        <span className="muhr-nur" aria-hidden="true" />
        <button
          ref={muhr}
          type="button"
          aria-expanded={ochiq}
          aria-controls="muhr-menyu"
          aria-label={ochiq ? t.shkaf.yop : t.hero.buyurtma}
          onClick={() => {
            if (!ochiq) setIchi(savat.length ? 'ariza' : 'menyu')
            setOchiq(!ochiq)
          }}
          className="muhr-tugma relative block size-20 cursor-pointer rounded-full border border-oltin/60 bg-toq shadow-xl shadow-toq/30 transition hover:scale-105 active:scale-95 md:size-24"
        >
          <Halqa matn={t.hero.buyurtma} className="absolute inset-0 size-full fill-[#f8e4b4]" />
          <span className="muhr-tanga absolute inset-[22%] flex items-center justify-center rounded-full bg-oltin font-display text-2xl font-semibold text-toq"><span className="-translate-x-[0.13px] translate-y-[0.63px]">MX</span></span>
          {savat.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 grid size-7 place-items-center rounded-full bg-krem text-sm font-bold text-toq shadow-md md:top-0 md:right-0">{savat.length}</span>
          )}
        </button>
      </div>
    </div>
  )
}
