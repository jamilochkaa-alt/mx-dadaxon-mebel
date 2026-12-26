import { useEffect, useRef, useState } from 'react'
import Logo from './Logo'

// Telefon uchun aylanadigan kreslo: kompyuterdagi 3D kresloning 132 burchakdan olingan suratlari bitta rasmda.
// Rasm shunchaki siljitiladi, telefon hech narsa hisoblamaydi va sahifa qotmaydi
const SONI = 132
const USTUN = 12
const QATOR = SONI / USTUN
const AYLANISH = 9000 // bir to'liq aylanish, ms

// yozuv to'g'ri qaragan paytda aylanish sekinlashadi: har bir burchakka to'g'ri keladigan vaqt ulushi topiladi
function kadrlar(): Keyframe[] {
  return Array.from({ length: SONI + 1 }, (_, i) => {
    const k = i % SONI
    let a = 0
    let b = 2 * Math.PI
    for (let q = 0; q < 24; q++) {
      const m = (a + b) / 2
      if (m - Math.sin(m * 2) * 0.42 < (i / SONI) * 2 * Math.PI) a = m
      else b = m
    }
    return { transform: `translate(${(-(k % USTUN) / USTUN) * 100}%, ${(-Math.floor(k / USTUN) / QATOR) * 100}%)`, offset: i === SONI ? 1 : i ? a / 2 / Math.PI : 0, easing: 'steps(1, end)' }
  })
}

export default function LogoLenta({ className = '' }: { className?: string }) {
  const rasm = useRef<HTMLImageElement>(null)
  const [manba, setManba] = useState<string>()
  const [tayyor, setTayyor] = useState(false)

  // sahifaning o'zi ochilib bo'lgach yuklanadi, ungacha oddiy logotip turadi
  useEffect(() => {
    let taymer = 0
    const boshla = () => (taymer = window.setTimeout(() => setManba('rasmlar/tel/logo.webp'), 1200))
    if (document.readyState === 'complete') boshla()
    else addEventListener('load', boshla, { once: true })
    return () => {
      clearTimeout(taymer)
      removeEventListener('load', boshla)
    }
  }, [])

  const keldi = async () => {
    const r = rasm.current!
    await r.decode?.().catch(() => {})
    if (!r.isConnected) return
    r.animate(kadrlar(), { duration: AYLANISH, iterations: Infinity })
    setTayyor(true)
  }

  return (
    <span className={`relative block ${className}`} aria-hidden="true">
      {!tayyor && <Logo className="absolute inset-[8%] size-[84%] text-oltin" />}
      <span className={`absolute inset-0 overflow-hidden ${tayyor ? '' : 'opacity-0'}`}>
        {manba && <img ref={rasm} src={manba} alt="" onLoad={keldi} className="absolute top-0 left-0 max-w-none" style={{ width: `${USTUN * 100}%`, height: `${QATOR * 100}%` }} />}
      </span>
    </span>
  )
}
