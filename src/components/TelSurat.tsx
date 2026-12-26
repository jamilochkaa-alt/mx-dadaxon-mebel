import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import type { Tel } from '../data/tel'

const sokin = matchMedia('(prefers-reduced-motion: reduce)').matches

// Yangi surat yuklanib bo'lgach eskisining ustiga yumshoq chiqadi
function Surat({ src }: { src: string }) {
  const [royxat, setRoyxat] = useState([src])
  if (royxat[royxat.length - 1] !== src) setRoyxat([...royxat.filter((x) => x !== src).slice(-1), src])
  return royxat.map((s) => <img key={s} src={s} alt="" decoding="async" onLoad={(e) => (e.currentTarget.dataset.keldi = '')} />)
}

const korilgan = new Set<string>()

type Props = {
  tel: Tel
  saqlangan?: string
  toxta: boolean // 3D ochilyapti: nuqtalar va qo'l yo'qoladi
  yashir: boolean // 3D ko'rindi: ostidagi harakatlar to'xtaydi
  qolYol?: string
  ochiqlari: RefObject<number[]>
}

// Telefonda 3D o'rnida turadigan surat: eshik nuqtalari miltillaydi, qo'l eshiklarni bosib ko'rsatadi
export default function TelSurat({ tel, saqlangan, toxta, yashir, qolYol, ochiqlari }: Props) {
  const quti = useRef<HTMLDivElement>(null)
  const [qadam, setQadam] = useState(-1)
  const [qol, setQol] = useState<{ joy: number; bos?: boolean } | null>(null)
  const namoyish = tel.namoyish
  const hozir = qadam >= 0 ? namoyish?.[qadam] : undefined
  const ochiq = hozir?.ochiq ?? tel.ochiq ?? []
  ochiqlari.current = ochiq

  useEffect(() => {
    // boshqa mebelga o'tilsa, boshidan
    setQadam(-1)
    setQol(null)
  }, [tel.surat])

  useEffect(() => {
    if (toxta) setQol(null)
    if (!namoyish || !qolYol || toxta || korilgan.has(tel.surat)) return
    let tirik = true
    const kut = (ms: number) => new Promise<boolean>((r) => setTimeout(() => r(tirik), ms))
    const yur = async () => {
      if (!(await kut(900))) return
      korilgan.add(tel.surat)
      for (const q of namoyish) new Image().src = q.surat
      for (const [i, q] of namoyish.entries()) {
        if (!sokin) setQol({ joy: q.bosadi })
        if (!(await kut(1000))) return
        if (!sokin) setQol({ joy: q.bosadi, bos: true })
        if (!(await kut(200))) return
        if (!sokin) setQol({ joy: q.bosadi })
        setQadam(i)
        if (!(await kut(1300))) return
      }
      setQol(null)
    }
    const kuzat = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        kuzat.disconnect()
        yur()
      },
      { threshold: 0.7 },
    )
    kuzat.observe(quti.current!)
    return () => {
      tirik = false
      kuzat.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tel.surat, toxta])

  const joyi = (n: number): CSSProperties => {
    const [x, y] = tel.nuqtalar[n] ?? [50, 50]
    return { left: `${x}%`, top: `${y}%` }
  }
  return (
    <div ref={quti} className="tel-surat" data-yashir={yashir || undefined}>
      <div>
        <Surat src={hozir?.surat ?? tel.surat} />
        <div className="belgilar" data-tanish={toxta || saqlangan ? '' : undefined}>
          {Object.keys(tel.nuqtalar).map((k, i) => (
            <i key={k} data-bor={ochiq.includes(+k) ? undefined : ''} style={{ ...joyi(+k), '--n': i } as CSSProperties} />
          ))}
          {qolYol && (
            <span className="belgi-qol" data-bor={qol ? '' : undefined} data-bos={qol?.bos ? '' : undefined} style={qol ? joyi(qol.joy) : { left: '62%', top: '95%' }}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={qolYol} />
              </svg>
            </span>
          )}
        </div>
      </div>
      {saqlangan && <img src={saqlangan} alt="" className="absolute inset-0 size-full object-cover" />}
    </div>
  )
}
