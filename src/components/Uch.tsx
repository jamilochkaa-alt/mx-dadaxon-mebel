import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import type { Tel } from '../data/tel'
import type { Yigma } from '../data/yigma'
import { sust, telefon, tejamkor } from '../qurilma'
import type { Holat, sahnaYarat } from '../uch/sahna'
import Mebel from './Mebel'
import TelSurat from './TelSurat'

type Props = {
  y: Yigma
  holat?: Holat
  bur?: number
  bosilsa?: () => void
  ozgardi?: (h: Holat) => void
  nom: string
  className?: string
  rasm?: string
  kutish?: string
  turtki?: number
  surat?: RefObject<(() => string | undefined) | null>
  korsat?: 'belgi' | 'qol'
  tel: Tel // telefonda 3D ochilguncha turadigan surat
  kerak?: boolean // telefon: tanlovni tayyor surat ko'rsata olmaydi, 3D ochilsin
}

// Bosayotgan qo'l belgisi
const qolYol = 'M8 13.5V4.5a1.5 1.5 0 0 1 3 0V11V9.5a1.5 1.5 0 0 1 3 0V11.5V10.5a1.5 1.5 0 0 1 3 0V12.5V11.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-1.8a6 6 0 0 1-5-2.7C6 17.5 4.7 15.5 3.2 13a1.5 1.5 0 0 1 .5-2a1.9 1.9 0 0 1 2.3.3Z'

const yukla = () => import('../uch/sahna')

// Kompyuterda sahnalar navbat bilan tayyorlanadi: biri chizilgach keyingisi boshlanadi
let navbat: Promise<unknown> = Promise.resolve()
// Telefonda bir vaqtda faqat bitta 3D turadi: yangisi ochilsa, oldingisi suratga qaytadi
let telToxtat: (() => void) | null = null

