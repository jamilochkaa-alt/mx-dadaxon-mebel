import { useId, type ReactNode } from 'react'
import type { MaterialTuri, Rang, Tur } from '../data/ranglar'

type Props = { tur: Tur; eni: number; boyi: number; rang: Rang; material: MaterialTuri; olchamli?: string; className?: string }

// Mebelni haqiqiy nisbatda chizadi: 1 birlik = 1 sm
export default function Mebel({ tur, eni, boyi, rang, material, olchamli, className }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const W = 500
  const pol = 312
  const x = (W - eni) / 2
  const y = pol - boyi
  const rasm: ReactNode[] = []
  let n = 0

  const quti = (qx: number, qy: number, w: number, h: number, turi: 'fasad' | 'ich' | 'oyna' | 'tosh' = 'fasad') => {
    n++
    const fill = turi === 'fasad' ? rang.hex : turi === 'ich' ? '#2f2a26' : turi === 'oyna' ? `url(#o${id})` : '#3a3936'
    rasm.push(
      <g key={n}>
        <rect x={qx} y={qy} width={w} height={h} fill={fill} className="transition-[fill] duration-500" />
        {turi === 'fasad' && rang.yogoch && <rect x={qx} y={qy} width={w} height={h} fill={`url(#y${id})`} />}
        {turi === 'fasad' && material === 'LDSP' && <rect x={qx} y={qy} width={w} height={h} fill={`url(#d${id})`} />}
        {turi === 'fasad' && material === 'Akril' && <rect x={qx} y={qy} width={w} height={h} fill={`url(#a${id})`} />}
        <rect x={qx} y={qy} width={w} height={h} fill="none" stroke="#00000055" strokeWidth=".9" />
      </g>,
    )
  }
  const tutqich = (tx: number, ty: number, w: number, h: number) =>
    rasm.push(<rect key={`t${++n}`} x={tx} y={ty} width={w} height={h} rx=".8" fill="#1d1b19" />)

  if (tur === 'kupe') {
    const eshik = Math.max(2, Math.round(eni / 85))
    const w = eni / eshik
    quti(x, y, eni, 8)
    quti(x, pol - 7, eni, 7, 'ich')
    for (let i = 0; i < eshik; i++) {
      quti(x + i * w, y + 8, w, boyi - 15, i % 2 ? 'oyna' : 'fasad')
      tutqich(i % 2 ? x + i * w + 2.5 : x + (i + 1) * w - 5, y + 8 + (boyi - 15) * 0.36, 2.2, (boyi - 15) * 0.3)
    }
  }
  if (tur === 'oshxona') {
    const penal = 60
    const qolgan = eni - penal
    const s = Math.max(2, Math.round(qolgan / 60))
    const w = qolgan / s
    quti(x + 2, pol - 9, eni - 4, 9, 'ich')
    rasm.push(<rect key="fartuk" x={x} y={pol - 140} width={qolgan} height={52} fill="#d8d3c8" />)
    rasm.push(<rect key="chiroq" x={x + 4} y={pol - 140} width={qolgan - 8} height={14} fill={`url(#l${id})`} />)
    for (let i = 0; i < s; i++) {
      quti(x + i * w, y, w, boyi - 140)
      tutqich(x + i * w + w / 2 - 9, pol - 145, 18, 1.8)
      if (i % 2) {
        for (let k = 0; k < 3; k++) {
          quti(x + i * w, pol - 84 + k * 25, w, 25)
          tutqich(x + i * w + w / 2 - 9, pol - 80 + k * 25, 18, 1.8)
        }
      } else {
        quti(x + i * w, pol - 84, w, 75)
        tutqich(x + i * w + w / 2 - 9, pol - 80, 18, 1.8)
      }
    }
    quti(x - 1.5, pol - 88, qolgan + 1.5, 4, 'tosh')
    rasm.push(<path key="kran" d={`M${x + w * 1.5} ${pol - 88}v-20q0-7 8-7t8 7v4`} fill="none" stroke="#6b6b68" strokeWidth="2.4" />)
    quti(x + qolgan, y, penal, boyi - 9 - 118)
    quti(x + qolgan, pol - 127, penal, 118)
    tutqich(x + qolgan + 4, pol - 152, 2, 20)
    tutqich(x + qolgan + 4, pol - 120, 2, 30)
  }
  if (tur === 'tv') {
    const u = Math.min(55, eni * 0.2)
    const orta = eni - 2 * u
    quti(x, y, u, boyi)
    quti(x + eni - u, y, u, boyi)
    tutqich(x + u - 5, y + boyi * 0.4, 2, boyi * 0.2)
    tutqich(x + eni - u + 3, y + boyi * 0.4, 2, boyi * 0.2)
    quti(x + u, y, orta, 38)
    rasm.push(<rect key="orqa" x={x + u} y={y + 38} width={orta} height={boyi - 38 - 42} fill="#d9d2c5" />)
    rasm.push(<rect key="nur" x={x + u} y={y + 38} width={orta} height="20" fill={`url(#l${id})`} />)
    const tw = Math.min(orta * 0.82, 150)
    const th = Math.min(tw * 0.56, boyi - 105)
    rasm.push(<rect key="tv" x={x + eni / 2 - tw / 2} y={y + 38 + (boyi - 80 - th) / 2} width={tw} height={th} rx="1.5" fill="#141516" />)
    const s = Math.max(2, Math.round(orta / 70))
    for (let i = 0; i < s; i++) {
      quti(x + u + (i * orta) / s, pol - 42, orta / s, 36)
      quti(x + u + (i * orta) / s, y, orta / s, 38)
    }
    quti(x + u, pol - 6, orta, 6, 'ich')
  }
  if (tur === 'dahliz') {
    const sh = eni * 0.45
    quti(x, y, sh / 2, boyi - 7)
    quti(x + sh / 2, y, sh / 2, boyi - 7)
    quti(x, pol - 7, eni, 7, 'ich')
    tutqich(x + sh / 2 - 4, y + boyi * 0.42, 2, 34)
    tutqich(x + sh / 2 + 2, y + boyi * 0.42, 2, 34)
    quti(x + sh, y, eni - sh, 42)
    quti(x + sh, y + 42, eni - sh, boyi - 42 - 50)
    const k = 4
    for (let i = 0; i < k; i++) {
      const hx = x + sh + ((eni - sh) * (i + 0.5)) / k
      rasm.push(<path key={`il${i}`} d={`M${hx} ${y + 62}v8q0 4 4 4`} fill="none" stroke="#1d1b19" strokeWidth="2" strokeLinecap="round" />)
    }
    const px = x + sh + (eni - sh) * 0.375
    rasm.push(<path key="palto" d={`M${px} ${y + 72}l-12 7 -3 62h30l-3-62z`} fill="#a4573a" />)
    quti(x + sh, pol - 50, eni - sh, 6, 'tosh')
    quti(x + sh, pol - 44, (eni - sh) / 2, 37)
    quti(x + sh + (eni - sh) / 2, pol - 44, (eni - sh) / 2, 37)
  }

  return (
    <svg viewBox={`0 0 ${W} 350`} aria-hidden="true" className={className}>
      <defs>
        <pattern id={`y${id}`} width="46" height="120" patternUnits="userSpaceOnUse">
          <path d="M5 0c4 30-3 70 1 120M13 0c-3 40 4 80 0 120M20 0c6 34 1 48 3 60s-4 40-3 60M29 0c-3 50 3 70 0 120M38 0c4 30-4 90 1 120" fill="none" stroke="#3a1f0c" strokeOpacity=".22" strokeWidth=".9" />
        </pattern>
        <pattern id={`d${id}`} width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M1 1h1M4 3h1M2 5h1M6 6h1" stroke="#000" strokeOpacity=".13" strokeWidth=".7" />
        </pattern>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="1" y2=".55">
          <stop offset=".1" stopColor="#fff" stopOpacity="0" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".38" />
          <stop offset=".62" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`o${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c6d2d3" />
          <stop offset=".45" stopColor="#eef3f2" />
          <stop offset="1" stopColor="#a9b8ba" />
        </linearGradient>
        <linearGradient id={`l${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3a8" />
          <stop offset="1" stopColor="#ffe3a8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx={W / 2} cy={pol + 1} rx={eni / 2 + 14} ry="6" fill="#000" opacity=".16" />
      {rasm}
      {olchamli && (
        <g stroke="currentColor" strokeWidth="1" fill="currentColor" fontSize="15" fontWeight="700" textAnchor="middle">
          <path d={`M${x} ${pol + 14}H${x + eni}M${x} ${pol + 9}v10M${x + eni} ${pol + 9}v10`} fill="none" />
          <text x={W / 2} y={pol + 33} stroke="none">{eni} {olchamli}</text>
          <path d={`M${x - 13} ${y}V${pol}M${x - 18} ${y}h10M${x - 18} ${pol}h10`} fill="none" />
          <text stroke="none" transform={`translate(${x - 19} ${(y + pol) / 2}) rotate(-90)`}>{boyi} {olchamli}</text>
        </g>
      )}
    </svg>
  )
}