// 3D ko'rinish. 3D ishlamaydigan eski telefonda oddiy chizma chiqadi, bosilsa o'shanda ishlaydi
export default function Uch({ y, holat = 'yopiq', bur = -0.42, bosilsa, ozgardi, nom, className = '', rasm, kutish, turtki, surat, korsat, tel, kerak }: Props) {
  const joy = useRef<HTMLDivElement>(null)
  const sahna = useRef<ReturnType<typeof sahnaYarat> | null>(null)
  const oxirgi = useRef({ y, holat, ozgardi })
  oxirgi.current = { y, holat, ozgardi }
  const [bor, setBor] = useState<'kut' | 'ha' | 'yoq'>('kut')
  const [yondi, setYondi] = useState(!telefon)
  const [saqlangan, setSaqlangan] = useState<string>() // telefonda 3D yopilganda undan qolgan surat
  const bosilgan = useRef<[number, number] | null>(null) // surat ustida bosilgan joy, 0..1
  const ochiqlari = useRef<number[]>([]) // suratda ochiq turgan eshiklar
  const uzilgan = useRef(0)

  const yondir = useCallback(() => {
    if (telefon) setYondi(true)
  }, [])

  useEffect(() => {
    if (!yondi) return
    const el = joy.current!
    let tirik = true
    let korindi = false
    let keyingisi: (() => void) | undefined
    const boshla = () => {
      const fayl = yukla()
      const men = (telefon ? fayl : navbat.then(() => fayl))
        .then((m) => {
          if (!tirik) return
          return new Promise<void>((keyingi) => {
            keyingisi = keyingi
            const chizildi = () => {
              keyingi()
              if (!tirik) return
              korindi = true
              setBor('ha')
              const b = bosilgan.current
              bosilgan.current = null
              if (!b) return
              const r = el.getBoundingClientRect()
              s.bos(r.left + b[0] * r.width, r.top + b[1] * r.height)
            }
            setTimeout(keyingi, 8000)
            const s = m.sahnaYarat(el, korsat && { qol: korsat === 'qol' ? qolYol : undefined }, (h) => oxirgi.current.ozgardi?.(h), chizildi, telefon)
            sahna.current = s
            const qur = () => {
              if (!tirik) return
              const { y, holat } = oxirgi.current
              s.qur(y)
              if (holat !== 'yopiq') s.ochiqlik(holat, telefon)
              else if (telefon) s.ochiqBoshla(ochiqlari.current)
              s.bur(bur)
            }
            // telefonda ish bo'laklab bajariladi, orada bosishga ulguradi
            if (telefon) setTimeout(qur, 30)
            else qur()
          })
        })
        .catch(() => tirik && setBor('yoq'))
      if (!telefon) navbat = men
    }
    const toxtat = () => {
      if (korindi) setSaqlangan(sahna.current?.surat(960))
      setBor('kut')
      setYondi(false)
    }
    // telefon xotira yetmay 3D ni o'zi o'chirsa, surat qaytadi va birozdan keyin qayta uriniladi
    const uzildi = () => {
      if (!tirik) return
      setBor('kut')
      setYondi(false)
      if (++uzilgan.current < 3) setTimeout(yondir, 900)
    }
    let kuzat: IntersectionObserver | undefined
    if (telefon) {
      telToxtat?.()
      telToxtat = toxtat
      el.addEventListener('webglcontextlost', uzildi, true)
      boshla()
    } else {
      kuzat = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return
          kuzat!.disconnect()
          boshla()
        },
        { rootMargin: '1000px' },
      )
      kuzat.observe(el)
    }
    return () => {
      tirik = false
      keyingisi?.()
      if (telToxtat === toxtat) telToxtat = null
      el.removeEventListener('webglcontextlost', uzildi, true)
      kuzat?.disconnect()
      sahna.current?.yoq()
      sahna.current = null
    }
  }, [bur, korsat, yondi, yondir])

  // Telefon: mebel ko'ringanda 3D fayli oldindan olib qo'yiladi, tekkanda tez ochiladi
  useEffect(() => {
    if (!telefon || tejamkor || (bosilsa && sust())) return
    let taymer = 0
    const kuzat = new IntersectionObserver(
      ([e]) => {
        clearTimeout(taymer)
        if (e.isIntersecting) taymer = window.setTimeout(() => yukla().catch(() => {}), 2500)
      },
      { threshold: 0.6 },
    )
    kuzat.observe(joy.current!)
    return () => {
      clearTimeout(taymer)
      kuzat.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (kerak) yondir()
    else setSaqlangan(undefined)
  }, [kerak, y, turtki, tel.surat, yondir])
  useEffect(() => sahna.current?.qur(y), [y])
  // turtki: bir xil holat tugmasi qayta bosilsa ham eshiklar javob beradi
  useEffect(() => sahna.current?.ochiqlik(holat), [holat, turtki])
  useEffect(() => {
    if (surat) surat.current = () => sahna.current?.surat() ?? (telefon ? (saqlangan ?? tel.surat) : undefined)
  }, [surat, saqlangan, tel.surat])

  const bosildi = (e: MouseEvent) => {
    if (bor === 'ha') return
    bosilsa?.()
    if (!telefon || bor === 'yoq') return
    // bosh ekrandagi kupe suratning o'zida ochiladi, juda kuchsiz telefonga shu yetadi
    if (bosilsa) return void (!sust() && yondir())
    const r = joy.current!.getBoundingClientRect()
    bosilgan.current = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    yondir()
  }

  return (
    <div role="img" aria-label={nom} onClick={bosildi} data-kut={(telefon && yondi && bor === 'kut') || undefined} className={`relative overflow-hidden bg-[#d8cfc2] ${className}`}>
      {telefon ? (
        <TelSurat tel={tel} saqlangan={saqlangan} toxta={yondi || !!kerak} yashir={bor === 'ha'} qolYol={korsat === 'qol' ? qolYol : undefined} ochiqlari={ochiqlari} />
      ) : (
        <>
          {/* 3D yuklanguncha yoki umuman ochilmasa, tayyor rasm ko'rinadi */}
          {rasm && <img src={rasm} alt="" className="absolute inset-0 size-full object-cover" />}
          {/* faqat kutish paytidagi rasm: 3D ishlamasa o'rniga chizma chiqadi */}
          {kutish && bor !== 'yoq' && <img src={kutish} alt="" fetchPriority="low" decoding="async" className="absolute inset-0 size-full object-cover" />}
        </>
      )}
      <div ref={joy} className={`absolute inset-0 transition-opacity duration-700 ${bor === 'ha' ? '' : 'pointer-events-none opacity-0'}`} />
      {bor === 'yoq' && (telefon ? kerak : !rasm) && <Mebel tur={y.tur} eni={Math.min(y.eni, 440)} boyi={y.boyi} rang={y.rang} className="absolute inset-0 m-auto w-full bg-[#d8cfc2] text-toq" />}
    </div>
  )
}
